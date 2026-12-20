// Run with Chrome installed and npm install --no-save playwright-core.
// Render the real UI kit and sample path outside the Canva SDK host.
import { build } from 'esbuild';
import { readFileSync as read } from 'node:fs';
import { strict as assert } from 'node:assert';
import { chromium } from 'playwright-core';
const samples=['peak','router'].map(n=>'data:image/jpeg;base64,'+read('examples/'+n+'.jpg','base64'));
const source=read('canva.tsx','utf8').split('prepareDesignEditor({render:')[0]
 .replace(/^import .*from '@canva\/(intents\/design|design|asset|app-i18n-kit)';$/gm,'')
 .replace("import {FormattedMessage", "import {IntlProvider,FormattedMessage")
 + "createRoot(document.getElementById('root')!).render(<IntlProvider locale='en'><AppUiProvider><App/></AppUiProvider></IntlProvider>);";
const code=(await build({stdin:{contents:source,loader:'tsx',resolveDir:process.cwd()},define:{samples:JSON.stringify(samples)},write:false,bundle:true,format:'iife',target:'es2020'})).outputFiles[0].text;
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [width,dir,host] of [[280,'ltr',0],[340,'ltr',8],[390,'rtl',16],[720,'ltr',0]]){
 const p=await browser.newPage({viewport:{width,height:410}});p.setDefaultTimeout(5500);
 p.on('pageerror',e=>console.error(e.message.slice(0,100)));
 await p.setContent('<html dir="'+dir+'"><body style="margin:0"><div id="root" style="height:410px;overflow:auto;padding-inline:'+host+'px"></div></body></html>');
 await p.addStyleTag({path:'node_modules/@canva/app-ui-kit/dist/styles.'+dir+'.css'});
 await p.evaluate(()=>{window.__canva__={uiKit:{registerAppUiKitVersion:async()=>{},getUiContext:async()=>({theme:"light"}),onUiContextChange:()=>()=>{}}}});
 await p.addScriptTag({content:code});
 await p.locator('button:has(img)').first().click();
 await p.locator('ul[role="list"] li').first().waitFor();
 const stats=await p.evaluate(()=>{
   const root=document.getElementById('root'),list=root.querySelector('ul[role=list]');
   root.scrollTop=root.scrollHeight;

   const gap=getComputedStyle(list).columnGap;
   let node=list;
   while(node.parentElement!==root&&node.style.paddingBottom!=='16px')node=node.parentElement;
   return [gap,getComputedStyle(node).paddingBottom,root.scrollWidth<=root.clientWidth,Math.round(root.getBoundingClientRect().bottom-node.firstElementChild.getBoundingClientRect().bottom)];
 });
 console.log(width,dir,stats);
 assert.deepEqual(stats.slice(0,3),['8px','16px',true]);
 assert.ok(stats[3]>=16);
 await p.close();
}
}finally{await browser.close()}
