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
test('Figma video import uses a video paint and reports unavailable video support',async()=>{
 const messages=[],shapes=[];
 const figma={showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:{},viewport:{center:{x:100,y:100},scrollAndZoomIntoView(){}},
   createRectangle(){const layer={resize(){}};shapes.push(layer);return layer}};
 vm.runInNewContext(readFileSync('dist/figma/code.js','utf8'),{figma,__html__:''});
 const bytes=new Uint8Array(readFileSync('../premiere/example.mp4'));
 await figma.ui.onmessage({video:true,bytes});
 assert.equal(messages.at(-1).inserted,false);
 assert.equal(shapes.length,0);
 figma.createVideoAsync=async b=>{assert.equal(b.length,bytes.length);return {hash:'clip'}};
 await figma.ui.onmessage({video:true,bytes});
 assert.equal(messages.at(-1).inserted,true);
 assert.equal(shapes[0].fills[0].videoHash,'clip');
 assert.equal(shapes[0].fills[0].type,'VIDEO');
 assert.equal(figma.currentPage.selection[0],shapes[0]);
});
test('Canva animation sends the reference, generates a thumbnail and waits for upload',async()=>{
 const actions=[],fields={};
 const url='https://pixelrouter.ai/media/clip.mp4';
 const video={videoWidth:1280,videoHeight:720,set src(value){this.onloadeddata()}};
 const canvas={getContext:()=>({drawImage(){actions.push('draw')}}),toDataURL:()=> 'data:image/jpeg;base64,abc'};
 const document={body:{},head:{appendChild(){}},createElement:tag=>tag==='video'?video:tag==='canvas'?canvas:{},getElementById:id=>fields[id]??={value:'test'}};
 const content={upload:async data=>{actions.push([data.type,data.aiDisclosure,data.url,data.thumbnailImageUrl]);return {ref:'clip',whenUploaded:async()=>actions.push('ready')}}};
 const designInteraction={addElementAtPoint:async d=>actions.push([d.type,d.ref])};
 const canva_sdk={asset:{v2:{content}},design:{v2:{designInteraction,autofill:{},templates:{},export:{},dragAndDrop:{}}}};
 const fetch=async(_,options)=>{
   const body=JSON.parse(options.body);actions.push([body.kind,body.reference,body.approved]);
   return {ok:true,json:async()=>({id:'job',url,mime:'video/mp4',base64:readFileSync('../premiere/example.mp4').toString('base64')})}
 };
 vm.runInNewContext(readFileSync('dist/canva/dev.js','utf8'),{window:{},document,canva_sdk,fetch,atob,URL,Blob});
 const reference='https://images.example/test.jpg';
 document.getElementById('mode').value='animate';
 document.getElementById('reference').value=reference;
 document.getElementById('approved').checked=true;
 await fields.generate.onclick();
 assert.deepEqual(actions,[['video',reference,true],'draw',['video','app_generated',url,'data:image/jpeg;base64,abc'],'ready',['video','clip']]);
 assert.equal(canvas.height,180);
 assert.equal(fields.approved.checked,false);
});
