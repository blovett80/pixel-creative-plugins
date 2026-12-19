const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=['client.js','panel.js'].map(p=>fs.readFileSync('premiere/'+p,'utf8')).join('\n');
function setup({cancel=false,change=false}={}){
 const calls=[],events=[],fields={},bin={};
 const document={getElementById:id=>fields[id]??={value:'',style:{},addEventListener(k,fn){this[k]=fn}}};
 const project={guid:'p',getInsertionBin:async()=>bin,importFiles:async(paths,quiet,target,stills)=>{
  assert.equal(target,bin);assert.equal(stills,false);assert.equal(paths[0],'/disk/result');events.push('import');return true;
 }};
 let n=0;
 const host={premierepro:{Project:{getActiveProject:async()=>change&&n++?{guid:'another'}:project}},
 uxp:{storage:{formats:{binary:'binary'},localFileSystem:{
  getFolder:async()=>cancel?null:{createFile:async(name,options)=>{assert.equal(options.overwrite,false);return {nativePath:'/disk/result',write:async()=>events.push(name.split('.').pop())}}},
  getPluginFolder:async()=>({getEntry:async name=>({read:async()=>fs.readFileSync('premiere/'+name)})})
 }}}};
 const responses=[];
 const fetch=async(url,config)=>{calls.push({url,config});const row=responses.shift();return {status:200,json:async()=>row,arrayBuffer:async()=>row}};
 const context={document,require:id=>host[id],fetch};vm.runInNewContext(code,context);
 document.getElementById('key').value='pr_test_'+'0'.repeat(48);
 document.getElementById('prompt').value='Dawn';
 return {fields,events,calls,responses};
}
test('offline sample imports MP4 without network',async()=>{
 const t=setup();await t.fields.sample.click();assert.deepEqual(t.events,['mp4','import']);assert.equal(t.calls.length,0);
});
test('folder cancellation prevents billing',async()=>{
 const t=setup({cancel:true});await t.fields.generate.click();assert.equal(t.calls.length,0);assert.match(t.fields.info.textContent,/Canceled/);
});
test('changing projects cannot import into another project',async()=>{
 const t=setup({change:true});await t.fields.sample.click();assert.deepEqual(t.events,['mp4']);
});
for(const kind of ['video','image'])test('Router '+kind+' quote and import',async()=>{
 const t=setup();const q={sandbox:true,type:kind,model:'vendor/model',cost_usd:kind==='video'?1:.1};
 t.responses.push(q,q,{...q,id:'gen_1',status:'completed',output:'/media/test'},kind==='video'?Buffer.from('0000ftypisom'):Buffer.from([137,80,78,71]));
 await t.fields[kind].click();await t.fields.generate.click();
 assert.equal(JSON.parse(t.calls[0].config.body).max_cost,kind==='video'?2:.25);
 assert.deepEqual(t.events,[kind==='video'?'mp4':'png','import']);assert.equal(t.calls[3].config.headers,undefined);
});
test('Dojo video charges only after consent and uses 720p',async()=>{
 const t=setup();await t.fields.dojo.click();t.fields.key.value='dummy';await t.fields.generate.click();assert.equal(t.calls.length,0);
 t.fields.key.value='dummy';t.fields.paid.checked=true;
 t.responses.push({jobId:'job_1',status:'completed',output:{video:'https://temp.pixeldojo.ai/video.mp4'}},Buffer.from('0000ftypisom'));
 await t.fields.generate.click();
 assert.equal(JSON.parse(t.calls[0].config.body).resolution,'720p');assert.equal(t.fields.paid.checked,false);assert.deepEqual(t.events,['mp4','import']);
});
