const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});
try{let p=await b.newPage();p.setDefaultTimeout(14000);
p.on('pageerror',e=>console.log(e.message.slice(0,120)));
const base='http://127.0.0.1:9483/wp-admin/';
await p.goto(base);
for(const page of ['upload.php?page=pixel-media','post-new.php?post_type=product']){
await p.goto(base+page,{waitUntil:'domcontentloaded'});console.log(p.url(),await p.title());
if(!await p.locator('#pixel-media').count()){console.log((await p.locator('body').innerText()).slice(0,500));break}
p.on('dialog',d=>d.accept());
for(const provider of ['PixelDojo','PixelRouter']){
let q=s=>p.locator('#pixel-media [data-'+s+']');
await q('provider').selectOption(provider);await q('key').fill(provider==='PixelDojo'?'wp-test':'pr_test_'+'a'.repeat(48));
if(provider==='PixelRouter'){await q('prompt').fill('over');await q('run').click();await p.waitForFunction(()=>document.querySelector('#pixel-media [data-status]').innerText.includes('quote'));}
await q('prompt').fill('cup');await q('run').click();
try{await q('preview').waitFor({state:'visible'});console.log(provider,await q('status').innerText(),await q('preview').getAttribute('src'));
if(page.startsWith('post')){await q('use').click();await p.waitForFunction(()=>document.querySelector('#postimagediv img')?.src.includes('pixel-'));console.log(await q('status').innerText())}
}catch(e){console.log(await q('status').innerText());throw e}
}
p.removeAllListeners('dialog');
}}finally{await b.close()}
})();
