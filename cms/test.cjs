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
