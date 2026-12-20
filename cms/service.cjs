// The packager includes the same provider client as the other editors above this file.
const {randomUUID} = require('node:crypto');
const WAIT = Symbol('pending');

async function handle(input) {
  let id = '';
  try {
    const {service, key, ratio, prompt, receipt, mode, approved} = input;
    if (!['PixelDojo','Pixel Router'].includes(service) || typeof key!=='string' ||
        !/^[!-~]{1,512}$/.test(key)) throw Error();
    if (mode==='resume') {
      if (typeof receipt!=='string' || !/^[A-Za-z0-9_-]{1,160}$/.test(receipt)) throw Error();
      id=receipt;
    } else if (mode!=='create'|| receipt || typeof prompt!=='string'||!prompt.trim()||prompt.length>1800) throw Error();
    const transport=(url,opts)=>fetch(url,{...opts,signal:AbortSignal.timeout(25000)});
    const job = await generateImage({service,key,ratio,prompt,receipt:id,approved:approved===true},{
      uuid:randomUUID, fetch:transport, remember:value=>{id=value;}, wait:async()=>{throw WAIT;}
    });
    const result=new URL(job.url);
    const paths=service==='PixelDojo'
      ? {'pixeldojo.ai':'/', 'temp.pixeldojo.ai':'/', 'cdn.pixeldojo.ai':'/'}
      : job.sandbox ? {'pixelrouter.ai':'/media/'}
      : {'pixelrouter.ai':'/', 'im.runware.ai':'/image/', 'api.pruna.ai':'/v1/predictions/delivery/',
         'cdn.wavespeed.ai':'/', 'd2h7xmz5gqybh9.cloudfront.net':'/output/'};
    if (!Object.hasOwn(paths,result.hostname) || !result.pathname.startsWith(paths[result.hostname]) ||
        result.pathname===paths[result.hostname] || /[\s\\#]/.test(job.url)) throw Error();
    const {bytes,ext}=await getImage(job.url,async(url,opts)=>{
      const res=await transport(url,opts);
      if(res.status!==200 || !res.body) throw Error();
      const chunks=[];
      let size=0;
      for await(const chunk of res.body) {
        size+=chunk.length;
        if(size>12*1024*1024) throw Error();
        chunks.push(chunk);
      }
      return {status:200,arrayBuffer:async()=>Uint8Array.from(Buffer.concat(chunks)).buffer};
    });
    return {id,ext,base64:Buffer.from(bytes).toString('base64')};
  } catch(err) {
    if(err===WAIT && id) return {id,pending:true};
    return {id,error:'Check the provider, key, job status and image size. Review provider activity before retrying.'};
  }
}
module.exports = handle;
