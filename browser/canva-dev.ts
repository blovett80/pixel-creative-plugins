import {upload} from '@canva/asset';
import {addElementAtPoint} from '@canva/design';
import {mount} from './panel';
mount(async data=>{
 if(data.mime==='video/mp4'){
  if(!data.url)throw Error('Missing video URL');
  const video=document.createElement('video');
  video.muted=true;video.preload='auto';
  const bytes=Uint8Array.from(atob(data.base64),c=>c.charCodeAt(0));
  const src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  try{
   await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=()=>reject();video.src=src;});
   const thumbnail=document.createElement('canvas');thumbnail.width=320;thumbnail.height=Math.max(1,Math.round(320*video.videoHeight/video.videoWidth));
   thumbnail.getContext('2d')!.drawImage(video,0,0,320,thumbnail.height);
   const asset=await upload({type:'video',name:'Pixel Media',url:data.url,mimeType:'video/mp4',thumbnailImageUrl:thumbnail.toDataURL('image/jpeg'),aiDisclosure:'app_generated'});
   await asset.whenUploaded();
   await addElementAtPoint({type:'video',ref:asset.ref,altText:undefined});
  }finally{URL.revokeObjectURL(src)}
  return;
 }
 const url='data:'+data.mime+';base64,'+data.base64;
 const asset=await upload({type:'image',name:'Pixel Media',url,thumbnailUrl:url,mimeType:data.mime,aiDisclosure:'app_generated'});
 await asset.whenUploaded();
 await addElementAtPoint({type:'image',ref:asset.ref,altText:undefined});
});
