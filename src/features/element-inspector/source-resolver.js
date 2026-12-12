(function () {
'use strict';
function lineAt(source,index){return source.slice(0,Math.max(0,index)).split('\n').length;}
function findOpeningTag(content,descriptor){
    var tag=String(descriptor.tag||'').toLowerCase();
    if(!/^[a-z][a-z0-9-]*$/.test(tag)) return -1;
    var pattern=new RegExp('<'+tag+'\\b[^>]*>','gi'),match,candidates=[];
    while((match=pattern.exec(content)) && candidates.length<5000){
        var raw=match[0], idMatch=raw.match(/\bid\s*=\s*(["'])(.*?)\1/i);
        var classMatch=raw.match(/\bclass\s*=\s*(["'])(.*?)\1/i);
        var id=idMatch?idMatch[2]:'', classes=classMatch?classMatch[2].split(/\s+/):[];
        if(descriptor.id && id===descriptor.id) return match.index;
        if(!descriptor.id && descriptor.classes && descriptor.classes.length &&
            descriptor.classes.every(function(name){return classes.indexOf(name)!==-1;})) candidates.push(match.index);
        else if(!descriptor.id && (!descriptor.classes || !descriptor.classes.length)) candidates.push(match.index);
    }
    return candidates.length?candidates[0]:-1;
}
function resolveHtml(files,descriptor){
    var results=[];
    files.filter(function(file){return file.type==='html';}).forEach(function(file){
        var index=findOpeningTag(file.content,descriptor);
        if(index<0) return;
        var line=lineAt(file.content,index);
        results.push({language:'html',fileId:file.id,fileName:file.name,start:index,end:index+String(descriptor.tag||'').length+1,
            lineStart:line,lineEnd:line,confidence:descriptor.id?'High':(descriptor.classes&&descriptor.classes.length?'Medium':'Low'),
            detail:descriptor.id?'Matched by element ID':'Matched by tag and available classes'});
    });
    return results.slice(0,10);
}
function resolveCss(files,descriptor){
    var results=[],selectors=Array.isArray(descriptor.matchedSelectors)?descriptor.matchedSelectors.slice(0,80):[];
    files.filter(function(file){return file.type==='css';}).forEach(function(file){
        selectors.forEach(function(selector){
            if(typeof selector!=='string' || !selector || selector.length>500) return;
            var index=file.content.indexOf(selector);
            if(index<0) return;
            var open=file.content.indexOf('{',index+selector.length);
            if(open<0) return;
            var close=file.content.indexOf('}',open+1), end=close<0?open+1:close+1;
            results.push({language:'css',fileId:file.id,fileName:file.name,start:index,end:end,
                lineStart:lineAt(file.content,index),lineEnd:lineAt(file.content,close<0?open:close),
                confidence:'High',detail:selector});
        });
    });
    var unique=[],seen=Object.create(null);
    results.forEach(function(item){var key=item.fileId+':'+item.start;if(!seen[key]){seen[key]=true;unique.push(item);}});
    return unique.slice(0,20);
}
function resolveJs(files,descriptor){
    var needles=[];
    if(descriptor.id) needles.push(descriptor.id);
    (descriptor.classes||[]).slice(0,8).forEach(function(value){needles.push(value);});
    var results=[];
    files.filter(function(file){return file.type==='js';}).forEach(function(file){
        var lines=file.content.split('\n'),offset=0;
        lines.forEach(function(line,index){
            if(results.length>=20) return;
            var match=needles.find(function(needle){return needle && line.indexOf(needle)!==-1;});
            if(match && /querySelector|getElementById|getElementsByClassName|classList|addEventListener|onclick|oninput|onchange|onsubmit/i.test(line)){
                var start=offset+line.indexOf(match);
                results.push({language:'js',fileId:file.id,fileName:file.name,start:start,end:start+match.length,
                    lineStart:index+1,lineEnd:index+1,confidence:'Low',
                    detail:'Possible textual reference only; static search cannot prove a runtime relationship'});
            }
            offset+=line.length+1;
        });
    });
    return results;
}
function resolve(files,descriptor){
    var safe=Array.isArray(files)?files.filter(function(file){
        return file && typeof file.id==='string' && typeof file.name==='string' &&
            ['html','css','js'].indexOf(file.type)!==-1 && typeof file.content==='string';
    }):[];
    return {html:resolveHtml(safe,descriptor),css:resolveCss(safe,descriptor),js:resolveJs(safe,descriptor)};
}
window.ElementInspectorSourceResolver=Object.freeze({resolve:resolve});
}());