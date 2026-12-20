export function mount(host, call, upload) {
  const box=host.shadowRoot||host.attachShadow({mode:'open'});
  box.innerHTML=`<style>
    :host{display:block;padding:24px;max-width:620px;font:15px/1.5 system-ui;color:inherit}
    h2{margin:0 0 20px;font-size:22px}
    label,button,output{display:block;margin:12px 0}input,select,textarea,button{box-sizing:border-box;font:inherit;border:1px solid #8a8c9d;border-radius:7px;padding:9px;width:100%}
    button{background:#543ac1;color:white;cursor:pointer;font-weight:600}
    button:disabled{opacity:.55}img{max-width:100%;max-height:380px}
    output{overflow-wrap:anywhere}small{display:block}
  </style>
  <h2>Generate an image</h2>
  <label>Provider<select id="service"><option>PixelDojo</option><option value="Pixel Router">PixelRouter</option></select></label>
  <label>API key<input type="password" id="key" autocomplete="off"></label>
  <label>Description<textarea id="prompt" rows="4" maxlength="1800"></textarea></label>
  <label>Aspect ratio<select id="ratio"><option>1:1</option><option>16:9</option><option>9:16</option></select></label>
  <small>Your CMS sends your prompt and key to the provider. PixelDojo charges credits. PixelRouter costs up to USD 0.25 per image. Test keys return samples.</small>
  <button id="create" type="button">Generate image</button>
  <details><summary>Resume a job</summary><label>Job ID<input id="receipt"></label><button id="resume" type="button">Check job</button></details>
  <output id="status" role="status"></output>
  <section hidden><img alt="Generated preview"><button id="save" type="button">Save to media library</button></section>`;
  const $=name=>box.getElementById(name);
  let file,url,closed=false;
  const status=text=>{$('status').textContent=text;};
  function clear() {
    if(url) URL.revokeObjectURL(url);
    file=null;
    box.querySelector('section').hidden=true;
  }
  $('service').onchange=()=>{clear();$('key').value=$('receipt').value='';status('');};
  function busy(state) {
    box.querySelectorAll('input,textarea,select,button').forEach(el=>el.disabled=state);
    if(!file) $('save').disabled=true;
  }
  async function run(resume) {
    const service=$('service').value,key=$('key').value.trim(),prompt=$('prompt').value.trim(),ratio=$('ratio').value;
    let receipt=resume?$('receipt').value.trim():'';
    if(!window.isSecureContext) return status('HTTPS required.');
    if(!key || !(resume?receipt:prompt)) return status('Enter a key and prompt or job ID.');
    if(!resume && !key.startsWith('pr_test_') && !confirm('Spend credits for one '+service+' image?'))return;
    clear(); busy(true); status('Requesting image…');$('receipt').value=receipt;
    try{
      for(let i=0;i<120&&!closed;i++){
        const row=await call({service,key,ratio,prompt:receipt?'':prompt,receipt,mode:receipt?'resume':'create',approved:!receipt});
        if(closed)return;
        if(row.id) $('receipt').value=receipt=row.id;
        if(row.error)return status(row.error);
        if(!row.id)throw Error();
        if(row.pending){
          status('Generating… Keep job ID '+receipt);
          await new Promise(resolve=>setTimeout(resolve,3000));
          continue;
        }
        const bytes=Uint8Array.from(atob(row.base64),x=>x.charCodeAt(0));
        const type=row.ext==='jpg'?'image/jpeg':'image/'+row.ext;
        const next=new File([bytes],'pixel-'+crypto.randomUUID()+'.'+row.ext,{type});
        url=URL.createObjectURL(next);
        const img=box.querySelector('img');
        img.src=url;
        await img.decode();
        if(closed)return;
        file=next;
        box.querySelector('section').hidden=false;
        return status('Review before saving. Library files may be public.');
      }
      status('Still running. Resume using your job ID.');
    }catch{status('Check access and provider activity before retrying. Use Resume if you have a job ID.');}
    finally{busy(false);}
  }
  $('create').onclick=()=>run(false);
  $('resume').onclick=()=>run(true);
  $('save').onclick=async()=>{
    if(!file) return;
    busy(true);
    try{
      await upload(file);
      status('Saved to your media library.');
      file=null;
    }catch{status('Check your library and upload permissions before trying again.');}
    finally{busy(false);}
  };
  return ()=>{closed=true;clear();box.replaceChildren();};
}
