<?php
add_filter('pre_http_request',function($pre,$args,$url){
 if (strpos($url,'https://pixel')!==0) return $pre;
 $router = strpos($url,'pixelrouter.ai')!==false;
 $key=$args['headers']['Authorization']??'';
 $body=json_decode($args['body']??'',true);
 if(strpos($url,'/media/')!==false){
    if($key) return new WP_Error('key_leak');
    copy(__DIR__.'/test.jpg',$args['filename']);
    $r=[];
 }else{
    if ($key!==($router?'Bearer pr_test_'.str_repeat('a',48):'Bearer wp-test')) return new WP_Error('key');
    if (strpos($url,'/quotes')!==false) {
       $r=['type'=>'image','model'=>'pruna/p-image','cost_usd'=>$body['prompt']==='over'?1:0];
    } elseif($args['method']==='POST'){
       if(empty($args['headers']['Idempotency-Key']) || $body['prompt']!=='cup' || ($router && $body['model']!=='pruna/p-image')) return new WP_Error('bad');
       $r=[$router?'id':'jobId'=>'test123'];
    } else {
       $r=['status'=>'completed','id'=>'test123','type'=>'image','output'=>$router?'/media/test.jpg':['images'=>['https://pixeldojo.ai/media/test.jpg']]];
    }
 }
 return ['response'=>['code'=>200,'message'=>'OK'],'headers'=>[],'body'=>json_encode($r+['sandbox'=>true]),'cookies'=>[]];
},999,3);
