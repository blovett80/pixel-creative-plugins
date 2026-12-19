import test from 'node:test';
import assert from 'node:assert/strict';
import {makeHelper} from './dist/helper.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('paired loopback helper rejects unauthorized requests and delivers sandbox bytes',async()=>{
 const q={type:'image',model:'demo/one',cost_usd:.12,sandbox:true};
 const rows=[q,q,{...q,status:'completed',output:'/media/test.png',id:'gen_1'}];
 const server=makeHelper('session',{PIXELROUTER_API_KEY:'pr_test_'+'0'.repeat(48),PIXELDOJO_API_KEY:'fake'},async(url,opts)=>{
  if(url.endsWith('.png')){
    assert.equal(opts.headers,undefined);
    return {status:200,arrayBuffer:async()=>Buffer.from([137,80,78,71])};
  }
  return {status:200,json:async()=>rows.shift()};
 });
 await new Promise((ok,fail)=>server.once('error',fail).listen(4819,'127.0.0.1',ok));
 try{
  const invoke=(service,token='session',origin='null')=>fetch('http://127.0.0.1:4819/image',{method:'POST',headers:{Origin:origin,'X-Pixel-Session':token},body:JSON.stringify({service,prompt:'Sky',ratio:'1:1',approved:true})});
  assert.equal((await invoke('Pixel Router','bad')).status,403);
  assert.equal((await invoke('Pixel Router','session','https://example.org')).status,403);
  assert.equal((await invoke('PixelDojo')).status,403);
  const image=await (await invoke('Pixel Router')).json();
  assert.equal(image.mime,'image/png');assert.equal(image.sandbox,true);
 }finally{server.close();}
});
test('Figma places and selects new image',async()=>{
 const node={resize(){}};let result;
 const figma={showUI(){},currentPage:{},viewport:{center:{x:100,y:100},scrollAndZoomIntoView(){}},createImage:()=>({getSizeAsync:async()=>({width:40,height:30}),hash:'asset'}),createRectangle:()=>node,ui:{postMessage(msg){result=msg}}};
 vm.runInNewContext(readFileSync('dist/figma/code.js','utf8'),{figma,__html__:''});
 await figma.ui.onmessage({bytes:[1,2,3]});
 assert.equal(result.inserted,true);assert.equal(node.x,80);assert.equal(node.fills[0].imageHash,'asset');
});
test('Canva marks generated asset and waits for upload before insertion',async()=>{
 const actions=[];
 const content={upload:async data=>{actions.push(data.aiDisclosure);return {ref:'asset',whenUploaded:async()=>actions.push('ready')}}};
 const designInteraction={addElementAtPoint:async d=>actions.push(d.ref)};
 const fields={};const document={body:{},head:{appendChild(){}},createElement:()=>({}),getElementById:id=>fields[id]??={value:'test'}};
 const canva_sdk={asset:{v2:{content}},design:{v2:{designInteraction,autofill:{},templates:{},export:{},dragAndDrop:{}}}};
 const fetch=async()=>({ok:true,json:async()=>({id:'job',mime:'image/png',base64:'YWJj'})});
 vm.runInNewContext(readFileSync('dist/canva/dev.js','utf8'),{window:{},document,canva_sdk,fetch});
 await fields.generate.onclick();
 assert.deepEqual(actions,['app_generated','ready','asset']);
});
test('Figma imports separate editable swatches and rejects invalid colors',async()=>{
 const messages=[],shapes=[];
 const figma={showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:{},viewport:{center:{x:100,y:100},scrollAndZoomIntoView(){}},createRectangle:()=>{const rect={resize(){}};shapes.push(rect);return rect}};
 vm.runInNewContext(readFileSync('dist/figma-import/code.js','utf8'),{figma,__html__:''});
 await figma.ui.onmessage({colors:['#ff0000','#00ff00']});
 assert.equal(shapes[0].fills[0].color.r,1);
 assert.equal(shapes[1].x-shapes[0].x,96);
 assert.equal(figma.currentPage.selection.length,2);
 await figma.ui.onmessage({colors:['#zzzzzz']});
 assert.equal(shapes.length,2);assert.equal(messages.at(-1).inserted,false);
});
