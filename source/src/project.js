// Only these existing files can be written. Never create files in an unrecognized folder.
const contentFile='source/src/content.json';
let projectFolder=null;
const folderHelp=$('folderHelp').textContent;
function connected(folder){
 projectFolder=folder;
 $('switchFolder').hidden=!folder;
 $('folderHelp').textContent=folder
  ?'Project folder: '+folder.name+'. Future saves in this tab will update it directly.'
  :folderHelp;
}
$('switchFolder').onclick=()=>{connected(null);report('Folder disconnected.')};

function projectOutputs(d){
 return {
  'index.html':publicPage(d),
  'README.md':profileMarkdown(d),
  'factory-profile.svg':profileBanner(d,imageData,svgFont,svgLicense),
  [contentFile]:JSON.stringify(d,null,2)+'\n'
 }
}
class ProjectError extends Error {}
async function existingFile(root,path){
 let folder=root;
 const parts=path.split('/');
 for(const part of parts.slice(0,-1))folder=await folder.getDirectoryHandle(part);
 return folder.getFileHandle(parts.at(-1));
}
async function readText(handle){return (await handle.getFile()).text()}
async function overwrite(handle,text){
 const writer=await handle.createWritable();
 try{await writer.write(text);await writer.close()}
 catch(error){await writer.abort().catch(()=>{});throw error}
}
function editorWithContent(text,before,after){
 const tag='<script id="data" type="application/json">';
 const old=tag+encodeData(before)+'<'+ '/script>';
 if(!text.includes(old)||!text.includes('id="projectSave"')){
  throw new ProjectError('The editor on disk differs from this version. Reopen editor.html from your project folder.')
 }
 return text.replace(old,()=>tag+encodeData(after)+'<'+ '/script>')
}
async function writeProject(root,previous,next){
 const expected=projectOutputs(previous),updated=projectOutputs(next),pending=[];
 // Check every file before changing any of them, including files with no expected edits.
 for(const path of [contentFile,'editor.html','index.html','README.md','factory-profile.svg']){
  const file=await existingFile(root,path);
  const original=await readText(file);
  if(path==='editor.html'){
   updated[path]=editorWithContent(original,previous,next);
  }else if(original!==expected[path]){
   throw new ProjectError(path+' differs from the open project. Check external edits before saving. You can still download a copy.')
  }
  if(original!==updated[path])pending.push({file,path,original,text:updated[path]})
 }
 const completed=[];
 try{
  for(const change of pending){
   if(await readText(change.file)!==change.original)throw new ProjectError(change.path+' changed during the save.');
   await overwrite(change.file,change.text);
   completed.push(change)
  }
 }catch(error){
  let restored=true;
  for(const change of completed.reverse()){
   try{
    if(await readText(change.file)===change.text)await overwrite(change.file,change.original);
    else restored=false
   }catch{restored=false}
  }
  if(!restored)throw new ProjectError('Save interrupted. Some files may have changed. Check your project and export JSON before reloading.');
  throw error
 }
 return pending.length
}
async function saveProject(){
 if(!valid())return;
 const next=structuredClone(data);
 const action=$('projectSave');
 action.disabled=true;$('switchFolder').disabled=true;
 $('controls').inert=true;$('save').disabled=true;$('export').disabled=true;
 try{
  let folder=projectFolder;
  if(!folder){
   folder=await window.showDirectoryPicker({id:'matches-factory',mode:'readwrite'});
  }else if(folder.requestPermission && await folder.requestPermission({mode:'readwrite'})!=='granted'){
   throw new ProjectError('Write access was denied. Disconnect and choose the folder again.')
  }
  report('Checking project files…');
  const count=await writeProject(folder,baseline,next);
  baseline=next;
  connected(folder);
  dirty=false;
  try{localStorage.setItem(key,JSON.stringify(next))}catch{}
  report(count?'Project saved. Refresh index.html to see the update.':'Project is already up to date.');
 }catch(error){
  if(error instanceof ProjectError)report(error.message);
  else if(error.name==='AbortError')report('Save canceled.');
  else if(['NotFoundError','TypeMismatchError'].includes(error.name))report('Choose the project root containing source, index.html, and editor.html.');
  else if(['SecurityError','NotAllowedError'].includes(error.name))report('Write access is unavailable. Allow access or download the files instead.');
  else report('Could not save the project. Check folder access and available space, or download a copy.');
 }finally{
  action.disabled=false;$('switchFolder').disabled=false;
  $('controls').inert=false;$('save').disabled=false;$('export').disabled=false
 }
}
if(typeof window.showDirectoryPicker==='function'){
 $('projectSave').onclick=saveProject
}else{
 $('projectSave').disabled=true;
 $('folderHelp').textContent='For direct saves, open editor.html in desktop Chrome or Edge. File downloads still work here.'
}
