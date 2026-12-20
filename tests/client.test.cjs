const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const core=fs.readFileSync('client.js','utf8');
const env={};vm.runInNewContext(core,env);
const key='pr_test_'+'1'.repeat(48);
const opts={service:'Pixel Router',key,ratio:'1:1',prompt:'Sea'};
const q={sandbox:true,type:'image',model:'one/two',cost_usd:.1};
const pending={...q,id:'gen_one',status:'pending'};
const done={...pending,status:'completed',output:'/media/o.png'};
function io(...steps){
 const calls=[];
 return {calls,wait:async()=>{},uuid:()=> 'uuid',remember:()=>{},fetch:async(url,config)=>{
  calls.push({url,config});
  const row=steps.shift();
  return {status:row?200:500,json:async()=>row};
 }};
}
test('quotes, pins and polls a sandbox receipt',async()=>{
 const api=io(q,q,pending,done);
 assert.equal((await env.generateImage(opts,api)).url,'https://pixelrouter.ai/media/o.png');
 assert.equal(api.calls.length,4);
 assert.equal(JSON.parse(api.calls[2].config.body).max_cost,.1);
 assert.equal(api.calls[2].config.headers['Idempotency-Key'],'uuid');
 assert.equal(api.calls[3].config.method,'GET');
});
test('rejects higher quote before billing',async()=>{
 const api=io(q,{...q,cost_usd:.11});
 await assert.rejects(env.generateImage(opts,api),/quote/);
 assert.equal(api.calls.length,2);
});
test('never repeats a lost submission',async()=>{
 const api=io(q,q,null);
 await assert.rejects(env.generateImage(opts,api),/activity/);
 assert.equal(api.calls.length,3);
});
test('prevents credential crossover and live generation without approval',async()=>{
 const api=io();
 await assert.rejects(env.generateImage({...opts,service:'PixelDojo'},api));
 await assert.rejects(env.generateImage({...opts,key:'pr_live_'+'1'.repeat(64)},api));
 assert.equal(api.calls.length,0);
});
test('PixelDojo P-Image and read-only resume',async()=>{
 const completed={jobId:'job_1',status:'completed',output:{images:['https://cdn.example.org/a.png']}};
 const data={...opts,service:'PixelDojo',key:'demo',approved:true};
 const api=io({jobId:'job_1',status:'pending'},completed,completed);
 await env.generateImage(data,api);
 assert.equal(api.calls[0].url,'https://pixeldojo.ai/api/v1/models/p-image/run');
 await env.generateImage({...data,receipt:'job_1',approved:false},api);
 assert.equal(api.calls[2].config.method,'GET');
});
test('download never sends provider authorization',async()=>{
 const file=await env.getImage('https://cdn.example.org/a.png',async(url,cfg)=>{
  assert.equal(cfg.headers,undefined);
  return {status:200,arrayBuffer:async()=>Buffer.from([137,80,78,71])};
 });
 assert.equal(file.ext,'png');
});
test('Sketch command inserts a layer and releases its fiber',async()=>{
 const doc={id:'a',selectedPage:{id:'p'},selectedLayers:{layers:[],clear(){}},centerOnLayer(layer){this.layer=layer}};
 const sketch={getSelectedDocument:()=>doc,Image:class{constructor(opts){Object.assign(this,opts)} resizeToOriginalSize(){}},UI:{message(){},alert(title,message){throw Error(message)}}};
 const mock=(fields={})=>({alloc:()=>({init:()=>fields,initWithFrame:()=>({...fields}),initWithFrame_pullsDown:()=>fields,initWithData:()=>true})});
 let finish;const ready=new Promise(r=>finish=r);
 const box=mock({addSubview(){}}),menu=()=>{let selection;return {addItemsWithTitles(items){selection=items[0]},titleOfSelectedItem:()=>selection}};
 const api=io(q,q,done);
 const global={NSMakeRect(){},NSView:box,NSAlert:mock({setMessageText(){},setInformativeText(){},setAccessoryView(){},addButtonWithTitle(){},runModal(){return 1000}}),
 NSPopUpButton:{alloc:()=>({initWithFrame_pullsDown:menu})},NSTextField:mock({setPlaceholderString(s){this.ref=s.startsWith('Optional')},stringValue(){return this.ref?'':'Sky'}}),NSSecureTextField:mock({setPlaceholderString(){},stringValue:()=>key}),NSUUID:{UUID:()=>({UUIDString:()=> 'uuid'})},NSImage:mock(),
 require:name=>({'sketch':sketch,'sketch/async':{createFiber:()=>({cleanup:finish})},'sketch/settings':{setSettingForKey(){}}})[name],
 fetch:(url,cfg)=>url.endsWith('.png')?{status:200,arrayBuffer:()=>Object.assign(Buffer.from([137,80,78,71]),{toNSData(){}})}:api.fetch(url,cfg)};
 vm.runInNewContext(fs.readFileSync('sketch/PixelMedia.sketchplugin/Contents/Sketch/main.js','utf8'),global);
 global.onGenerate();await ready;assert.equal(doc.layer.parent.id,'p');assert.equal(doc.layer.selected,true);
});
test('Photoshop panel writes a temporary file, opens it modally and deletes it',async()=>{
 const fields={};
 for(const id of ['router','dojo','wide','square','tall','billing','preview','sample','generate','resume','receipt','service','key','ratio','prompt','reference','upscale','info','paid']){
   fields[id]={value:opts[id]||'',addEventListener(event,callback){this[event]=callback}};
 }
 const events=[];
 const entry={write:async()=>events.push('write'),delete:async()=>events.push('cleanup')};
 const mocks={photoshop:{core:{executeAsModal:async f=>{events.push('modal');await f()}},app:{open:async e=>{assert.equal(e,entry);events.push('open')}}},uxp:{storage:{formats:{binary:'binary'},localFileSystem:{getTemporaryFolder:async()=>({createFile:async()=>entry})}}}};
 const api=io(q,q,done);
 const host={require:k=>mocks[k],document:{getElementById:id=>fields[id]},
 fetch:(url,cfg)=>url.endsWith('.png')?{status:200,arrayBuffer:()=>Buffer.from([137,80,78,71])}:api.fetch(url,cfg)};
 vm.runInNewContext(core+'\n'+fs.readFileSync('photoshop/panel.js','utf8'),host);
 await fields.generate.click();
 assert.deepEqual(events,['write','modal','open','cleanup']);assert.equal(fields.key.value,'');
 assert.equal(fields.receipt.value,'gen_one');
});
