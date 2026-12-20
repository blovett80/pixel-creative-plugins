type Output={id:string,url?:string,mime:'video/mp4'|'image/jpeg'|'image/png'|'image/webp',base64:string,sandbox:boolean};
export function mount(place:(data:Output)=>Promise<void>){
 document.body.innerHTML=`<main style="font:14px/1.45 system-ui;padding:14px;color:#15212b;background:white">
 <h2 style="margin:0 0 12px">Pixel Media</h2>
 <label>Session code<input id="session" type="password" autocomplete="off"></label>
 <label>Service<select id="service"><option>Pixel Router</option><option>PixelDojo</option></select></label>
 <label>Operation<select id="mode"><option value="image">Generate image</option><option value="edit">Edit image</option><option value="upscale">Upscale to 4 MP</option><option value="video">Generate video</option><option value="animate">Animate image</option></select></label>
 <label>Public image URL for edits, upscales or animation<input type="url" id="reference" autocomplete="off"></label>
 <label>Prompt<textarea rows="3" id="prompt" maxlength="4000" placeholder="Describe an image"></textarea></label>
 <label>Frame<select id="ratio"><option>16:9</option><option>1:1</option><option>9:16</option></select></label>
 <p>Prompts and reference URLs go to your provider. Use only images you can share. Pixel Router caps stills at $0.25 and clips at $2. PixelDojo bills credits. Generated media is added to this design.</p>
 <label><input type="checkbox" id="approved"> Allow one paid request</label>
 <button id="generate">Generate and insert</button>
 <label>Job ID<input id="receipt"></label><button id="resume">Resume and insert</button>
 <p role="status" id="status">Start the local Pixel Media helper first.</p></main>`;
 const style=document.createElement('style');
 style.textContent='body{margin:0}input:not([type=checkbox]),select,textarea,button{box-sizing:border-box;width:100%;display:block;padding:8px;margin:4px 0 10px;font:inherit;border:1px solid #bec9d2;border-radius:6px}button{background:#153e39;color:#fff;cursor:pointer}button:disabled{opacity:.5}p{font-size:13px;overflow-wrap:anywhere}';
 document.head.appendChild(style);
 const field=(name:string)=>document.getElementById(name) as HTMLInputElement;
 const status=field('status');
 const controls=['generate','resume','service','receipt','approved','mode','reference','prompt','ratio'];
 field('mode').onchange=field('service').onchange=()=>{field('receipt').value='';field('approved').checked=false;};
 async function run(resume:boolean){
   const receipt=resume?field('receipt').value.trim():'';
   const prompt=field('prompt').value.trim();
   const mode=field('mode').value;
   const kind=['video','animate'].includes(mode)?'video':'image';
   const upscale=mode==='upscale';
   const needsRef=['animate','edit','upscale'].includes(mode);
   const reference=needsRef?field('reference').value.trim():'';
   if(!resume&&needsRef&&!reference){status.textContent='Enter a public HTTPS image URL.';return;}
   if((resume&&!receipt)||(!resume&&!upscale&&!prompt)){status.textContent=resume?'Enter a job ID.':'Enter a prompt.';return;}
   controls.forEach(k=>field(k).disabled=true);
   const body=JSON.stringify({kind,reference,upscale,service:field('service').value,prompt,ratio:field('ratio').value,approved:field('approved').checked,receipt});
   field('approved').checked=false;
   status.textContent='Waiting for the provider…';
   try{
     const response=await fetch('http://127.0.0.1:4819/image',{method:'POST',headers:{'Content-Type':'application/json','X-Pixel-Session':field('session').value.trim()},body,credentials:'omit',redirect:'error'});
     const row=await response.json();
     if(!response.ok){status.textContent=row.error;return;}
     field('receipt').value=row.id;
     status.textContent='Inserting media…';
     await place(row);
     status.textContent=row.sandbox?'Sample inserted.':'Media inserted.';
   }catch{status.textContent='Check the helper and editor permissions. Resume an existing job before retrying.';}
   finally{controls.forEach(k=>field(k).disabled=false);}
 }
 field('generate').onclick=()=>run(false);
 field('resume').onclick=()=>run(true);
}
