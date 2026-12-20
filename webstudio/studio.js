const $ = id => document.getElementById(id);
const say = text => { $('status').textContent = text; };
const preview = document.querySelector('section');
let image, fileName, objectURL, originalName='';
workflows.forEach(([name],i)=>$('profile').add(new Option(name,String(i))));
function profileChange(){
  const [,ratio,area,hint,direction]=workflows[Number($('profile').value)];
  $('ratio').value=ratio;
  $('hint').textContent=hint;
  $('style').hidden=!direction;
  $('style').textContent='Append visual direction';
  $('scan').textContent=area?'Find upload fields · '+area:'Find upload fields';
  $('targets').replaceChildren();
}
$('profile').onchange=profileChange;
$('style').onclick=()=>{
  const direction=workflows[Number($('profile').value)][4];
  const prompt=$('prompt');
  if(direction && !prompt.value.includes(direction)){
    prompt.value=[prompt.value.trim(),direction].filter(Boolean).join('. ').slice(0,prompt.maxLength);
  }
};
function renameFile(){
  $('targets').replaceChildren();
  const stem=$('label').value.trim().replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'');
  fileName=stem?stem+'-'+originalName.slice(6,14)+originalName.slice(-1-originalName.split('.').pop().length):originalName;
  document.querySelector('a').download=fileName;
}
$('label').oninput=renameFile;
profileChange();
function clearImage() {
  if(objectURL) URL.revokeObjectURL(objectURL);
  preview.hidden = true;
  $('targets').replaceChildren();
  image = null;
}
$('service').onchange = () => {
  $('key').value = $('receipt').value = '';
  clearImage();
  say('');
};
async function run(resume) {
  const service = $('service').value, key = $('key').value.trim();
  const prompt = $('prompt').value.trim(), ratio = $('ratio').value;
  const receipt = resume ? $('receipt').value.trim() : '';
  if (!key || !(resume ? receipt : prompt)) return say('Enter a key and ' + (resume ? 'job ID.' : 'description.'));
  if (!resume && !key.startsWith('pr_test_') && !confirm('Spend credits to generate one image with ' + service + '?')) return;
  clearImage();
  if(!resume) $('receipt').value='';
  const fields = document.querySelectorAll('input,button,textarea,select');
  fields.forEach(node => node.disabled=true);
  const transport = (url,options) => fetch(url,{...options,signal:AbortSignal.timeout(60000)});
  say('Requesting image…');
  try {
    const result = await generateImage({service,key,prompt,ratio,receipt,approved:true},{
      fetch:transport,uuid:()=>crypto.randomUUID(),wait:ms=>new Promise(resolve=>setTimeout(resolve,ms)),
      remember:id=>{ $('receipt').value=id; say('Generating… Keep job ID '+id); }
    });
    if (!/^https:\/\/(pixelrouter\.ai|(?:temp\.|cdn\.)?pixeldojo\.ai)\//.test(result.url)) throw Error('Unsupported output host. Open your provider dashboard.');
    const {bytes,ext}=await getImage(result.url,transport);
    image=new Blob([bytes],{type:ext==='jpg'?'image/jpeg':'image/'+ext});
    originalName='pixel-'+crypto.randomUUID()+'.'+ext; renameFile();
    objectURL=URL.createObjectURL(image);
    const link=document.querySelector('a');
    link.href=objectURL; link.download=fileName;
    const img=document.querySelector('img'); img.src=objectURL; await img.decode();
    preview.hidden=false;
    say(result.sandbox?'Sandbox sample ready.':'Image ready.');
  } catch(error) { say(error.message+' Check provider activity before retrying.'); }
  finally { fields.forEach(node => node.disabled=false); }
}
$('create').onclick=()=>run(false);
$('resume').onclick=()=>run(true);

// Runs in the isolated world. No keys, prompts or job data cross into the page.
function fileFields(type, transfer) {
  const fields=[...document.querySelectorAll('input[type=file]:not(:disabled)')].filter(field=>{
    const accept=field.accept.toLowerCase().split(',').map(v=>v.trim());
    return !field.files.length && !field.webkitdirectory && accept.some(a=>['','*/*','image/*',type,'.'+type.slice(6),type==='image/jpeg'?'.jpg':null].includes(a));
  });
  const label=field=>(field.labels?.[0]?.innerText||field.getAttribute('aria-label')||field.name||field.id||'File').slice(0,80);
  if(!transfer) return fields.map(label);
  const field=fields[transfer.index];
  if(!field || location.origin!==transfer.origin || label(field)!==transfer.label) return false;
  const binary=atob(transfer.data);
  const dt=new DataTransfer();
  dt.items.add(new File([Uint8Array.from(binary,x=>x.charCodeAt(0))],transfer.name,{type}));
  field.files=dt.files;
  for(const name of ['input','change']) field.dispatchEvent(new Event(name,{bubbles:true}));
  return true;
}
$('scan').onclick=async()=>{
  const targets=$('targets');
  targets.replaceChildren();
  try {
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    const origin=new URL(tab.url).origin;
    if(!origin.startsWith('https://') && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) throw Error();
    const img=image, name=fileName;
    const [res]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:fileFields,args:[img.type,null]});
    if(img!==image) return;
    say(res.result.length?origin:'No compatible empty field found. Open an upload form or save the image.');
    res.result.forEach((label,index)=>{
      const button=document.createElement('button');
      button.textContent='Send to '+(index+1)+' · '+label;
      targets.append(button);
      button.onclick=async()=>{
        if(!confirm('Share this image with '+origin+' using field '+(index+1)+'? The site may upload it immediately.')) return;
        targets.replaceChildren();
        try {
          const data=await new Promise((resolve,reject)=>{
            const reader=new FileReader(); reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(img);
          });
          const [current]=await chrome.tabs.query({active:true,currentWindow:true});
          if(current.id!==tab.id || image!==img) throw Error();
          const [sent]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[res.documentId]},func:fileFields,args:[img.type,{index,label,origin,name,data}]});
          if(!sent.result) throw Error();
          say('File selected. Check the site for upload status.');
        } catch { say('Check the site before retrying. The field or page may have changed.'); }
      };
    });
  } catch { say('Click the extension icon on the destination tab to grant access, then try again.'); }
};
