const handle=require('./service.cjs');
module.exports={id:'pixel-media',handler(router){
  router.post('/image',async(req,res)=>{
    if(!req.accountability?.user || !req.accountability?.app) return res.sendStatus(403);
    res.set('Cache-Control','no-store');
    return res.json(await handle(req.body));
  });
}};
