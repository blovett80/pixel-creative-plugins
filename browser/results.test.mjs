import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
const src=buildSync({entryPoints:['results.ts'],format:'esm',write:false}).outputFiles[0].text;
const {resultUrl,palette}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
test('PixelDojo completed job',()=>{
 const url='https://cdn.pixeldojo.ai/result.png?access=signed';
 assert.equal(resultUrl(JSON.stringify({status:'completed',output:{images:[url]}})),url);
});
test('PixelRouter paid and sandbox outputs',()=>{
 for(const output of ['/media/landscape.jpg','https://pixelrouter.ai/media/landscape.jpg'])
  assert.equal(resultUrl(JSON.stringify({type:'image',status:'completed',output})),'https://pixelrouter.ai/media/landscape.jpg');
});
test('reject credentials, API endpoints, other origins and failed jobs',()=>{
 for(const input of ['https://foo@pixeldojo.ai/a','https://pixeldojo.ai.evil.example/a','http://pixelrouter.ai/a','https://pixelrouter.ai/v1/jobs','{"status":"failed","output":"/media/a"}','pr_live_dummy','blob:https://pixeldojo.ai/abc'])
  assert.throws(()=>resultUrl(input));
});
test('dominant colors ignore transparent pixels and group similar shades',()=>{
 assert.deepEqual(palette(new Uint8ClampedArray([255,0,0,0,0,1,0,255,0,0,0,255,255,255,255,255])),['#000100','#ffffff']);
});
