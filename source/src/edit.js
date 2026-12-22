const template=__TEMPLATE__;
const svgFont=__SVG_FONT__;
const svgLicense=__SVG_LICENSE__;
const key='matches-factory-en:'+location.pathname;
const legacyKey='matches-factory-v1:'+location.pathname;
const keys={news:['date','title','note','url'],projects:['title','note','url'],papers:['title','venue','note','url','code']};
const fields={
 title:'Title',sign:'Factory sign',intro:'Biography',contactLabel:'Email link text',homeLabel:'Website link text',
 home:'Website URL',email:'Email address',date:'Date or issue number',note:'Description',venue:'Conference or journal and year',
 code:'Code URL',url:'Link URL'
};
const tabs=['Factory entrance','About me','Latest news','Open source','Publications'];
let last=null,dirty=false,baseline=structuredClone(initial);
function report(msg){$('status').textContent=msg}
function modified(){dirty=true;report('Unsaved changes.');render()}
function field(parent,obj,k,label){
 const multi=['intro','note'].includes(k),row=tag('label',label||fields[k]||'Section heading','field');
 const inp=tag(multi?'textarea':'input');
 inp.value=obj[k];if(multi)inp.rows=4;
 if(['url','code','home','site'].includes(k)){inp.type='url';inp.placeholder='https://… (optional)'}
 if(k==='email'){inp.type='email';inp.placeholder='Optional'}
 inp.required=k.endsWith('Heading')||k==='title';
 function validate(){
  inp.setCustomValidity('');
  if(inp.type==='url'&&inp.value&&!safe(inp.value))inp.setCustomValidity('Enter an HTTP or HTTPS URL.');
  if(inp.type==='email'&&inp.value&&(inp.validity.typeMismatch||!/^\S+@[^\s@?]+\.[^\s@?]+$/.test(inp.value)))inp.setCustomValidity('Enter a valid email address.');
  if(inp.required&&!inp.value.trim())inp.setCustomValidity('Enter a title.');
 }
 validate();
 inp.oninput=()=>{
  obj[k]=['email','home','code','url','site'].includes(k)?inp.value.trim():inp.value;
  validate();modified()
 };
 row.append(inp);parent.append(row)
}
function populate(keep=0){
 const f=$('form');f.replaceChildren();
 ['brand',...sections].forEach((k,i)=>{
  const d=tag('details');d.open=keep===i;d.append(tag('summary',tabs[i]));f.append(d);
  d.ontoggle=()=>{if(!d.open)return;
   for(const other of f.children)if(other!==d)other.open=false;
   if(matchMedia('(min-width:861px)').matches){
    $(k==='brand'?'title':k).scrollIntoView({block:'center'});
    $('controls').scrollTop=0;
    if(d.offsetTop>$('controls').clientHeight*.4)$('controls').scrollTop=d.offsetTop-$('controls').offsetTop-8;
   }
  };
  if(!i){field(d,data,'title','Page title');field(d,data,'sign');return}
  field(d,data,k+'Heading');
  if(k==='papers')field(d,data,'papersEmpty','Message when no papers are listed');
  if(k==='about'){
   d.append(tag('small','Keep the first few lines short. The full biography opens when visitors select the heading.'));
   for(const p of ['intro','email','contactLabel','home','homeLabel'])field(d,data,p);
   return
  }
  d.append(tag('small','The scene shows the first '+limits[k]+' entries. Select the heading to see all entries.'));
  const list=tag('div');d.append(list);
  function paint(focus=-1){
   list.replaceChildren();const items=data[k];
   items.forEach((it,j)=>{
    const fs=tag('fieldset');fs.append(tag('legend','Entry '+(j+1)));list.append(fs);
    for(const name of keys[k])field(fs,it,name,k==='papers'&&name==='note'?'Authors and abstract':null);
    const tools=tag('div','','row');
    for(const direction of [-1,1]){
     const b=button(direction===-1?'Move up':'Move down',()=>{
      const dest=j+direction;items.splice(j,1);items.splice(dest,0,it);paint(dest);modified()
     });b.disabled=!items[j+direction];tools.append(b)
    }
    tools.append(button('Delete',()=>{
     last=structuredClone(data);items.splice(j,1);paint();modified();report('Entry deleted. Undo in Drafts and backups.')
    }));fs.append(tools);
   });
   if(focus>=0)list.children[focus]?.querySelector('input')?.focus()
  }
  paint();
  d.append(button('+ Add entry',()=>{
   data[k].push(Object.fromEntries(keys[k].map(x=>[x,''])));paint(data[k].length-1);modified()
  }))
 })
 const other=tag('details');other.append(tag('summary','Button labels'));
 for(const [k,label] of Object.entries({allLabel:'Read all',pauseLabel:'Pause',playLabel:'Resume',paperLabel:'Paper link',codeLabel:'Code link',projectLabel:'Project link',newsLabel:'News link'}))field(other,data,k,label);
 f.append(other);
 const profileTab=tag('details');profileTab.append(tag('summary','GitHub profile'));
 profileTab.append(tag('small','The image and top link open this site. Keep README.md and factory-profile.svg together in the repository root.'));
 field(profileTab,data,'site','Published website URL');profileTab.querySelector('input').id='site-url';
 field(profileTab,data,'enterLabel','Website link text');
 const downloads=tag('div','','row');
 downloads.append(button('Preview GitHub profile',previewProfile),button('Download README.md',profile),button('Download profile SVG',banner));
 profileTab.append(downloads);f.append(profileTab)
}
function normalize(raw){
 const v={};if(!raw||typeof raw!=='object')throw Error();
 function str(x){if(typeof x!=='string')throw Error();return x}
 for(const k of Object.keys(initial)){
  if(keys[k]){
   if(!Array.isArray(raw[k]))throw Error();
   v[k]=raw[k].map(it=>Object.fromEntries(keys[k].map(p=>[p,str(it[p]??'')])))
  }else v[k]=str(raw[k]??initial[k])
 }return v
}
function replace(raw,msg){
 const fresh=normalize(raw);last=structuredClone(data);data=fresh;populate();modified();report(msg)
}
function download(content,name,type){
 const a=tag('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function valid(){
 const invalid=$('form').querySelector(':invalid');
 if(!invalid)return true;
 invalid.closest('details').open=true;invalid.focus();
 report(invalid.validationMessage||'Check the highlighted field.');
 return false
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));dirty=false;report('Draft saved in this browser.');return true}
 catch{report('Local storage is unavailable. Export JSON to keep a backup.');return false}
}
$('save').onclick=save;
$('restore').onclick=()=>{try{replace(JSON.parse(localStorage.getItem(key)),'Draft loaded.');dirty=false}catch{report('No draft is available in this browser.')}};
$('backup').onclick=()=>{download(JSON.stringify(data,null,2)+'\n','content.json','application/json');dirty=false;report('JSON backup downloaded.')};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{replace(JSON.parse(await file.text()),'Content imported. Save to apply it.')}catch{report('Choose a JSON backup exported by this editor.')}
 e.target.value=''
};
$('reset').onclick=()=>replace(baseline,'Project data restored. You can undo this change.');
$('undo').onclick=()=>last?replace(last,'Previous content restored.'):report('No changes to undo.');
const imageData=$('factory').src.split(',')[1];
const encodeData=d=>JSON.stringify(d).replace(/</g,'\\u003c');
function publicPage(d){
 return template.replace('__ART__',()=>imageData).replace('__DATA__',()=>encodeData(d))
}
$('export').onclick=()=>{
 if(!valid())return;
 download(publicPage(data),'index.html','text/html');if(save())report('Website downloaded and draft saved.')
};
let pos=0;
$('preview').onclick=()=>{pos=scrollY;document.body.classList.add('preview');window.scrollTo(0,0);fit()};
$('exit').onclick=()=>{document.body.classList.remove('preview');window.scrollTo(0,pos);fit()};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
data=structuredClone(initial);
try{
 const stored=localStorage.getItem(key);
 if(stored&&stored!==JSON.stringify(initial)) report('A browser draft is available in Drafts and backups.');
 const old=localStorage.getItem(legacyKey);
 if(old){
  $('legacy').hidden=false;
  $('legacy').onclick=()=>download(old,'previous-draft.json','application/json')
 }
}catch{report('Local storage is unavailable. Use JSON backups.')}
populate();render();

function profile(){
 if(!valid())return;
 download(profileMarkdown(data),'README.md','text/markdown');
 report('README downloaded. Keep factory-profile.svg in the same folder.')
}
function banner(){
 if(!valid())return;
 download(profileBanner(data,imageData,svgFont,svgLicense),'factory-profile.svg','image/svg+xml');
 report('Full profile SVG downloaded.')
}

function previewProfile(){
 if(!valid())return;
 const body=$('profileBody');
 body.replaceChildren();
 link(body,data.enterLabel||data.title,data.site);
 const image=tag('img');
 image.alt=data.title;
 image.src=URL.createObjectURL(new Blob([profileBanner(data,imageData,svgFont,svgLicense)],{type:'image/svg+xml'}));
 const dest=safe(data.site);
 if(dest){
  const anchor=tag('a');
  anchor.href=dest;anchor.target='_blank';anchor.rel='noopener noreferrer';
  anchor.append(image);body.append(anchor)
 }else body.append(image);
 const projects=tag('nav');
 for(const item of data.projects)link(projects,item.title,item.url);
 body.append(projects,tag('p','The README also includes a collapsible text version. Website links open the last published version.'));
 const dialog=$('profilePreview');
 dialog.onclose=()=>{URL.revokeObjectURL(image.src);body.replaceChildren()};
 dialog.showModal();dialog.scrollTop=0
}
$('closeProfile').onclick=()=>$('profilePreview').close();
