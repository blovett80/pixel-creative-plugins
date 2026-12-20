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
