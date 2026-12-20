import {generateMedia,getMedia} from './media.mjs';
import {randomUUID} from 'node:crypto';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';

export async function save(bytes,ext,folder=join(homedir(),'PixelStudio')){
  const kind=ext==='mp4'?'video':'image';
  if(!['mp4','jpg','png','webp'].includes(ext))throw Error('Unsupported file type');
  await mkdir(folder,{recursive:true,mode:0o700});
  const name='pixel-'+randomUUID()+'.'+ext;
  const file=join(folder,name);
  const tmp=file+'.tmp';
  await writeFile(file,new Uint8Array(bytes),{flag:'wx',mode:0o600});
  await writeFile(tmp,name,{flag:'wx',mode:0o600});
  await rename(tmp,join(folder,'latest-'+kind+'.txt'));
  return file;
}

async function run(){
  const input=createInterface({input:process.stdin,output:process.stdout});
  const ask=async text=>(await input.question(text+' ')).trim();
  try{
    const mode=await ask('Choose sample, image, edit, upscale, video, animate or resume.');
    if(mode==='sample'){
      console.log(await save(await readFile(new URL('sample.jpg',import.meta.url)),'jpg'));
      return;
    }
    if(!['image','edit','upscale','video','animate','resume'].includes(mode))throw Error('Unknown operation.');
    const provider=await ask('Which service? Enter router or dojo.');
    if(!['router','dojo'].includes(provider))throw Error('Unknown provider.');
    const router=provider==='router',service=router?'Pixel Router':'PixelDojo';
    const key=router?process.env.PIXELROUTER_API_KEY:process.env.PIXELDOJO_API_KEY;
    if(!key)throw Error('Set the selected API key in your environment first.');
    const kind=mode==='resume'?await ask('Original result type (image or video)?'):['video','animate'].includes(mode)?'video':'image';
    const receipt=mode==='resume'?await ask('Enter the original job ID.'):'';
    if(mode==='resume'&&!receipt)throw Error('Missing job ID.');
    const upscale=mode==='upscale';
    const needsRef=['edit','upscale','animate'].includes(mode);
    const reference=needsRef?await ask('Public HTTPS image URL to share with '+service+'?'):'';
    if(needsRef&&!reference)throw Error('Missing reference.');
    const prompt=receipt||upscale?'':await ask('Prompt?');
    const ratio=receipt||upscale?'16:9':(await ask('Frame (16:9, 1:1, 9:16)?'))||'16:9';
    let approved=false;
    if(!receipt&&!key.startsWith('pr_test_')){
      const cost=router?(kind==='video'?'USD 2 maximum':'USD 0.25 maximum'):'PixelDojo credits at the current model rate';
      approved=(await ask('One paid request using '+cost+'. Type PAY to proceed.'))==='PAY';
      if(!approved)return;
    }
    const transport=(url,opts)=>fetch(url,{...opts,signal:AbortSignal.timeout(90000)});
    const media=await generateMedia({service,kind,reference,upscale,prompt,ratio,receipt,key,approved},{
      fetch:transport,uuid:randomUUID,remember:id=>console.log('Save this job ID for recovery:',id),wait:ms=>new Promise(r=>setTimeout(r,ms))
    });
    if(!/^https:\/\/(pixelrouter\.ai|(?:temp\.|cdn\.)?pixeldojo\.ai)\//.test(media.url))throw Error('Use your dashboard to retrieve this result.');
    const {bytes,ext}=await getMedia(media.url,transport,kind);
    console.log(await save(bytes,ext));
  }finally{input.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run().catch(e=>{
  console.error(e.message,'Check your provider activity before retrying.');process.exitCode=1;
});
