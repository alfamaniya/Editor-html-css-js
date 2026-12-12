(function () {
'use strict';
function previewBridgeRuntime() {
'use strict';
var active=false, overlay=null, pending=false, lastElement=null;
function send(type, element) {
    var payload={version:1,type:type};
    if(element) payload.element=element;
    parent.postMessage(payload,'*');
}
function ensureOverlay() {
    if(overlay && overlay.isConnected) return overlay;
    overlay=document.createElement('div');
    overlay.setAttribute('aria-hidden','true');
    overlay.setAttribute('data-editor-inspector-overlay','true');
    overlay.style.cssText='position:fixed;display:none;pointer-events:none;z-index:2147483647;box-sizing:border-box;border:2px solid #2563eb;background:rgba(37,99,235,.10);outline:1px solid rgba(255,255,255,.9);border-radius:2px';
    (document.documentElement||document.body).appendChild(overlay);
    return overlay;
}
function describePath(element) {
    var parts=[], node=element;
    while(node && node.nodeType===1 && parts.length<8 && node!==document.documentElement) {
        var part=node.localName;
        if(node.id) { part+='#'+String(node.id).replace(/[^a-zA-Z0-9_-]/g,function(c){return '\\'+c;}); parts.unshift(part); break; }
        var index=1, sibling=node;
        while((sibling=sibling.previousElementSibling)) if(sibling.localName===node.localName) index++;
        parts.unshift(part+':nth-of-type('+index+')');
        node=node.parentElement;
    }
    return parts.join(' > ').slice(0,500);
}
function matchedSelectors(element) {
    var found=[], seen=Object.create(null), visited=0;
    function walk(rules) {
        for(var i=0;i<rules.length && found.length<80 && visited<2500;i++) {
            visited++;
            var rule=rules[i];
            if(rule.selectorText && rule.style) {
                var selector=String(rule.selectorText).slice(0,500);
                try { if(element.matches(selector) && !seen[selector]) {seen[selector]=true;found.push(selector);} } catch(error) {}
            } else if(rule.cssRules) {
                try {walk(rule.cssRules);} catch(error) {}
            }
        }
    }
    for(var s=0;s<document.styleSheets.length && found.length<80;s++) {
        try {walk(document.styleSheets[s].cssRules||[]);} catch(error) {}
    }
    return found;
}
function describe(element, includeSelectors) {
    var classes=[];
    if(element.classList) for(var i=0;i<element.classList.length && i<20;i++) classes.push(String(element.classList[i]).slice(0,80));
    var text='';
    try {text=String(element.textContent||'').replace(/\s+/g,' ').trim().slice(0,160);} catch(error) {}
    return {tag:String(element.localName||'').slice(0,40),id:String(element.id||'').slice(0,120),classes:classes,path:describePath(element),text:text,matchedSelectors:includeSelectors?matchedSelectors(element):[]};
}
function targetOf(event) {
    var target=event.target;
    if(!(target instanceof Element) || target.closest('[data-editor-inspector-overlay]')) return null;
    if(target===document.documentElement || target===document.body) return null;
    return target;
}
function hide() {if(overlay) overlay.style.display='none';lastElement=null;}
function draw(element) {
    if(!element || !element.isConnected) {hide();return;}
    var rect=element.getBoundingClientRect(), layer=ensureOverlay();
    layer.style.display='block';
    layer.style.left=Math.max(0,rect.left)+'px';
    layer.style.top=Math.max(0,rect.top)+'px';
    layer.style.width=Math.max(0,rect.width)+'px';
    layer.style.height=Math.max(0,rect.height)+'px';
    lastElement=element;
}
function pointerMove(event) {
    if(!active || pending) return;
    pending=true;
    requestAnimationFrame(function(){
        pending=false;
        if(!active) {hide();return;}
        var element=targetOf(event);
        if(!element) {hide();return;}
        if(lastElement===element) {draw(element);return;}
        draw(element);
        send('inspector:hover',describe(element,false));
    });
}
function click(event) {
    if(!active) return;
    var element=targetOf(event);
    if(!element) return;
    event.preventDefault();event.stopPropagation();
    if(event.stopImmediatePropagation) event.stopImmediatePropagation();
    draw(element);send('inspector:select',describe(element,true));
    active=false;hide();
}
function keydown(event) {
    if(!active || event.key!=='Escape') return;
    event.preventDefault();event.stopPropagation();active=false;hide();send('inspector:cancel');
}
function exact(value, keys) {
    if(!value || typeof value!=='object' || Array.isArray(value)) return false;
    var actual=Object.keys(value);
    return actual.length===keys.length && keys.every(function(key){return Object.prototype.hasOwnProperty.call(value,key);});
}
window.addEventListener('message',function(event){
    if(event.source!==parent) return;
    var message=event.data;
    if(!exact(message,['version','type','enabled']) || message.version!==1 || message.type!=='inspector:mode' || typeof message.enabled!=='boolean') return;
    active=message.enabled;if(!active) hide();
});
document.addEventListener('pointermove',pointerMove,true);
document.addEventListener('click',click,true);
document.addEventListener('keydown',keydown,true);

}
window.ElementInspectorPreviewBridge = Object.freeze({
    getSource: function () {
        return '(' + previewBridgeRuntime.toString() + ')();';
    }
});
}());
