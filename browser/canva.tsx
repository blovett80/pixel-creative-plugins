import {prepareDesignEditor} from '@canva/intents/design';
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AppI18nProvider} from '@canva/app-i18n-kit';
import {FormattedMessage as Message,useIntl} from 'react-intl';
import {AppUiProvider,Button,Text,Rows,FormField,FileInput,MultilineInput,Alert} from '@canva/app-ui-kit';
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
 // Canva can supply part or all of the gutter, depending on the host.
 const wrapper=React.useRef<HTMLDivElement>(null);
 React.useLayoutEffect(()=>{
  const el=wrapper.current,root=document.getElementById('root');
  if(!el||!root)return;
  const update=()=>{
   const style=getComputedStyle(root);
   el.style.paddingLeft=Math.max(0,16-parseFloat(style.paddingLeft))+'px';
   el.style.paddingRight=Math.max(0,16-parseFloat(style.paddingRight))+'px';
  };
  update();
  const observer=new ResizeObserver(update);
  observer.observe(root);
  return ()=>observer.disconnect();
 },[]);
 const intl=useIntl();
 const [input,setInput]=useState(''),[image,setImage]=useState<Awaited<ReturnType<typeof prepare>>>(),[status,set]=useState(''),busy=status==='busy';
 const [previewAlt,setPreviewAlt]=useState('');
 const mountain=intl.formatMessage({id:"meadow",defaultMessage:"Mountain meadow with wildflowers at sunrise",description:"Sample landscape description"});
 const lake=intl.formatMessage({id:"lake",defaultMessage:"Sunlit dunes reflected in a lake",description:"Sample landscape description"});
 const descriptions=[mountain,lake];
 const actions=[
  intl.formatMessage({id:"useMountain",defaultMessage:"Use sample: mountain meadow",description:"Select the first sample"}),
  intl.formatMessage({id:"useLake",defaultMessage:"Use sample: desert lake",description:"Select the second sample"})
 ];
 const invalid=intl.formatMessage({id:"invalidLink",defaultMessage:"Enter a Pixel Dojo or Pixel Router image link or a completed image job.",description:"Incorrect result link or job"});
 const failed=intl.formatMessage({id:"failed",defaultMessage:"Couldn’t load this image. Download it from your provider and choose a smaller PNG or JPEG.",description:"Image file or link error"});
 async function load(source:Blob|string,description?:string){
  if(busy)return;
  const remote=typeof source==='string'&&!samples.includes(source);
  setPreviewAlt(description||intl.formatMessage({id:"preview",defaultMessage:"Selected image used to create the color palette",description:"Preview of a user-provided image"}));
  set('busy');setImage(undefined);
  try{
   if(typeof source==='string'&&samples.includes(source))source=new Blob([Uint8Array.from(atob(source.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/jpeg'});
   if(typeof source==='string'){
    const res=await fetch(source,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
    if(!res.ok||Number(res.headers.get('Content-Length'))>16000000)throw Error();
    source=await res.blob();
   }
   setImage(await prepare(source));setInput('');set('');
  }catch{set(remote?'linkError':'loadError')}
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
 const linkError=status==='invalid'?invalid:status==='linkError'?failed:undefined;
 return <div ref={wrapper} style={{paddingBottom:16}}><Rows spacing="3u">
 <Rows spacing="1u">
 <Text><Message id="intro" defaultMessage="Create a color palette from a Pixel Dojo or Pixel Router image. Try a sample or load your own result." description="Introduction to palette creation"/></Text>
 <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
 {samples.map((src,i)=><button type="button" style={{padding:0,border:0,borderRadius:8,overflow:'hidden',cursor:busy?'default':'pointer'}} key={i} disabled={busy} onClick={()=>load(src,descriptions[i])}>
 <img style={{width:'100%',height:82,objectFit:'cover',display:'block'}} src={src} draggable={false} alt={actions[i]}/></button>)}
 </div>
 </Rows>
 <FormField label={intl.formatMessage({id:"file",defaultMessage:"Choose a PNG, JPEG or WEBP up to 16 MB",description:"Local image file picker"})}
 error={status==='loadError'?failed:undefined}
 control={({id})=><FileInput id={id} disabled={busy} stretchButton accept={['image/jpeg','image/png','image/webp']} multiple={false}
 onDropAcceptedFiles={files=>{if(files[0])void load(files[0])}}
 onDropRejectedFiles={()=>{setImage(undefined);set('loadError')}}/>}/>
 <Rows spacing="1u">
 <FormField label={intl.formatMessage({id:"link",defaultMessage:"Or paste an image link or completed job JSON",description:"Provider result input"})}
 description={intl.formatMessage({id:"noKeys",defaultMessage:"Never paste API keys.",description:"Protect secret credentials"})}
 error={linkError}
 control={({id,error})=><MultilineInput id={id} error={error} disabled={busy} minRows={2} value={input} onChange={v=>{setInput(v);set('')}}/>}/>
 <Button variant="secondary" disabled={busy||!input.trim()} onClick={()=>{try{void load(resultUrl(input))}catch{set('invalid');setImage(undefined)}}}>{intl.formatMessage({id:"load",defaultMessage:"Load result",description:"Fetch image from provider"})}</Button>
 </Rows>
 {image&&<img src={image.url} alt={previewAlt} style={{display:'block',width:'100%',maxHeight:210,objectFit:'contain'}}/>}
 {image&&<ul role="list" style={{display:'flex',flexWrap:'wrap',gap:8,listStyle:'none',margin:0,padding:0}}>{image.colors.map(c=><li key={c} style={{flex:1,minWidth:54,textAlign:'center'}}><div style={{background:c,height:36}}/><Text size="small">{c}</Text></li>)}</ul>}
 {image&&<Rows spacing="1u">
 <Button variant="primary" disabled={busy} onClick={()=>insert(true)}>{intl.formatMessage({id:"palette",defaultMessage:"Add palette to design",description:"Insert a strip of colors"})}</Button>
 <Button variant="secondary" disabled={busy} onClick={()=>insert(false)}>{intl.formatMessage({id:"photo",defaultMessage:"Add image to design",description:"Insert the source image"})}</Button>
 </Rows>}
 {status==='busy'&&<div role="status"><Text><Message id="wait" defaultMessage="Processing…" description="Busy indicator"/></Text></div>}
 {status==='insertError'&&<Alert tone="critical">{intl.formatMessage({id:"retry",defaultMessage:"Couldn’t insert. Try a fixed-size design and check your connection.",description:"Upload or insertion failed"})}</Alert>}
 {status==='done'&&<Alert tone="positive">{intl.formatMessage({id:"done",defaultMessage:"Added to your design.",description:"Insertion succeeded"})}</Alert>}
 </Rows></div>;
}
prepareDesignEditor({render:async()=>{
 createRoot(document.getElementById('root') ?? document.body.appendChild(document.createElement('div'))).render(<AppI18nProvider><AppUiProvider><App/></AppUiProvider></AppI18nProvider>);
}});
