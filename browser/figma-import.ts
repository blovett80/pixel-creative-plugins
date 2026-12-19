import {resultUrl,palette} from './results';
declare const samples:string[];
document.body.innerHTML=`<style>
body{margin:18px;font:13px/1.5 Inter,system-ui;color:#282332}
button,input,textarea{font:inherit;width:100%;margin:5px 0;box-sizing:border-box}
button{background:#563ecc;color:white;border:0;padding:9px;border-radius:7px;cursor:pointer}
button:disabled{opacity:.5}textarea{padding:8px;border:1px solid #999;border-radius:5px}
#samples,#colors{display:flex;gap:6px}#samples button{padding:0;overflow:hidden}img{display:block;width:100%;object-fit:cover}
canvas{max-width:100%;max-height:154px;margin:auto;display:block}
#colors{font:10px monospace;margin:8px 0}#colors div{flex:1;padding-top:7px}
</style>
<strong>PixelDojo + PixelRouter</strong>
<div id="samples"></div>
<label>Choose a result (PNG, JPEG or WebP, 16 MB max)<input id="file" type="file" accept="image/png,image/jpeg,image/webp"></label>
<label>Or paste an image link or completed job JSON. Never paste an API key.<textarea id="source" rows="2" spellcheck="false"></textarea></label>
<button id="load">Load result</button>
<section hidden><canvas></canvas><div id="colors"></div>
<button id="place">Insert image</button><button id="swatches">Insert editable palette</button></section>
<div role="status"></div>`;
const get=(name:string)=>document.querySelector<HTMLElement>(name)!;
const status=get('[role=status]'),preview=document.querySelector('canvas')!,section=get('section'),field=document.querySelector('textarea')!;
let colors:string[]=[],revision=0;
async function load(source:string|File,sample=false){
 const ticket=++revision;
 section.hidden=true;status.textContent='Loading…';
 let local='';
 try{
  if(!sample){
   if(typeof source==='string'){
    const res=await fetch(resultUrl(source),{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
    if(!res.ok||Number(res.headers.get('Content-Length'))>16000000)throw Error();
    source=new File([await res.blob()],'result',{type:res.headers.get('Content-Type')?.split(';')[0]});
   }
   if(source.size>16000000||!['image/png','image/jpeg','image/webp'].includes(source.type))throw Error();
   source=local=URL.createObjectURL(source);
  }
  const img=new Image();img.src=String(source);await img.decode();if(ticket!==revision)return;
  const scale=Math.min(1,2048/Math.max(img.width,img.height));
  preview.width=Math.max(1,Math.round(img.width*scale));preview.height=Math.max(1,Math.round(img.height*scale));
  preview.getContext('2d')!.drawImage(img,0,0,preview.width,preview.height);
  const thumb=document.createElement('canvas').getContext('2d')!;
  thumb.drawImage(img,0,0,96,96);colors=palette(thumb.getImageData(0,0,96,96).data);
  if(!colors.length)throw Error();
  get('#colors').replaceChildren(...colors.map(color=>{const el=document.createElement('div');el.style.borderTop='26px solid '+color;el.textContent=color;return el}));
  section.hidden=false;status.textContent='';field.value='';
 }catch{if(ticket===revision)status.textContent='Could not load. Download your result and choose a smaller PNG or JPEG.'}
 finally{if(local)URL.revokeObjectURL(local)}
}
samples.forEach((src,i)=>{
 const b=document.createElement('button'),img=new Image();img.src=src;img.alt='PixelRouter sample '+(i+1);
 b.onclick=()=>load(src,true);b.append(img);get('#samples').append(b);
});
get('#load').onclick=()=>load(field.value);
const picker=document.querySelector('input')!;
picker.onchange=()=>{const f=picker.files?.[0];if(f)void load(f);picker.value=''};
get('#place').onclick=()=>preview.toBlob(async blob=>{
 if(blob)parent.postMessage({pluginMessage:{bytes:new Uint8Array(await blob.arrayBuffer())}},'*');
 else status.textContent='Image export failed.';
});
get('#swatches').onclick=()=>parent.postMessage({pluginMessage:{colors}},'*');
window.onmessage=e=>{if(e.source===parent&&e.data.pluginMessage)status.textContent=e.data.pluginMessage.inserted?'Added to your page.':'Could not insert.'};
