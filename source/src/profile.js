// Shared by the offline editor and the Node build. Text comes from content.json or form fields.
function profileMarkdown(d) {
  function md(x) {
    return String(x || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/[\\`*_{}[\]()#+!|~]/g,'\\$&').replace(/\r?\n/g,'<br>\n');
  }
  function url(x) {
    try { const u=new URL(x); return ['https:','http:'].includes(u.protocol)?u.href:''; }
    catch {return ''}
  }
  const link=(text,to)=>url(to)?'['+md(text)+'](<'+url(to)+'>)':md(text);
  const banner='!['+md(d.title)+'](./factory-banner.svg)';
  const out=[banner,''];
  if (url(d.site)) out.push(link(d.enterLabel||d.title,d.site),'');
  out.push('## '+md(d.aboutHeading),'',md(d.intro),'');
  if(url(d.home)&&!/^https:\/\/github\.com\/[^/]+\/?$/i.test(url(d.home))) out.push(link(d.homeLabel||d.home,d.home),'');
  out.push('## '+md(d.newsHeading),'');
  for(const entry of d.news) out.push('- '+(entry.date?'`'+entry.date.replace(/[`\r\n]/g,'')+'` ':'')+link(entry.title,entry.url));
  out.push('','## '+md(d.projectsHeading),'');
  for(const project of d.projects) out.push('**'+link(project.title,project.url)+'**','',md(project.note),'');
  out.push('## '+md(d.papersHeading),'');
  if(!d.papers.length)out.push(md(d.papersEmpty),'');
  for(const paper of d.papers){
    out.push('- '+link(paper.title,paper.url)+(paper.venue?' · '+md(paper.venue):'')+(url(paper.code)?' · '+link(d.codeLabel,paper.code):''));
  }
  return out.join('\n').trim()+'\n';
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
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 887 444" width="887" height="444" role="img">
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
@media(prefers-reduced-motion:reduce){.leaf,.ripple,.lamp{animation:none;opacity:0}}
</style>
<image width="887" height="1774" xlink:href="data:image/png;base64,${image}"/>
<g transform="translate(0 5)">${heading.replace('#f2dfbe','#763f38')}</g>
${heading}
<text x="428" y="253" text-anchor="middle" fill="#efdabd" font-family="serif" font-size="${Math.min(22,128/Math.max(1,d.sign.length))}" font-weight="bold" letter-spacing="2">${escape(d.sign)}</text>
<g transform="translate(48 118)"><path class="leaf" d="M0 0h6v2h3v4H5v2H1V5h-2V2h1Z"/></g>
<g transform="translate(793 100)"><path class="leaf right" d="M0 0h6v2h3v4H5v2H1V5h-2V2h1Z"/></g>
<ellipse class="ripple" cx="516" cy="411" rx="23" ry="3" fill="none" stroke="#e7eff9" stroke-width="1.5"/>
<path class="lamp" d="M784 311h15v11h-15zM804 311h13v11h-13zM784 327h15v10h-15zM804 327h13v10h-13z" fill="#ffe3a3" opacity=".3"/>
</svg>\n`;
}
if(typeof module!=='undefined' && module.exports)module.exports={profileMarkdown,profileBanner};
