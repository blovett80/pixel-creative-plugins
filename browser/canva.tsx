import {prepareDesignEditor} from '@canva/intents/design';
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AppI18nProvider} from '@canva/app-i18n-kit';
import {FormattedMessage as Message,useIntl} from 'react-intl';
import {AppUiProvider,Button,Text,Rows} from '@canva/app-ui-kit';
import {upload} from '@canva/asset';
import {addElementAtPoint} from '@canva/design';
import {palette,resultUrl} from './results';
declare const samples:string[];
function surface(w:number,h:number){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 return el.getContext('2d')!;
}
async function prepare(file:Blob){
 if(file.size>16000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
 const img=new Image();
 img.src=await new Promise<string>((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result));reader.onerror=fail;reader.readAsDataURL(file)});
 await img.decode();
 const scale=Math.min(1,2048/Math.max(img.width,img.height));
 const full=surface(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)));
 full.drawImage(img,0,0,full.canvas.width,full.canvas.height);
 const small=surface(96,96);small.drawImage(img,0,0,96,96);
 const colors=palette(small.getImageData(0,0,96,96).data);
 const url=full.canvas.toDataURL('image/png');
 if(url.length>10485760||!colors.length)throw Error();
 return {url,colors};
}
function App(){
 const intl=useIntl();
 const [input,setInput]=useState(''),[image,setImage]=useState<Awaited<ReturnType<typeof prepare>>>(),[status,set]=useState(''),busy=status==='busy';
 async function load(source:Blob|string){
  set('busy');setImage(undefined);
  try{
   if(typeof source==='string'&&samples.includes(source))source=new Blob([Uint8Array.from(atob(source.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'});
   if(typeof source==='string'){
    const res=await fetch(source,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
    if(!res.ok||Number(res.headers.get('Content-Length'))>16000000)throw Error();
    source=await res.blob();
   }
   setImage(await prepare(source));setInput('');set('');
  }catch{set('loadError')}
 }
 async function insert(strip:boolean){
  if(!image)return;
  set('busy');
  try{
   let url=image.url;
   if(strip){
    const ctx=surface(1200,200);
    const w=1200/image.colors.length;
    image.colors.forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(i*w,0,w,200)});
    url=ctx.canvas.toDataURL();
   }
   const asset=await upload({type:'image',name:strip?'Pixel Palette':'Pixel Media',url,thumbnailUrl:url,mimeType:'image/png',aiDisclosure:strip?'none':'app_generated'});
   await asset.whenUploaded();
   await addElementAtPoint({type:'image',ref:asset.ref,altText:undefined});
   set('done');
  }catch{set('insertError')}
 }
 return <div style={{padding:'12px',overflowY:'auto',maxHeight:'95vh'}}><Rows spacing="2u">
 <Text><Message id="intro" defaultMessage="Create a color palette from a PixelDojo or PixelRouter image. Try a sample or load your own result." description="Introduction to palette creation"/></Text>
 <div style={{display:'flex',gap:8}}>{samples.map(src=><button style={{padding:0,border:0,width:'50%',cursor:'pointer'}} key={src.slice(-45)} disabled={busy} onClick={()=>load(src)}><img style={{width:'100%',height:82,objectFit:'cover',display:'block'}} src={src} alt="PixelRouter"/></button>)}</div>
 <label><Text><Message id="file" defaultMessage="Choose a PNG, JPEG or WebP up to 16 MB" description="Local image file picker"/></Text>
 <input type="file" disabled={busy} style={{maxWidth:'100%'}} accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/></label>
 <label><Text><Message id="link" defaultMessage="Or paste a provider image link or completed job JSON. Never paste API keys." description="Provider result input"/></Text>
 <textarea style={{width:'100%',boxSizing:'border-box',padding:8,borderRadius:6,color:'inherit',background:'transparent'}} disabled={busy} spellCheck={false} value={input} onChange={e=>setInput(e.target.value)}/></label>
 <Button variant="secondary" disabled={busy||!input.trim()} onClick={()=>{try{void load(resultUrl(input))}catch{set('loadError');setImage(undefined)}}}>{intl.formatMessage({id:"load",defaultMessage:"Load result",description:"Fetch image from provider"})}</Button>
 {image&&<><img src={image.url} alt="Pixel Media" style={{width:'100%',maxHeight:210,objectFit:'contain'}}/>
 <div style={{display:'flex',flexWrap:'wrap'}}>{image.colors.map(c=><div key={c} style={{flex:1,minWidth:52,textAlign:'center',fontSize:11}}><div style={{background:c,height:36}}/>{c}</div>)}</div>
 <Button variant="primary" disabled={busy} onClick={()=>insert(true)}>{intl.formatMessage({id:"palette",defaultMessage:"Add palette to design",description:"Insert a strip of colors"})}</Button>
 <Button variant="secondary" disabled={busy} onClick={()=>insert(false)}>{intl.formatMessage({id:"photo",defaultMessage:"Add image to design",description:"Insert the source image"})}</Button></>}
 <div role="status"><Text>
 {status==='busy'&&<Message id="wait" defaultMessage="Processing…" description="Busy indicator"/>}
 {status==='loadError'&&<Message id="failed" defaultMessage="Couldn’t load this image. Download it from your provider and choose a smaller PNG or JPEG." description="Image file or link error"/>}
 {status==='insertError'&&<Message id="retry" defaultMessage="Couldn’t insert. Try a fixed-size design and check your connection." description="Upload or insertion failed"/>}
 {status==='done'&&<Message id="done" defaultMessage="Added to your design." description="Insertion succeeded"/>}
 </Text></div>
 </Rows></div>;
}
prepareDesignEditor({render:async()=>{
 createRoot(document.body.appendChild(document.createElement('div'))).render(<AppI18nProvider><AppUiProvider><App/></AppUiProvider></AppI18nProvider>);
}});
