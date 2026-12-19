const pixelPS=require('photoshop');
const pixelStorage=require('uxp').storage;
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
async function render(resume){
  if(el('generate').disabled) return;
  const receipt=resume?el('receipt').value.trim():'';
  if(resume && !receipt){el('info').textContent='Enter a job ID first.';return;}
  const opts={service:el('service').value,key:el('key').value.trim(),prompt:el('prompt').value,
    ratio:el('ratio').value,approved:el('paid').checked===true,receipt};
  el('paid').checked=false;
  el('key').value='';
  el('info').textContent='Waiting for the provider…';
  const controls=['generate','resume','service','receipt'];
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
el('service').addEventListener('change',()=>{
  el('key').value='';el('paid').checked=false;el('receipt').value='';
});
el('generate').addEventListener('click',()=>render(false));
el('resume').addEventListener('click',()=>render(true));
