'use strict';
const $=id=>document.getElementById(id);
const initial=JSON.parse($('data').textContent);
let data=initial;
const sections=['about','news','projects','papers'];
const limits={news:3,projects:3,papers:2};
function tag(type,text='',cls=''){
 const e=document.createElement(type); e.textContent=text; e.className=cls;return e;
}
function safe(url){
 if(!url)return '';
 try {const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:''} catch{return ''}
}
function link(parent,title,url,isMail=false){
 const href=isMail?(/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(url)?'mailto:'+encodeURIComponent(url).replace('%40','@'):''):safe(url);
 if(!href)return;
 const a=tag('a',title);a.href=href;a.target='_blank';a.rel='noopener noreferrer';parent.append(a);
}
function contacts(parent){
 link(parent,data.contactLabel||data.email,data.email,true);link(parent,data.homeLabel||data.home,data.home)
}
function button(text,callback,cls=''){
 const b=tag('button',text,cls);b.type='button';b.onclick=callback;return b
}
function read(section,idx){
 const wrap=$('details');wrap.replaceChildren();
 $('chapter').textContent=section?data[section+'Heading']:data.title;
 for(const s of section?[section]:sections){
  const rows=s==='about'?[{}]:data[s];
  if(!section){const t=tag('h3',data[s+'Heading']);t.style.marginTop='22px';wrap.append(t)}
  rows.forEach((r,i)=>{
   if(idx!==undefined&&idx!==i)return;
   const a=tag('article');wrap.append(a);
   if(s==='about'){a.append(tag('p',data.intro));contacts(a);return}
   if(r.date||r.venue)a.append(tag('small',r.date||r.venue));
   a.append(tag('h3',r.title));
   if(r.note)a.append(tag('p',r.note));
   link(a,s==='papers'?data.paperLabel:s==='projects'?data.projectLabel:data.newsLabel,r.url);
   link(a,data.codeLabel,r.code);
  })
  if(!rows.length)wrap.append(tag('p',s==='papers'?data.papersEmpty:'—'));
 }
 $('reader').showModal();$('reader').scrollTop=0;
}
function fit(){
 const canvas=$('canvas');
 for(const el of canvas.querySelectorAll('h2,#title,#sign')){
  el.style.fontSize='';
  let size=parseFloat(getComputedStyle(el).fontSize);
  const w=el.tagName==='H2'?el.parentNode.parentNode.clientWidth-(el.nextSibling?.offsetWidth||0)-15:el.clientWidth-8;
  const m=document.createElement('canvas').getContext('2d'); const cs=getComputedStyle(el);m.font=cs.fontWeight+' '+size+'px '+cs.fontFamily;const needed=m.measureText(el.textContent).width+(parseFloat(cs.letterSpacing)||0)*el.textContent.length; if(w>0&&needed>w)el.style.fontSize=(size*w/needed)+'px';
 }
 const el=$('intro');el.style.fontSize='';
 const area=$('about');
 let size=parseFloat(getComputedStyle(el).fontSize);
 const min=canvas.clientWidth*.014;
 while(size>min && (area.scrollHeight>area.clientHeight+1||el.scrollHeight>el.clientHeight+1)){
  size-=.25;el.style.fontSize=size+'px'
 }
}
function render(){
 document.title=data.title+($("panel")?" | Editor":""); $('all').textContent=data.allLabel; pause($('canvas').classList.contains('paused'));
 $('title').textContent=data.title;$('sign').textContent=data.sign;
 $('quick').replaceChildren();
 for(const s of sections){
  const title=data[s+'Heading'];
  const btn=button('',()=>read(s),'sectionButton');
  btn.append(tag('h2',title,'display'));btn.title='Read full section';
  const more=s==='about'?0:data[s].length-limits[s];
  if(more>0)btn.append(tag('span','+'+more,'count'));
  $(s).replaceChildren(btn);
  $('quick').append(button(title,()=>read(s)));
 }
 const intro=tag('p',data.intro);intro.id='intro';intro.title=data.intro;
 const contact=tag('div');contact.id='contact';contacts(contact);$('about').append(intro,contact);
 const news=tag('div','','entries');$('news').append(news);
 data.news.slice(0,3).forEach((item,i)=>{
  const b=button('',()=>read('news',i),'line');
  b.append(tag('span',item.date||'·','date trim'),tag('span',item.title,'trim'));b.title=item.title;news.append(b);
 });
 $('boxes').replaceChildren();
 data.projects.slice(0,3).forEach((item,i)=>{
  const b=button('',()=>read('projects',i),'box');
  b.title=item.title;b.style.left=[10.9,39.45,68.45][i]+'%';
  b.append(tag('span',item.title,'trim'));$('boxes').append(b);
 });
 const rows=tag('div','','entries');$('papers').append(rows);
 if(!data.papers.length)rows.append(tag('p',data.papersEmpty,'emptyArchive'));
 data.papers.slice(0,2).forEach((item,i)=>{
  const b=button('',()=>read('papers',i),'paper');
  b.append(tag('strong',item.title,'trim'),tag('small',item.venue,'trim'));b.title=item.title;rows.append(b);
 });
 requestAnimationFrame(fit)
}
$('all').onclick=()=>read();
$('close').onclick=()=>$('reader').close();
$('reader').onclick=e=>{if(e.target===$('reader')){
 const r=e.target.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
}};
function pause(x){
 $('canvas').classList.toggle('paused',x);$('pause').textContent=x?data.playLabel:data.pauseLabel;
}
$('pause').onclick=()=>pause(!$('canvas').classList.contains('paused'));
pause(matchMedia('(prefers-reduced-motion: reduce)').matches);
render();
new ResizeObserver(fit).observe($('canvas'));document.fonts.ready.then(fit);
