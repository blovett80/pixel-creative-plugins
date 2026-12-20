import http from 'node:http';
import {randomBytes,randomUUID} from 'node:crypto';
import {generateMedia,getMedia} from './media.mjs';
import {pathToFileURL} from 'node:url';
const origins=/^(null|https:\/\/(?:www\.figma\.com|[a-z0-9-]+\.canva-apps\.com|www\.canva\.com)|http:\/\/localhost:8080)$/;
export function makeHelper(token,env,transport=fetch){
  let busy=false;
  return http.createServer(async(req,res)=>{
    const origin=req.headers.origin;
    if(req.headers.host!=='127.0.0.1:4819'||!origin||!origins.test(origin)||req.url!=='/image'){
      res.writeHead(403).end();return;
    }
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Pixel-Session');
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Private-Network','true');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Type','application/json');
    if(req.method==='OPTIONS'){res.writeHead(204).end();return;}
    const fail=(status,message)=>res.writeHead(status).end(JSON.stringify({error:message}));
    if(req.method!=='POST'||req.headers['x-pixel-session']!==token)return fail(403,'Check your local session code.');
    if(busy)return fail(409,'A job is already running.');
    if(!(Number(req.headers['content-length'])<=24576))return fail(400,'Prompt is too long.');
    busy=true;
    let id;
    try {
      let input='';req.setEncoding('utf8');
      for await (const part of req)input+=part;
      const {service,prompt,ratio,receipt,approved,kind='image',reference,upscale}=JSON.parse(input);
      const key=service==='Pixel Router'?env.PIXELROUTER_API_KEY:env.PIXELDOJO_API_KEY;
      if(!key)return fail(400,'Set the selected provider key and restart the helper.');
      if(!receipt&&!key.startsWith('pr_test_')&&env.PIXEL_ALLOW_LIVE!=='yes')return fail(403,'Live generation is disabled in the helper.');
      const io={fetch:transport,uuid:randomUUID,remember:value=>{id=value;console.log('Resume ID:',id);},wait:ms=>new Promise(r=>setTimeout(r,ms))};
      const result=await generateMedia({service,prompt,ratio,receipt,approved,key,kind,reference,upscale},io);
      id=result.id;
      if(!/^https:\/\/(pixelrouter\.ai|(?:temp\.|cdn\.)?pixeldojo\.ai)\//.test(result.url))throw Error('Unsupported media host.');
      const file=await getMedia(result.url,transport,kind);
      res.end(JSON.stringify({id,sandbox:result.sandbox,url:kind==='video'?result.url:undefined,mime:kind==='video'?'video/mp4':file.ext==='jpg'?'image/jpeg':'image/'+file.ext,base64:Buffer.from(file.bytes).toString('base64')}));
    } catch(e){
      fail(400,'Check provider activity and settings before retrying.'+(id?' Resume ID: '+id:''));
    } finally {busy=false;}
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const token=randomBytes(24).toString('hex');
 const timed=(url,opts)=>fetch(url,{...opts,signal:AbortSignal.timeout(60000)});
 makeHelper(token,process.env,timed).listen(4819,'127.0.0.1',()=>console.log('Pixel Media session code (keep private):',token,'\nStop with Ctrl+C.'));
}
