import {palette,resultUrl} from './results';
declare const samples:string[];
const el=(id:string)=>document.getElementById(id)!;
const status=el('status'),colors=el('colors'),insert=el('insert');
const picker=el('file') as HTMLInputElement,link=el('result') as HTMLTextAreaElement;
const strip=document.querySelector('canvas')!;
let current:Blob|undefined;
let preview='';
type Editor={addImage:(file:Blob)=>Promise<void>;addVideo:(file:Blob)=>Promise<void>};
export async function start(editor:Editor){
 status.textContent='Choose a sample or a file up to 64 MB.';
 async function action(task:()=>Promise<void>){
  const controls=Array.from(document.querySelectorAll<HTMLInputElement|HTMLButtonElement|HTMLTextAreaElement>('button,input,textarea'));
  controls.forEach(c=>c.disabled=true);
  try{await task()}catch{status.textContent='Could not process this media. Try a smaller local PNG, JPEG or MP4.'}
  finally{controls.forEach(c=>c.disabled=false)}
 }
 async function show(source:File|string){
  current=undefined;insert.hidden=true;colors.hidden=true;el('preview').replaceChildren();
  if(preview)URL.revokeObjectURL(preview);
  status.textContent='Loading…';
  let blob:Blob;
  if(typeof source==='string'){
   const url=samples.includes(source)?source:resultUrl(source);
   const r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
   if(!r.ok||Number(r.headers.get('Content-Length'))>64000000)throw Error();
   blob=await r.blob();
  }else blob=source;
  if(!blob.size||blob.size>64000000)throw Error();
  preview=URL.createObjectURL(blob);
  if(blob.type==='video/mp4'){
   const video=document.createElement('video');video.controls=true;video.muted=true;video.src=preview;
   el('preview').append(video);
  }else{
   if(!['image/png','image/jpeg','image/webp'].includes(blob.type))throw Error();
   const img=new Image();img.alt='Selected image';img.src=preview;await img.decode();
   const thumb=document.createElement('canvas').getContext('2d')!;
   thumb.drawImage(img,0,0,96,96);
   const paletteColors=palette(thumb.getImageData(0,0,96,96).data);
   if(paletteColors.length){
    const ctx=strip.getContext('2d')!,w=strip.width/paletteColors.length;
    paletteColors.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*w,0,w+1,strip.height)});
    el('hex').textContent=paletteColors.join(' · ');colors.hidden=false;
   }
   el('preview').append(img);
  }
  current=blob;insert.hidden=false;link.value='';status.textContent='Ready to add.';
 }
 for(const [i,src] of samples.entries()){
  const button=document.createElement('button'),img=new Image();img.src=src;img.alt='Use landscape sample '+(i+1);
  button.append(img);button.onclick=()=>action(()=>show(src));el('choices').append(button);
 }
 el('load').onclick=()=>action(()=>show(link.value));
 picker.onchange=()=>{const file=picker.files?.[0];if(file)void action(()=>show(file));picker.value=''};
 insert.onclick=()=>action(async()=>{
  if(!current)return;
  status.textContent='Inserting…';
  if(current.type==='video/mp4')await editor.addVideo(current);else await editor.addImage(current);
  status.textContent='Added to your design.';
 });
 el('swatches').onclick=()=>action(async()=>{
  const blob=await new Promise<Blob>((resolve,reject)=>strip.toBlob(b=>b?resolve(b):reject()));
  await editor.addImage(blob);status.textContent='Palette added.';
 });
}
