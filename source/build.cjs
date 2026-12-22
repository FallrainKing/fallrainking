const fs=require('fs'),read=p=>fs.readFileSync(__dirname+'/'+p,'utf8'),b64=p=>fs.readFileSync(__dirname+'/'+p).toString('base64');
const out='../',font='font/';
const base=read('src/shell.html').replace('__LICENSE__',read(font+'LICENSE')).replace('__FONT__',b64(font+'jersey-10-latin-400-normal.woff2')).replace('__DISPLAY__',()=>read('src/view.js'));
const pub=base.replace(/<!--EDITOR\w*-->/g,'');
const script=read('src/edit.js').replace('__TEMPLATE__',()=>JSON.stringify(pub).replace(/</g,'\\u003c'));
const editor=base.replace('<!--EDITORSTYLE-->','<style>'+read('src/editor.css')+'</style>').replace('<!--EDITOR-->',read('src/editor.html')).replace('<!--EDITORJS-->',()=>'<script>'+script+'</script>');
const write=(name,html)=>fs.writeFileSync(__dirname+'/'+out+name,html.replace('__ART__',()=>b64(out+'factory.png')).replace('__DATA__',()=>read('src/content.json')));
write('index.html',pub);write('editor.html',editor);
