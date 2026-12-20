const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const env={};vm.runInNewContext(fs.readFileSync('client.js','utf8'),env);
const reference='https://sample.example/ref.jpg';
for(const router of [true,false])for(const mode of ['edit','animate','upscale']){
 test((router?'Router ':'Dojo ')+mode,async()=>{
  const kind=mode==='animate'?'video':'image',upscale=mode==='upscale';
  const opts={service:router?'Pixel Router':'PixelDojo',key:router?'pr_live_'+'b'.repeat(64):'example',kind,upscale,reference,ratio:'1:1',prompt:upscale?'':'Sky'};
  const calls=[];
  const io={uuid:()=> 'id',remember:id=>assert.equal(id,'receipt'),fetch:async(url,o)=>{
   const body=JSON.parse(o.body);calls.push({url,body});
   const output='https://pixeldojo.ai/movie.mp4';
   return {status:200,json:async()=>url.endsWith('quotes')?{sandbox:false,type:kind,model:'pruna/p-image',cost_usd:.05}:
    {sandbox:false,id:'receipt',jobId:'receipt',type:kind,status:'completed',output:router?output:{images:[output],video:output}}};
  }};
  await assert.rejects(env.generateMedia(opts,io),/Confirm/);
  opts.approved=true;
  for(const url of ['http://example.org/x','https://user@host.example/x','https://example.org/a#frag'])await assert.rejects(env.generateMedia({...opts,reference:url},io),/HTTPS/);
  assert.equal(calls.length,0);
  await env.generateMedia(opts,io);
  assert.equal(calls.length,router?3:1);
  const {body,url}=calls.at(-1);
  if(router){
   assert.equal(body.reference_images[0],reference);assert.equal(body.max_cost,.05);
   if(upscale)assert.equal(body.resolution,'4mp');
  }else{
   assert.equal(body.images?.[0]||body.image,reference);
   assert.ok(url.endsWith('models/'+({edit:'p-image-edit',animate:'p-video',upscale:'p-image-upscale'})[mode]+'/run'));
   if(upscale)assert.equal(body.target,4);
  }
  if(upscale)assert.equal(body.prompt,undefined);
 });
}
test('After Effects imports the desktop marker into the active composition',async()=>{
 const {save}=await import('../desktop/create.mjs');
 const folder=fs.mkdtempSync(require('node:os').tmpdir()+'/pixel-');
 try{
 const target=await save(fs.readFileSync('desktop/sample.jpg'),'jpg',folder);
 const buttons={},layers=[];let depth=0;
 class Window{layout={layout(){}};show(){}add(_,x,label){return buttons[label]={}}}
 class CompItem{layers={add:file=>layers.push(file)}}
 const app={project:{activeItem:new CompItem(),importFile:o=>o.file},beginUndoGroup(){depth++},endUndoGroup(){depth--}};
 function File(name){const path=name.replace('~/PixelStudio',folder);return {name:path,exists:fs.existsSync(path),open:()=>true,readln:()=>fs.readFileSync(path,'utf8'),close(){}}}
 vm.runInNewContext(fs.readFileSync('desktop/PixelMedia.jsx','utf8'),{Window,Panel:class{},File,CompItem,app,ImportOptions:class{constructor(file){this.file=file}},alert:assert.fail});
 buttons['Import latest image'].onClick();assert.equal(layers[0].name,target);assert.equal(depth,0);
 }finally{fs.rmSync(folder,{recursive:true})}
});
test('Express packaged add-on inserts video, sample and palette',async()=>{
 const items=[],elements={};
 const node=()=>({children:[],append(c){this.children.push(c)},replaceChildren(){},getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(96*96*4).fill(255)}),fillRect(){}}),toBlob:f=>f(new Blob(['strip'],{type:'image/png'}))});
 const document={querySelectorAll:()=>[],querySelector:node,createElement:node,getElementById:id=>elements[id]??=node()};
 const code=fs.readFileSync('browser/dist/express/index.js','utf8').split('\n').slice(1).join('\n').split('export{start}')[0];
 const context={document,URL,fetch,AbortSignal,Image:class{async decode(){}}};
 vm.runInNewContext(code,context);
 await context.start({addImage:b=>items.push(b.type),addVideo:b=>items.push(b.type)});
 elements.file.files=[new Blob(['clip'],{type:'video/mp4'})];elements.file.onchange();await new Promise(r=>setImmediate(r));
 await elements.insert.onclick();await elements.choices.children[0].onclick();await elements.insert.onclick();await elements.swatches.onclick();
 assert.deepEqual(items,['video/mp4','image/jpeg','image/png']);
});
