const fs = require('node:fs');
const path = require('node:path');
const {profileMarkdown,profileBanner} = require('./src/profile.js');
const read = (name,encoding='utf8') => fs.readFileSync(path.join(__dirname,name),encoding);
const write = (name,value) => fs.writeFileSync(path.join(__dirname,'..',name),value);
const content=JSON.parse(read('src/content.json'));
const art=read('../factory.png','base64');
const license=read('font/LICENSE');
const font=read('font/jersey-10-latin-400-normal.woff2','base64');
const base=read('src/shell.html')
  .replace('__LICENSE__',()=>license)
  .replace('__FONT__',()=>font)
  .replace('__DISPLAY__',()=>read('src/view.js'));
const pub=base.replace(/<!--EDITOR\w*-->/g,'');
const jsString=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const script=read('src/profile.js')+'\n'+(read('src/edit.js')+'\n'+read('src/project.js'))
  .replace('__TEMPLATE__',()=>jsString(pub))
  .replace('__SVG_FONT__',()=>jsString(font))
  .replace('__SVG_LICENSE__',()=>jsString(license));
const editor=base.replace('<!--EDITORSTYLE-->',()=>'<style>'+read('src/editor.css')+'</style>')
  .replace('<!--EDITOR-->',()=>read('src/editor.html'))
  .replace('<!--EDITORJS-->',()=>'<script>'+script+'</script>');
function page(html){
  return html.replace('__ART__',()=>art).replace('__DATA__',()=>jsString(content));
}
write('index.html',page(pub));
write('editor.html',page(editor));
write('README.md',profileMarkdown(content));
write('factory-profile.svg',profileBanner(content,art,font,license));
