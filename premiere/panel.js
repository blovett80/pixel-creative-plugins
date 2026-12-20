const nativeHost=typeof require==='function';
const editor=nativeHost && require('premierepro');
const pixelStorage=nativeHost && require('uxp').storage;
const el=id=>document.getElementById(id);
function jobToken(){
  const digits='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
  // Request identifier only. The key is never written to disk.
  return digits.replace(/[xy]/g,c=>{
    const n=Math.floor(Math.random()*16);
    return (c==='x'?n:(n&3)|8).toString(16);
  });
}
async function destination(){
  const project=await editor.Project.getActiveProject();
  if(!project)throw Error('Open a project first.');
  const bin=await project.getInsertionBin() || await project.getRootItem();
  const folder=await pixelStorage.localFileSystem.getFolder();
  if(!folder)return null;
  return {project,bin,folder};
}
async function importAsset(target,file){
  const {project,bin,folder}=target;
  const entry=await folder.createFile('Pixel-'+jobToken()+'.'+file.ext,{overwrite:false});
  await entry.write(file.bytes,{format:pixelStorage.formats.binary});
  const current=await editor.Project.getActiveProject();
  if(!current || current.guid.toString()!==project.guid.toString())throw Error('Project changed. Import the saved file manually from the selected folder.');
  const ok=await project.importFiles([entry.nativePath],true,bin,false);
  if(!ok)throw Error('Media saved. Import the file manually from the selected folder.');
}
let kind='video';
let service='Pixel Router',ratio='16:9';
async function render(resume){
  if(!nativeHost) return;
  if(el('generate').disabled) return;
  const receipt=resume?el('receipt').value.trim():'';
  if(resume && !receipt){el('info').textContent='Enter a job ID first.';return;}
  const opts={reference:resume?'':el('reference').value.trim(),upscale:!resume&&el('upscale').checked===true,kind,service,key:el('key').value.trim(),prompt:el('prompt').value,
    ratio,approved:el('paid').checked===true,receipt};
  el('paid').checked=false;
  el('key').value='';
  el('info').textContent='Waiting for the provider…';
  const controls=['reference','upscale','generate','resume','video','image','router','dojo','sample','receipt'];
  controls.forEach(id=>el(id).disabled=true);
  const transport=(url,options)=>fetch(url,options);
  try{
    const target=await destination();
    if(!target){el('info').textContent='Canceled before submission.';return;}
    const result=await generateMedia(opts,{fetch:transport,uuid:jobToken,remember:id=>el('receipt').value=id,
      wait:ms=>new Promise(r=>setTimeout(r,ms))});
    if(!/^https:\/\/(pixelrouter\.ai|(?:temp\.|cdn\.)?pixeldojo\.ai)\//.test(result.url))
      throw Error('Host outside the permitted media domains. Retrieve this job from the provider dashboard.');
    await importAsset(target,await getMedia(result.url,transport,kind));
    el('info').textContent=result.sandbox?'Imported sandbox sample.':'Media imported.';
  } catch(e){
    el('info').textContent=(e.message||'Unable to open the image.')+' Check provider activity before resubmitting.';
  } finally {controls.forEach(id=>el(id).disabled=false);}
}
function choices(map,change) {
  Object.keys(map).forEach(id=>el(id).addEventListener('click',()=>{
    Object.keys(map).forEach(other=>el(other).className=id===other?'selected':'');
    change(map[id]);
  }));
}
choices({router:'Pixel Router',dojo:'PixelDojo'},value=>{
  if(service===value)return;
  service=value;
  el('key').value='';el('paid').checked=false;el('receipt').value='';
  el('reference').value='';el('upscale').checked=false;
  el('billing').textContent=value==='PixelDojo'?'PixelDojo bills credits for P-Image or five seconds of 720p P-Video. No Router cap.':'Pixel Router receives your prompt. Live limits are USD 2 per clip and USD 0.25 per still.';
});
choices({video:'video',image:'image'},value=>{kind=value;el('receipt').value='';el('paid').checked=false;});
choices({wide:'16:9',square:'1:1',tall:'9:16'},value=>{ratio=value;});
el('generate').addEventListener('click',()=>render(false));
el('resume').addEventListener('click',()=>render(true));
el('sample').addEventListener('click',async()=>{
  el('example').style.display='block';
  el('preview').src='frame.png';
  el('preview').style.display='block';
  el('info').textContent='Offline example • No API request or charge.';
  if(!nativeHost)return;
  try {
    const target=await destination();
    if(!target)return;
    const root=await pixelStorage.localFileSystem.getPluginFolder();
    const image=await root.getEntry('example.mp4');
    const bytes=await image.read({format:pixelStorage.formats.binary});
    await importAsset(target,{bytes,ext:'mp4'});
    el('info').textContent='Sample imported. No API request or charge.';
  } catch(_){el('info').textContent='Preview only. Check your open project and media folder.';}
});
if (!nativeHost) {
  ['key','generate','resume'].forEach(id=>el(id).disabled=true);
  el('info').textContent='Offline panel preview • Generation requires Premiere.';
}
