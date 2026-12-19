(function () {
'use strict';
function init(){
    var toggle=document.getElementById('elementInspectorToggle');
    var panel=document.getElementById('elementInspectorPanel');
    var closeButton=document.getElementById('elementInspectorClose');
    var cancelButton=document.getElementById('elementInspectorCancel');
    var reselectButton=document.getElementById('elementInspectorReselect');
    var summary=document.getElementById('elementInspectorSummary');
    var status=document.getElementById('elementInspectorStatus');
    var frame=document.getElementById('output');
    if(!toggle || !panel || !frame || !window.ElementInspectorSourceResolver || !window.EditorVEditorAPI) return;
    var enabled=false,selected=null,lastHover='',refreshPending=false;
    function t(value){return window.ProjectI18n&&window.ProjectI18n.t?window.ProjectI18n.t(value):value;}
    function exact(value,keys){
        if(!value || typeof value!=='object' || Array.isArray(value)) return false;
        var actual=Object.keys(value);
        return actual.length===keys.length && keys.every(function(key){return Object.prototype.hasOwnProperty.call(value,key);});
    }
    function validDescriptor(value){
        return exact(value,['tag','id','classes','path','text','matchedSelectors']) &&
            typeof value.tag==='string' && /^[a-z][a-z0-9-]{0,39}$/i.test(value.tag) &&
            typeof value.id==='string' && value.id.length<=120 &&
            typeof value.path==='string' && value.path.length<=500 &&
            typeof value.text==='string' && value.text.length<=160 &&
            Array.isArray(value.classes) && value.classes.length<=20 &&
            value.classes.every(function(item){return typeof item==='string'&&item.length<=80;}) &&
            Array.isArray(value.matchedSelectors) && value.matchedSelectors.length<=80 &&
            value.matchedSelectors.every(function(item){return typeof item==='string'&&item.length<=500;});
    }
    function setMode(next){
        enabled=Boolean(next);
        toggle.setAttribute('aria-pressed',String(enabled));
        var toggleLabel=t(enabled?'Stop selecting':'Inspect element');
        toggle.setAttribute('aria-label',toggleLabel);
        toggle.title=toggleLabel;
        frame.contentWindow.postMessage({version:1,type:'inspector:mode',enabled:enabled},'*');
        if(enabled) {
            document.dispatchEvent(new window.CustomEvent('workspace-drawer-open',{detail:'element-inspector'}));
            status.textContent=t('Move over a Preview element, then select it.');
        }
        else if(!selected) status.textContent=t('Inspector is inactive.');
    }
    function clearList(language){
        var list=document.getElementById('elementInspector'+language.toUpperCase()+'Results');
        if(list) list.replaceChildren();
        return list;
    }
    function empty(list,message){
        var item=document.createElement('li');item.className='ei-empty';item.textContent=t(message);list.appendChild(item);
    }
    function renderResults(language,results){
        var list=clearList(language);if(!list)return;
        if(!results.length){empty(list,language==='js'?'No reliable JavaScript reference found.':'No source match found.');return;}
        results.forEach(function(result){
            var item=document.createElement('li'),button=document.createElement('button');
            button.type='button';button.className='ei-result';button.setAttribute('data-confidence',result.confidence);
            var title=document.createElement('span');title.className='ei-result-title';
            title.textContent=result.fileName+' · '+t('Lines')+' '+result.lineStart+(result.lineEnd!==result.lineStart?'–'+result.lineEnd:'');
            var meta=document.createElement('span');meta.className='ei-result-meta';
            meta.textContent=t(result.confidence)+' · '+t(result.detail);
            button.appendChild(title);button.appendChild(meta);
            button.addEventListener('click',function(){
                if(!window.EditorVEditorAPI.openSource(result.fileId,result.start,result.end)){
                    status.textContent=t('The source location is no longer available.');return;
                }
                status.textContent=t('Opened source location in the editor.');
            });
            item.appendChild(button);list.appendChild(item);
        });
    }
    function refreshResults(){
        if(!selected || panel.hidden) return;
        var results=window.ElementInspectorSourceResolver.resolve(window.EditorVEditorAPI.getFiles(),selected);
        renderResults('html',results.html);renderResults('css',results.css);renderResults('js',results.js);
        status.textContent=t('Source changed; matches refreshed.');
    }
    function scheduleResultsRefresh(){
        if(refreshPending) return;
        refreshPending=true;
        requestAnimationFrame(function(){refreshPending=false;refreshResults();});
    }
    function renderSelection(descriptor){
        selected=descriptor;
        var label=descriptor.tag.toLowerCase();
        if(descriptor.id) label+='#'+descriptor.id;
        if(descriptor.classes.length) label+='.'+descriptor.classes.join('.');
        summary.textContent=label+(descriptor.path?' · '+descriptor.path:'');
        var results=window.ElementInspectorSourceResolver.resolve(window.EditorVEditorAPI.getFiles(),descriptor);
        renderResults('html',results.html);renderResults('css',results.css);renderResults('js',results.js);
        panel.hidden=false;status.textContent=t('Selected element. Choose a source match to open it.');closeButton.focus();
    }
    function handle(message){
        if(!message || typeof message!=='object' || message.version!==1 || typeof message.type!=='string') return false;
        if(!enabled) return false;
        if(message.type==='inspector:hover'){
            if(!exact(message,['version','type','element']) || !validDescriptor(message.element)) return false;
            var label=message.element.tag+(message.element.id?'#'+message.element.id:'');
            if(label!==lastHover){lastHover=label;status.textContent=t('Hovering')+': '+label;}
            return true;
        }
        if(message.type==='inspector:select'){
            if(!exact(message,['version','type','element']) || !validDescriptor(message.element)) return false;
            setMode(false);renderSelection(message.element);return true;
        }
        if(message.type==='inspector:cancel'){
            if(!exact(message,['version','type'])) return false;
            setMode(false);status.textContent=t('Selection cancelled.');return true;
        }
        return false;
    }
    document.addEventListener('workspace-drawer-open',function(event){
        if(event.detail==='element-inspector') return;
        if(enabled) setMode(false);
        if(!panel.hidden) panel.hidden=true;
    });
    toggle.addEventListener('click',function(){setMode(!enabled);});
    closeButton.addEventListener('click',function(){panel.hidden=true;toggle.focus();});
    cancelButton.addEventListener('click',function(){setMode(false);selected=null;panel.hidden=true;summary.textContent='';toggle.focus();});
    reselectButton.addEventListener('click',function(){panel.hidden=true;setMode(true);});
    frame.addEventListener('load',function(){if(enabled)setMode(true);});
    document.addEventListener('keydown',function(event){
        if(event.key!=='Escape')return;
        if(enabled){event.preventDefault();setMode(false);toggle.focus();}
        else if(!panel.hidden){panel.hidden=true;toggle.focus();}
    });
    window.addEventListener('editor:sourcechange',scheduleResultsRefresh);
    window.addEventListener('message',function(event){
        if(event.source!==frame.contentWindow)return;
        handle(event.data);
    });
    setMode(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}());