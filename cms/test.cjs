const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const dir=process.env.PIXEL_CMS_DIR;
const api=require(path.join(dir,'strapi/pixel-media/service.cjs'));
const controller=require(path.join(dir,'strapi/pixel-media/strapi-server.js')).controllers.pixel;
test('Both CMS routes reject anonymous users before calling providers',async()=>{
  assert.equal(await controller.image({state:{},unauthorized:()=>401}),401);
  const ext=await import(path.join(dir,'directus/directus-extension-pixel-media-endpoint/index.js'));
  let fn;
  ext.default.handler({post(route,handler){assert.equal(route,'/image');fn=handler;}});
  for(const accountability of [null,{user:'demo',app:false}])
    assert.equal(await fn({accountability},{sendStatus:s=>s}),403);
});
test('Both services submit once, resume by ID and restrict downloads',async t=>{
  const calls=[];
  let cost=0;
  t.mock.method(global,'fetch',async(url,opts)=>{
    calls.push([url,opts.method]);
    if(url.endsWith('/sample.jpg')){
      assert(!opts.headers?.Authorization);
      return new Response(new Uint8Array([255,216,255,0]));
    }
    const router=url.startsWith('https://pixelrouter.ai/');
    if(url.endsWith('/quotes'))return Response.json({sandbox:true,type:'image',model:'demo/test',cost_usd:cost});
    const job={id:'abc',jobId:'abc',sandbox:router,type:'image'};
    if(opts.method==='POST'){
      assert(opts.headers['Idempotency-Key']);
      return Response.json({...job,status:'pending'});
    }
    return Response.json({...job,status:'completed',output:router?'/media/sample.jpg':{images:['https://pixeldojo.ai/sample.jpg']}});
  });
  for(const service of ['PixelDojo','Pixel Router']){
    const key=service==='PixelDojo'?'demo':'pr_test_'+'a'.repeat(48);
    const input={key,service,ratio:'1:1',mode:'create',approved:true,prompt:'cup'};
    assert.deepEqual(await api(input),{pending:true,id:'abc'});
    assert.equal((await api({...input,mode:'resume',receipt:'abc'})).ext,'jpg');
    assert((await api({...input,mode:'resume',receipt:''})).error);
    if(service==='Pixel Router'){
      cost=1;
      assert((await api(input)).error);
    }else assert((await api({...input,approved:false})).error);
  }
  assert.equal(calls.filter(([url])=>url.endsWith('/run')||url.endsWith('/generations')).length,2);
});
test('Live supplier downloads stay scoped to Router and approved paths', async t=>{
  const input={key:'pr_live_'+'a'.repeat(64),service:'Pixel Router',mode:'resume',receipt:'abc'};
  let output;
  const downloads=[];
  t.mock.method(global,'fetch',async(url,opts)=>{
    if(url.startsWith('https://pixelrouter.ai/v1/')) return Response.json({
      id:'abc',sandbox:false,type:'image',status:'completed',output
    });
    downloads.push([url,opts]);
    return new Response(new Uint8Array([255,216,255,0]));
  });
  for(output of ['https://im.runware.ai/image/photo.jpg?sig=test',
      'https://api.pruna.ai/v1/predictions/delivery/id/photo.jpg',
      'https://cdn.wavespeed.ai/photo.jpg','https://d2h7xmz5gqybh9.cloudfront.net/output/photo.jpg']){
    assert.equal((await api(input)).ext,'jpg');
    const [url, {signal, ...options}]=downloads.at(-1);
    assert.equal(url,output);
    assert.deepEqual(options,{method:'GET',credentials:'omit',redirect:'error'});
  }
  for(output of ['https://im.runware.ai/image/%2e%2e/private','https://im.runware.ai.evil.test/image/foo',
    'https://api.pruna.ai/v1/account','https://pixeldojo.ai/sample.jpg','https://other.cloudfront.net/output/file'])
    assert((await api(input)).error);
  assert.equal(downloads.length,4);
});
