import {upload} from '@canva/asset';
import {addElementAtPoint} from '@canva/design';
import {mount} from './panel';
mount(async data=>{
 const url='data:'+data.mime+';base64,'+data.base64;
 const asset=await upload({type:'image',name:'Pixel Media',url,thumbnailUrl:url,mimeType:data.mime,aiDisclosure:'app_generated'});
 await asset.whenUploaded();
 await addElementAtPoint({type:'image',ref:asset.ref,altText:undefined});
});
