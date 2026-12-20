const {chromium}=require('playwright-core'),assert=require('assert'),path=require('path');
(async()=>{
const ext=path.resolve(process.argv[2]);
const c=await chromium.launchPersistentContext('',{executablePath:process.env.BIN||chromium.executablePath(),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
try{
const worker=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');
const id=worker.url().split('/')[2]; console.log(id);
const p=await c.newPage();p.on('pageerror',e=>console.error(e));p.on('dialog',d=>d.accept());
await c.route('https://**/*',async route=>{
const u=new URL(route.request().url()),router=u.host==='pixelrouter.ai';
if(u.pathname==='/media/test.jpg')return route.fulfill({path:path.join(__dirname,'../blender/sample.jpg'),contentType:'image/jpeg'});
let obj=u.pathname.endsWith('quotes')?{model:'pruna/p-image',type:'image',cost_usd:0}:{type:'image',id:'abc',jobId:'abc',status:'completed',output:router?'/media/test.jpg':{images:['https://pixeldojo.ai/media/test.jpg']}};
await route.fulfill({json:{...obj,sandbox:router}});
});
await p.goto('chrome-extension://'+id+'/panel.html');p.setDefaultTimeout(4000);
assert.equal(await p.locator("#profile option").count(),15);await p.selectOption("#profile","8");await p.click("#style");assert((await p.inputValue("#prompt")).includes("Square social"));
for(const service of ['PixelDojo','Pixel Router']){
await p.selectOption('#service',service);await p.fill('#prompt','test');await p.fill('#key',service==='PixelDojo'?'fake-key':'pr_test_'+'a'.repeat(48));await p.click('#create');
try{await p.waitForSelector('section img')}catch(e){console.log(await p.innerText('output'));throw e}
console.log(service,await p.innerText('output'));
}
await p.fill("#label","SKU 42");assert.match(await p.locator("a").getAttribute("download"),/^SKU-42-[a-f0-9]{8}\.jpg$/);
const dest=await c.newPage();
await dest.route('http://localhost:8890/',r=>r.fulfill({contentType:'text/html',body:'<input type=file accept="image/*" name="product"><input type=file accept="audio/*">'}));
await dest.goto('http://localhost:8890/');
await dest.evaluate(await p.evaluate(()=>fileFields.toString()).then(s=>'window.fileFields='+s));
assert.deepEqual(await dest.evaluate(()=>fileFields('image/jpeg',null)),['product']);
assert(await dest.evaluate(()=>fileFields('image/jpeg',{origin:location.origin,index:0,label:'product',name:'test.jpg',data:btoa('fixture')})));
assert.equal(await dest.evaluate(()=>document.querySelector('input').files[0].size),7);
console.log('file transfer ok')
}finally{await c.close()}
})();
