export function resultUrl(raw:string){
 let value=raw.trim();
 if(value.startsWith('{')){
  const job=JSON.parse(value);
  if(job.status!=='completed'||(job.type&&job.type!=='image'))throw Error();
  value=typeof job.output==='string'?job.output:job.output?.images?.[0];
 }
 if(typeof value!=='string')throw Error();
 if(/^\/media\//.test(value))value='https://pixelrouter.ai'+value;
 const u=new URL(value);
 if(u.protocol!=='https:'||!['https://pixelrouter.ai','https://pixeldojo.ai','https://temp.pixeldojo.ai','https://cdn.pixeldojo.ai'].includes(u.origin)||u.username||u.password||u.hash||u.pathname==='/'||/^(?:\/api|\/v1|\/dashboard)(?:\/|$)/i.test(u.pathname))throw Error();
 return u.href;
}
export function palette(data:Uint8ClampedArray){
 const colors=new Map<number,number[]>();
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<128)continue;
  const [r,g,b]=data.subarray(i,i+3), key=(r>>5)*64+(g>>5)*8+(b>>5);
  const c=colors.get(key)||[0,0,0,0];
  c[0]+=r;c[1]+=g;c[2]+=b;c[3]++;colors.set(key,c);
 }
 const bins=Array.from(colors.values()).sort((a,b)=>b[3]-a[3]);
 const picks:number[][]=[];
 for(const c of bins){
  const rgb=c.slice(0,3).map(v=>Math.round(v/c[3]));
  if(picks.every(p=>Math.hypot(...rgb.map((v,i)=>v-p[i]))>48))picks.push(rgb);
  if(picks.length===5)break;
 }
 return picks.map(p=>'#'+p.map(v=>v.toString(16).padStart(2,'0')).join(''));
}
