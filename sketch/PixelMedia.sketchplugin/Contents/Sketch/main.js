// Shared media generation for the Premiere and editor clients.
async function generateMedia(opts, io) {
  const { service, prompt, ratio, key, receipt } = opts;
  const kind=opts.kind;
  if(!['video','image'].includes(kind)) throw Error('Select a media type.');
  const router = service === 'Pixel Router';
  if (!router && service !== 'PixelDojo') throw Error('Choose a service.');
  if (!key || router !== key.startsWith('pr_')) throw Error('Check the selected service and API key.');
  const sandbox = router && key.startsWith('pr_test_');
  if (router && !/^pr_(test_[a-f0-9]{48}|live_[a-f0-9]{64})$/.test(key)) throw Error('Invalid Pixel Router key.');
  const base = router ? 'https://pixelrouter.ai/v1/' : 'https://pixeldojo.ai/api/v1/';
  async function api(path, body, submit) {
    const headers = {Authorization:'Bearer '+key, Accept:'application/json'};
    const options = {headers, method:body?'POST':'GET', redirect:'error', credentials:'omit'};
    if (body) {
      headers['Content-Type']='application/json';
      options.body=JSON.stringify(body);
    }
    if (submit) headers['Idempotency-Key']=io.uuid();
    let row;
    try {
      const response=await io.fetch(base+path,options);
      if (response.status < 200 || response.status >= 300) throw Error();
      row=await response.json();
      if (!row || (router && row.sandbox !== sandbox)) throw Error();
    } catch (_) { throw Error('Provider request failed. Check account activity before retrying.'); }
    return row;
  }
  let row, id=receipt;
  const valid=id=>typeof id==='string' && /^[A-Za-z0-9_-]{1,180}$/.test(id);
  if (!id) {
    const reference=(opts.reference||'').trim();
    const upscale=opts.upscale===true;
    if (upscale && (!reference || kind!=='image')) throw Error('Upscaling needs an image URL.');
    if (reference) {
      if (sandbox) throw Error('Custom references require a live key.');
      if(!/^https:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s#\\]*$/i.test(reference)||reference.length>2048) throw Error('Use a public HTTPS image URL.');
    }
    if ((!upscale && !prompt.trim()) || !['16:9','9:16','1:1'].includes(ratio)) throw Error('Enter a prompt and choose a frame.');
    if (!sandbox && opts.approved!==true) throw Error('Confirm the paid request.');
    let body={prompt:prompt.trim(),aspect_ratio:ratio};
    let model='p-'+kind;
    if (reference && router) {
      body.reference_images=[reference];
      if(upscale) body={operation:'upscale',resolution:'4mp',reference_images:[reference]};
    } else if (reference && upscale) {
      model='p-image-upscale';
      body={image:reference,target:4};
    } else if (reference && kind==='image') {
      model='p-image-edit';
      body.images=[reference];
    } else if(reference) body.image=reference;
    if (router) {
      Object.assign(body,{type:kind,model:upscale?'pruna/p-image':'auto',max_cost:kind==='video'?2:0.25});
      for (let n=0;n<2;n++) {
        const q=await api('quotes',body);
        if (q.type!==kind|| !/^[\w.-]+\/[\w.-]+$/.test(q.model) ||
            (body.model!=='auto' && q.model!==body.model) || !Number.isFinite(q.cost_usd) ||
            q.cost_usd<0 || q.cost_usd>body.max_cost) throw Error('Unexpected quote or cost above the limit.');
        body.model=q.model;
        body.max_cost=q.cost_usd || Math.min(body.max_cost,0.000001);
      }
    }
    if(kind==='video' && !router) Object.assign(body,{duration:5,resolution:'720p'});
    row=await api(router?'generations':'models/'+model+'/run',body,true);
    id=router?row.id:row.jobId;
    if (!valid(id)) throw Error('Missing job ID. Check activity before submitting again.');
    io.remember(id);
  }
  if (!valid(id)) throw Error('Invalid job ID.');
  for (let attempt=0;attempt<180;attempt++) {
    if (row) {
      const current=router?row.id:row.jobId;
      if ((current && current!==id) || (router && (!current || row.type!==kind))) throw Error('Unexpected result.');
      if (['failed','cancelled','canceled','expired'].includes(row.status)) throw Error('Job failed. Check provider activity.');
      if (row.status==='completed' && row.output) {
        let url=router?row.output:kind==='video'?row.output.video:(row.output.images||[])[0];
        if (sandbox && /^\/media\//.test(url)) url='https://pixelrouter.ai'+url;
        if (typeof url!=='string' || !/^https:\/\/[a-zA-Z0-9.-]+\//.test(url) ||
            (sandbox && !url.startsWith('https://pixelrouter.ai/media/'))) throw Error('Invalid result URL.');
        return {url,id,sandbox};
      }
      await io.wait(3000);
    }
    row=await api((router?'generations/':'jobs/')+id);
  }
  throw Error('Job still running. Resume using the job ID.');
}

async function getMedia(url, transport, kind) {
  const response=await transport(url,{method:'GET',credentials:'omit',redirect:'error'});
  if(response.status!==200) throw Error('Download failed. Resume using the job ID.');
  const bytes=await response.arrayBuffer();
  const b=new Uint8Array(bytes);
  if(kind==='video'){
    if (b.length>128*1024*1024 || b[4]!==102 || b[5]!==116 || b[6]!==121 || b[7]!==112) throw Error('Expected MP4 up to 128 MB.');
    return {bytes,ext:'mp4'};
  }
  if (b.length>32*1024*1024) throw Error('Image exceeds 32 MB.');
  if (b[0]===137 && b[1]===80 && b[2]===78 && b[3]===71) return {bytes,ext:'png'};
  if (b[0]===255 && b[1]===216 && b[2]===255) return {bytes,ext:'jpg'};
  if (b[0]===82 && b[1]===73 && b[8]===87 && b[9]===69) return {bytes,ext:'webp'};
  throw Error('Expected PNG, JPEG or WebP.');
}

function generateImage(opts,io){return generateMedia(Object.assign({},opts,{kind:'image'}),io);}
function getImage(url,transport){return getMedia(url,transport,'image');}

function onGenerate(){ startPixel(false); }
function onResume(){ startPixel(true); }
function startPixel(resume) {
  const sketch=require('sketch');
  const settings=require('sketch/settings');
  const doc=sketch.getSelectedDocument();
  if (!doc) return sketch.UI.alert('Pixel Media','Open a document first.');
  const page=doc.selectedPage;
  const dialog=NSAlert.alloc().init();
  dialog.setMessageText(resume?'Resume an image':'Generate an image');
  dialog.setInformativeText(resume?'Use the same service and key. No new generation will be submitted.':
    'Your prompt goes to the selected provider. PixelDojo bills credits. Pixel Router caps each image at USD 0.25. Test keys return samples.');
  const box=NSView.alloc().initWithFrame(NSMakeRect(0,0,350,resume?114:144));
  function field(type,y,hint) {
    const v=type.alloc().initWithFrame(NSMakeRect(0,y,350,26));
    v.setPlaceholderString(hint);
    box.addSubview(v);
    return v;
  }
  const choice=NSPopUpButton.alloc().initWithFrame_pullsDown(NSMakeRect(0,85,350,26),false);
  choice.addItemsWithTitles(['Pixel Router','PixelDojo']);
  box.addSubview(choice);
  const ref=resume?null:field(NSTextField,114,'Optional public image URL sent to provider');
  const text=field(NSTextField,56,resume?'Job ID':'Describe the image');
  const secret=field(NSSecureTextField,27,'API key • not saved');
  const frame=NSPopUpButton.alloc().initWithFrame_pullsDown(NSMakeRect(0,0,350,25),false);
  frame.addItemsWithTitles(['16:9','1:1','9:16','Upscale to 4 MP']);
  if(!resume) box.addSubview(frame);
  if(resume) {
    const last=settings.settingForKey('pixelLastImage');
    if(last) {
      choice.selectItemWithTitle(last.service);
      text.setStringValue(last.id);
    }
  }
  dialog.setAccessoryView(box);
  dialog.addButtonWithTitle(resume?'Resume':'Generate');
  dialog.addButtonWithTitle('Cancel');
  if(Number(dialog.runModal())!==1000) return;
  const service=String(choice.titleOfSelectedItem());
  const key=String(secret.stringValue()).trim();
  const input=String(text.stringValue()).trim();
  if(resume && !input) return sketch.UI.alert('Pixel Media','Enter a receipt.');
  const fiber=require('sketch/async').createFiber();
  const fetcher=(url,options)=>fetch(url,options);
  const io={fetch:fetcher,wait:ms=>new Promise(resolve=>setTimeout(resolve,ms)),
    uuid:()=>String(NSUUID.UUID().UUIDString()),
    remember:id=>settings.setSettingForKey('pixelLastImage',{service,id})};
  sketch.UI.message('Pixel Media • Requesting image…');
  generateImage({service,key,reference:ref?String(ref.stringValue()).trim():'',upscale:!resume&&String(frame.titleOfSelectedItem())==='Upscale to 4 MP',prompt:input,receipt:resume?input:null,ratio:String(frame.titleOfSelectedItem()),approved:true},io)
    .then(result=>getImage(result.url,fetcher))
    .then(file=>{
      const current=sketch.getSelectedDocument();
      if(!current || current.id!==doc.id || current.selectedPage.id!==page.id) throw Error('Return to the original page and resume.');
      const image=NSImage.alloc().initWithData(file.bytes.toNSData());
      if(!image) throw Error('Sketch could not decode the image.');
      const layer=new sketch.Image({image,name:service+' image',parent:page});
      layer.resizeToOriginalSize();
      const selected=doc.selectedLayers.layers;
      if(selected.length && selected[0].parent.id===page.id && selected[0].id!==layer.id){
        const f=selected[0].frame;
        layer.frame.x=f.x+f.width+32;
        layer.frame.y=f.y;
      }
      doc.selectedLayers.clear();
      layer.selected=true;
      doc.centerOnLayer(layer);
      sketch.UI.message('Pixel Media • Image inserted');
    })
    .catch(e=>sketch.UI.alert('Pixel Media',e.message || 'Check activity before retrying.'))
    .then(()=>fiber.cleanup(),()=>fiber.cleanup());
}
