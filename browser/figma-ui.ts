import {mount} from './panel';
mount(async data=>{
 const bytes=Uint8Array.from(atob(data.base64),c=>c.charCodeAt(0));
 await new Promise<void>((resolve,reject)=>{
   window.onmessage=e=>{
     if(e.source!==parent||!e.data.pluginMessage)return;
     window.onmessage=null;
     if(e.data.pluginMessage.inserted)resolve();else reject();
   };
   parent.postMessage({pluginMessage:{bytes,video:data.mime==="video/mp4"}},'*');
 });
});
