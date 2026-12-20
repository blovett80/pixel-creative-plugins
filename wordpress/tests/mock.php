<?php
add_filter('pre_http_request',function($pre,$args,$url){
 $external = strpos($url,'https://im.runware.ai/image/')===0;
 if (!$external && strpos($url,'https://pixel')!==0) return $pre;
 $router = strpos($url,'pixelrouter.ai')!==false;
 $key=$args['headers']['Authorization']??'';
 $body=json_decode($args['body']??'',true);
 $live=$key==='Bearer pr_live_'.str_repeat('a',64);
 if($external || strpos($url,'/media/')!==false){
    if($key || $args['redirection']!==0) return new WP_Error('key_leak');
    copy(__DIR__.'/test.jpg',$args['filename']);
    $r=[];
 }else{
    if (!$live && $key!==($router?'Bearer pr_test_'.str_repeat('a',48):'Bearer wp-test')) return new WP_Error('key');
    if (strpos($url,'/quotes')!==false) {
       $r=['type'=>'image','model'=>'pruna/p-image','cost_usd'=>$body['prompt']==='over'?1:0];
    } elseif($args['method']==='POST'){
       if(empty($args['headers']['Idempotency-Key']) || $body['prompt']!=='cup' || ($router && $body['model']!=='pruna/p-image')) return new WP_Error('bad');
       $r=[$router?'id':'jobId'=>'test123'];
    } else {
       $r=['status'=>'completed','id'=>'test123','type'=>'image','output'=>$router?($live?'https://im.runware.ai/image/test.jpg':'/media/test.jpg'):['images'=>['https://pixeldojo.ai/media/test.jpg']]];
    }
 }
 return ['response'=>['code'=>200,'message'=>'OK'],'headers'=>[],'body'=>json_encode($r+['sandbox'=>!$live]),'cookies'=>[]];
},999,3);
