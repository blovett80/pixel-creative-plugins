// Shared source, bundled into each host by build.mjs.
async function generateImage(opts, io) {
  const { service, prompt, ratio, key, receipt } = opts;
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
    if (!prompt.trim() || !['16:9','9:16','1:1'].includes(ratio)) throw Error('Enter a prompt and choose a frame.');
    if (!sandbox && opts.approved!==true) throw Error('Confirm the paid request.');
    const body={prompt:prompt.trim(),aspect_ratio:ratio};
    if (router) {
      Object.assign(body,{type:'image',model:'auto',max_cost:0.25});
      for (let n=0;n<2;n++) {
        const q=await api('quotes',body);
        if (q.type!=='image'|| !/^[\w.-]+\/[\w.-]+$/.test(q.model) ||
            (n===1 && q.model!==body.model) || !Number.isFinite(q.cost_usd) ||
            q.cost_usd<0 || q.cost_usd>body.max_cost) throw Error('Unexpected quote or cost above the limit.');
        body.model=q.model;
        body.max_cost=q.cost_usd || Math.min(body.max_cost,0.000001);
      }
    }
    row=await api(router?'generations':'models/p-image/run',body,true);
    id=router?row.id:row.jobId;
    if (!valid(id)) throw Error('Missing job ID. Check activity before submitting again.');
    io.remember(id);
  }
  if (!valid(id)) throw Error('Invalid job ID.');
  for (let attempt=0;attempt<91;attempt++) {
    if (row) {
      const current=router?row.id:row.jobId;
      if ((current && current!==id) || (router && (!current || row.type!=='image'))) throw Error('Unexpected result.');
      if (['failed','cancelled','canceled','expired'].includes(row.status)) throw Error('Job failed. Check provider activity.');
      if (row.status==='completed' && row.output) {
        let url=router?row.output:(row.output.images||[])[0];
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

async function getImage(url, transport) {
  const response=await transport(url,{method:'GET',credentials:'omit',redirect:'error'});
  if(response.status!==200) throw Error('Download failed. Resume using the job ID.');
  const bytes=await response.arrayBuffer();
  const b=new Uint8Array(bytes);
  if (b.length>32*1024*1024) throw Error('Image exceeds 32 MB.');
  if (b[0]===137 && b[1]===80 && b[2]===78 && b[3]===71) return {bytes,ext:'png'};
  if (b[0]===255 && b[1]===216 && b[2]===255) return {bytes,ext:'jpg'};
  if (b[0]===82 && b[1]===73 && b[8]===87 && b[9]===69) return {bytes,ext:'webp'};
  throw Error('Expected PNG, JPEG or WebP.');
}

export {generateImage,getImage};
