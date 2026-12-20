import React from 'react';
import {useFetchClient} from '@strapi/strapi/admin';
import {mount} from './panel';

function PixelPanel() {
  const host=React.useRef(null);
  const {post}=useFetchClient();
  React.useEffect(()=>mount(host.current,
    async body=>(await post('/pixel-media/image',body)).data,
    async file=>{
      const data=new FormData();
      data.append('files',file);
      await post('/upload',data);
    }
  ),[]);
  return React.createElement('div',{ref:host});
}

export default {
  register(app) {
    app.addMenuLink({
      to:'plugins/pixel-media',
      icon:()=>React.createElement('span',null,'◆'),
      intlLabel:{id:'pixel-media.name',defaultMessage:'Pixel Media'},
      Component:async()=>({default:PixelPanel}),
      permissions:[]
    });
    app.registerPlugin({id:'pixel-media',name:'Pixel Media'});
  }
};
