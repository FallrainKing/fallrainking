// Both the in-browser editor and the CLI use these functions.
function profileMarkdown(d) {
  const md=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/[\\`*_{}[\]()#+!|~]/g,'\\$&').replace(/\r?\n/g,'<br>\n');
  function destination(href) {
    try {const u=new URL(href);return ['http:','https:'].includes(u.protocol)?u.href:''}
    catch{return ''}
  }
  function link(label,href){
    const to=destination(href);
    return to?'['+md(label)+'](<'+to+'>)':md(label)
  }
  const home=destination(d.site);
  const image='!['+md(d.title)+'](./factory-profile.svg)';
  const out=[];
  if(home)out.push('**'+link(d.enterLabel||d.title,home)+'**','');
  out.push(home?'['+image+'](<'+home+'>)':image,'');
  const links=d.projects.filter(p=>destination(p.url)).map(p=>link(p.title,p.url));
  if(links.length)out.push(links.join(' · '),'');
  // Keep searchable, readable text and direct paper links without repeating the whole page on screen.
  out.push('<details>','<summary>'+md(d.allLabel||'Read all')+'</summary>','',
    '### '+md(d.aboutHeading),'',md(d.intro),'');
  if(destination(d.home))out.push(link(d.homeLabel||d.home,d.home),'');
  if(d.news.length){
    out.push('### '+md(d.newsHeading),'');
    for(const row of d.news)out.push('- '+(row.date?md(row.date)+' · ':'')+link(row.title,row.url));
    out.push('')
  }
  if(d.projects.length){
    out.push('### '+md(d.projectsHeading),'');
    for(const p of d.projects)out.push('**'+link(p.title,p.url)+'**','',md(p.note),'')
  }
  out.push('### '+md(d.papersHeading),'');
  if(!d.papers.length)out.push(md(d.papersEmpty));
  for(const p of d.papers)out.push('- '+link(p.title,p.url)+(p.venue?' · '+md(p.venue):'')+(destination(p.code)?' · '+link(d.codeLabel,p.code):''));
  return out.join('\n').trim()+'\n\n</details>\n'
}

// Use a fixed pixel grid and deterministic text wrapping in both Node and browsers.
function factoryScenes(d){
  const esc=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const units=s=>Array.from(s).reduce((w,c)=>w+(c.codePointAt(0)>255?2:1),0);
  function clip(s,max){
    const str=String(s||'').replace(/\s+/g,' ').trim();
    if(units(str)<=max)return str;
    let short='',n=0;
    for(const c of str){
      n+=units(c); if(n>max-2)break;
      short+=c
    }
    return short.trimEnd()+'…'
  }
  function wrap(text,max,limit){
    const lines=[];
    for(let rest of text.split(/\r?\n/)){
      rest=rest.trim().replace(/\s+/g,' ');
      while(units(rest)>max){
        let part='',n=0;
        for(const c of rest){n+=units(c);if(n>max)break;part+=c}
        const space=part.lastIndexOf(' ');
        if(space>max/2)part=part.slice(0,space);
        lines.push(part.trimEnd());rest=rest.slice(part.length).trimStart();
        if(lines.length===limit)break
      }
      lines.push(rest);
      if(lines.length>limit)break
    }
    if(lines.length>limit)lines[limit-1]=clip(lines[limit-1]+'…',max);
    return lines.slice(0,limit)
  }
  const text=(x,y,s,size,style='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+style+'>'+esc(s)+'</text>';
  const center='text-anchor="middle"';
  const heading=(x,y,s,width,align='')=>{
    const bounded=clip(s,30);
    const size=Math.min(42,width/(Math.max(1,units(bounded))*.62));
    return text(x,y,bounded,size,'class="heading" '+align)
  };
  const bio=wrap(d.intro,36,4);
  const contact=[d.email&&d.contactLabel,d.home&&d.homeLabel].filter(Boolean).join('   ·   ');
  const offset=(4-bio.length)*10+(contact?0:10);
  const last=bio.at(-1);
  const news=d.news.slice(0,3).map((row,i)=>{
    const y=943+32*i;
    return text(80,y,clip(row.date,10),15,'fill="#dec18e"')+text(row.date?183:80,y,clip(row.title,row.date?28:38),16)
  }).join('\n');
  const boxes=d.projects.slice(0,3).map((p,i)=>{
    const x=[208,460,718][i],s=clip(p.title,18),w=units(s)*9.5+22;
    return '<rect x="'+(x-w/2)+'" y="1324" width="'+w+'" height="25" fill="#211f20" stroke="#b19a7c"/>'+
      text(x,1342,s,15,center+' font-weight="bold" fill="#fff2da"')
  }).join('\n');
  const archive=d.papers.length?d.papers.slice(0,2).map((p,i)=>
    text(398,1573+i*66,clip(p.title,36),17,'font-weight="bold"')+
    text(398,1598+i*66,clip(p.venue,41),15,'fill="#754338"')
  ).join('\n'):'<path d="M399 1576h23v23h-23z M402 1579h17v17h-17z" transform="rotate(-7,410,1587)" stroke="#935c46" fill="none"/>'+
      text(434,1594,clip(d.papersEmpty,32),18,'fill="#735949"');
  return `<g font-family="monospace" fill="#372728">
  <g transform="translate(0 ${offset})">
    ${heading(446,510,d.aboutHeading,346,center)}
    ${bio.map((s,i)=>text(446,534+i*20,s,15,center)).join('\n    ')}
    <rect class="caret" x="${Math.round(450+units(last)*4.52)}" y="${522+20*(bio.length-1)}" width="6" height="14"/>
  </g>
  ${text(446,609,clip(contact,38),14,center+' font-family="sans-serif" font-weight="bold" fill="#783c2e"')}
  <g fill="#e6ecde">${heading(80,906,d.newsHeading,380)}
    ${news}
  </g>
  ${heading(443,1180,d.projectsHeading,400,center)}
  ${boxes}
  ${heading(397,1531,d.papersHeading,389)}
  <path d="M397 1544h400" stroke="#b6a48b"/>
  ${archive}
</g>`;
}

// This SVG is a standalone viewport onto the unlettered background. No scripts or remote resources.
function profileBanner(d, image, font, license) {
  const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const line=(s,top,size,width,style)=>{
    const n=Array.from(s).reduce((v,c)=>v+(c.charCodeAt(0)>255?1:.52),0);
    const px=Math.min(size,width/Math.max(1,n));
    return '<text x="444" y="'+top+'" text-anchor="middle" font-size="'+px+'" '+style+'>'+escape(s)+'</text>';
  };
  const heading=line(d.title,83,80,594,'font-family="Jersey,monospace" stroke="#35232a" stroke-width="5" paint-order="stroke" fill="#f2dfbe"');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 887 1774" width="887" height="1774" role="img">
<title>${escape(d.title)}</title>
<metadata>${escape(license)}</metadata>
<style>
@font-face{font-family:Jersey;src:url(data:font/woff2;base64,${font}) format('woff2')}
@keyframes fall{0%,81%,100%{opacity:0}9%,72%{opacity:1}30%{transform:translate(36px,103px) rotate(93deg)}58%{transform:translate(12px,185px) rotate(253deg)}81%,100%{transform:translate(57px,274px) rotate(360deg)}}
@keyframes wave{from{opacity:.8;transform:scale(.1)}25%,100%{opacity:0;transform:scale(1.35)}}
@keyframes glow{from{opacity:.06}to{opacity:.56}}
.leaf{animation:fall 11s steps(64) infinite;fill:#bb9048}
.right{animation-delay:-6s;animation-duration:15s}
.ripple{animation:wave 5s steps(10) infinite;transform-origin:center;transform-box:fill-box}
.lamp{animation:glow 5s ease-in-out infinite alternate}
.heading{font-family:Jersey,monospace;letter-spacing:1px}
@keyframes blink{50%{opacity:0}}
.caret{animation:blink 1.35s steps(1) infinite}
@media(prefers-reduced-motion:reduce){.caret,.leaf,.ripple,.lamp{animation:none;opacity:0}}
</style>
<image width="887" height="1774" xlink:href="data:image/png;base64,${image}"/>
<g transform="translate(0 5)">${heading.replace('#f2dfbe','#763f38')}</g>
${heading}
<text x="428" y="253" text-anchor="middle" fill="#efdabd" font-family="serif" font-size="${Math.min(22,128/Math.max(1,d.sign.length))}" font-weight="bold" letter-spacing="2">${escape(d.sign)}</text>
<g transform="translate(48 118)"><path class="leaf" d="M0 0h6v2h3v4H5v2H1V5h-2V2h1Z"/></g>
<g transform="translate(793 100)"><path class="leaf right" d="M0 0h6v2h3v4H5v2H1V5h-2V2h1Z"/></g>
<ellipse class="ripple" cx="516" cy="411" rx="23" ry="3" fill="none" stroke="#e7eff9" stroke-width="1.5"/>
<path class="lamp" d="M784 311h15v11h-15zM804 311h13v11h-13zM784 327h15v10h-15zM804 327h13v10h-13z" fill="#ffe3a3" opacity=".3"/>
${factoryScenes(d)}
</svg>\n`;
}
if(typeof module!=='undefined' && module.exports)module.exports={profileMarkdown,profileBanner};
