const template=__TEMPLATE__;
const key='matches-factory-v1:'+location.pathname;
const keys={news:['date','title','note','url'],projects:['title','note','url'],papers:['title','venue','note','url','code']};
const fields={title:'标题',sign:'厂墙上的字',intro:'介绍正文（可换行）',contactLabel:'邮件链接文字',homeLabel:'主页链接文字',home:'个人主页网址',email:'联系邮箱',date:'日期或编号',note:'详情 / 作者 / 摘要',venue:'会议、期刊及年份',code:'代码链接',url:'访问链接'};
const tabs=['厂名与外景','打字机 · 个人介绍','车间黑板 · 最新新闻','火柴盒 · 开源项目','技术档案 · 学术成果'];
let last=null,dirty=false;
function report(msg){$('status').textContent=msg}
function modified(){dirty=true;report('已修改，尚未保存');render()}
function field(parent,obj,k,label){
 const multi=['intro','note'].includes(k),row=tag('label',label||fields[k]||'栏目标题','field');
 const inp=tag(multi?'textarea':'input');
 inp.value=obj[k];if(multi)inp.rows=3;
 if(['url','code','home','site'].includes(k)){inp.type='url';inp.placeholder='https://…（可留空）'}
 if(k==='email'){inp.type='email';inp.placeholder='可留空'}
 if((k.endsWith('Heading')||k==='title'))inp.required=true;
 const validate=()=>{
  if(inp.type==='url')inp.setCustomValidity(inp.value&&!safe(inp.value)?'请填写 http 或 https 网址':'');
  if(inp.required)inp.setCustomValidity(inp.value.trim()?'':'请填写标题');
 };
 validate();inp.oninput=()=>{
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
  if(!i){field(d,data,'title','天空主标题');field(d,data,'sign');return}
  field(d,data,k+'Heading');
  if(k==='about'){
   d.append(tag('small','纸上优先显示前三行，点击栏目标题阅读全文。'));
   for(const p of ['intro','email','contactLabel','home','homeLabel'])field(d,data,p);
   return
  }
  d.append(tag('small','按当前顺序展示前 '+limits[k]+' 条。点击栏目标题可阅读全部，点击条目可查看详情和链接。'));
  const list=tag('div');d.append(list);
  function paint(focus=-1){
   list.replaceChildren();const items=data[k];
   items.forEach((it,j)=>{
    const fs=tag('fieldset');fs.append(tag('legend','第 '+(j+1)+' 条'));list.append(fs);
    for(const key of keys[k])field(fs,it,key);
    const tools=tag('div','','row');
    for(const direction of [-1,1]){
     const b=button(direction===-1?'上移':'下移',()=>{
      const dest=j+direction;items.splice(j,1);items.splice(dest,0,it);paint(dest);modified()
     });b.disabled=!items[j+direction];tools.append(b)
    }
    tools.append(button('删除',()=>{
     last=structuredClone(data);items.splice(j,1);paint();modified();report('已删除，可在「草稿与备份」中撤销替换')
    }));fs.append(tools);
   });
   if(focus>=0)list.children[focus]?.querySelector('input')?.focus()
  }
  paint();
  d.append(button('＋ 添加一条',()=>{
   data[k].push(Object.fromEntries(keys[k].map(x=>[x,''])));paint(data[k].length-1);modified()
  }))
 })
 const other=tag('details');other.append(tag('summary','主页按钮文字'));
 for(const [k,label] of Object.entries({allLabel:'阅读全文',pauseLabel:'暂停',playLabel:'播放',paperLabel:'论文网址',codeLabel:'代码网址',projectLabel:'项目网址',newsLabel:'新闻网址'}))field(other,data,k,label);
 f.append(other);
 const profileTab=tag('details');profileTab.append(tag('summary','GitHub 个人资料页入口'));
 profileTab.append(tag('small','可选。先把 index.html 发布到 GitHub Pages，再填写网址，导出含入口链接和内容摘要的 Markdown。'));
 field(profileTab,data,'site','发布后的完整网址');profileTab.querySelector('input').id='site-url';
 field(profileTab,data,'enterLabel','入口文字');profileTab.append(button('导出 README.md',profile));
 f.append(profileTab)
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
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));dirty=false;report('已保存至本机浏览器');return true}
 catch{report('浏览器阻止了本机存储，请导出 JSON 备份。');return false}
}
$('save').onclick=save;
$('restore').onclick=()=>{try{replace(JSON.parse(localStorage.getItem(key)),'已载入本机草稿');dirty=false}catch{report('没有可用的本机草稿。')}};
$('backup').onclick=()=>{download(JSON.stringify(data,null,2),'matches-content.json','application/json');dirty=false;report('已生成 JSON 备份')};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{replace(JSON.parse(await file.text()),'已导入，请保存草稿')}catch{report('文件格式不对，请选择本编辑器导出的 JSON。')}
 e.target.value=''
};
$('reset').onclick=()=>replace(initial,'已载入示例，可以撤销替换');
$('undo').onclick=()=>last?replace(last,'已撤销上次替换或删除'):report('暂无可撤销的替换');
$('export').onclick=()=>{
 const invalid=$('form').querySelector(':invalid');
 if(invalid){invalid.closest('details').open=true;invalid.focus();invalid.reportValidity();report('请检查标题和链接。');return}
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 const html=template.replace('__ART__',()=>$('factory').src.split(',')[1]).replace('__DATA__',()=>json);
 download(html,'index.html','text/html');if(save())report('已导出公开版并保存本机草稿')
};
let pos=0;
$('preview').onclick=()=>{pos=scrollY;document.body.classList.add('preview');window.scrollTo(0,0);fit()};
$('exit').onclick=()=>{document.body.classList.remove('preview');window.scrollTo(0,pos);fit()};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
data=structuredClone(initial);
try{const stored=localStorage.getItem(key);if(stored){data=normalize(JSON.parse(stored));report('已自动载入上次保存的草稿')}}catch{report('本机草稿不可用，请用 JSON 备份')}
populate();render()

function md(value){
 return String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\\`*_{}[\]()#+!|~]/g,'\\$&').replace(/\n/g,'  \n')
}
function profile(){
 const url=safe(data.site);
 if(!url){$('site-url').closest('details').open=true;$('site-url').focus();report('请先填写已发布的 GitHub Pages 网址。');return}
 const anchor=(s,u)=>safe(u)?'['+md(s)+'](<'+safe(u)+'>)':md(s);
 const lines=['# '+md(data.title),'',anchor(data.enterLabel||data.title,url),'','## '+md(data.aboutHeading),'',md(data.intro),''];
 if(safe(data.home))lines.push(anchor(data.homeLabel||data.home,data.home),'');
 for(const k of sections.slice(1)){
  if(!data[k].length)continue;
  lines.push('## '+md(data[k+'Heading']),'');
  for(const item of data[k]){
   const link=anchor(item.title,item.url);
   lines.push('- '+(item.date?md(item.date)+' · ':'')+link+(item.venue?' · '+md(item.venue):'')+(safe(item.code)?' · '+anchor(data.codeLabel,item.code):''));
  }
  lines.push('');
 }
 download(lines.join('\n'),'README.md','text/markdown');
 report('已导出 GitHub 个人资料页入口。')
}

