const nativeHost=typeof require==='function';
const pixelPS=nativeHost && require('photoshop');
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
async function openStill(file){
  const folder=await pixelStorage.localFileSystem.getTemporaryFolder();
  const entry=await folder.createFile('Pixel-'+jobToken()+'.'+file.ext);
  try {
    await entry.write(file.bytes,{format:pixelStorage.formats.binary});
    await pixelPS.core.executeAsModal(async()=>{await pixelPS.app.open(entry);},{commandName:'Open Pixel Media image'});
  } finally {
    try {await entry.delete();} catch (_) { /* UXP purges temporary storage */ }
  }
}
let service='Pixel Router',ratio='16:9';
async function render(resume){
  if(!nativeHost) return;
  if(el('generate').disabled) return;
  const receipt=resume?el('receipt').value.trim():'';
  if(resume && !receipt){el('info').textContent='Enter a job ID first.';return;}
  const opts={reference:resume?'':el('reference').value.trim(),upscale:!resume&&el('upscale').checked===true,service,key:el('key').value.trim(),prompt:el('prompt').value,
    ratio,approved:el('paid').checked===true,receipt};
  el('paid').checked=false;
  el('key').value='';
  el('info').textContent='Waiting for the provider…';
  const controls=['reference','upscale','generate','resume','router','dojo','sample','receipt'];
  controls.forEach(id=>el(id).disabled=true);
  const transport=(url,options)=>fetch(url,options);
  try{
    const result=await generateImage(opts,{fetch:transport,uuid:jobToken,remember:id=>el('receipt').value=id,
      wait:ms=>new Promise(r=>setTimeout(r,ms))});
    if(!/^https:\/\/(pixelrouter\.ai|(?:temp\.|cdn\.)?pixeldojo\.ai)\//.test(result.url))
      throw Error('Host outside the permitted media domains. Retrieve this job from the provider dashboard.');
    await openStill(await getImage(result.url,transport));
    el('info').textContent=result.sandbox?'Opened sandbox sample.':'Image opened.';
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
  el('billing').textContent=value==='PixelDojo'?'PixelDojo receives your prompt and bills P-Image credits. The Router price cap does not apply.':'Pixel Router receives your prompt. Live images cost up to USD 0.25 each. Test keys return samples.';
});
choices({wide:'16:9',square:'1:1',tall:'9:16'},value=>{ratio=value;});
el('generate').addEventListener('click',()=>render(false));
el('resume').addEventListener('click',()=>render(true));
el('sample').addEventListener('click',async()=>{
  el('example').style.display='block';
  el('preview').src='example.png';
  el('preview').style.display='block';
  el('info').textContent='Offline example • No API request or charge.';
  if(!nativeHost)return;
  try {
    const root=await pixelStorage.localFileSystem.getPluginFolder();
    const image=await root.getEntry('example.png');
    const bytes=await image.read({format:pixelStorage.formats.binary});
    await openStill({bytes,ext:'png'});
  } catch(_){el('info').textContent='Example preview only. Unable to open the file.';}
});
if (!nativeHost) {
  ['key','generate','resume'].forEach(id=>el(id).disabled=true);
  el('info').textContent='Offline panel preview • Generation requires Photoshop.';
}
