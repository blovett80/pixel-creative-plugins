import {h,ref,onMounted,onBeforeUnmount,resolveComponent} from 'vue';
import {useApi} from '@directus/extensions-sdk';
import {mount} from './panel.js';

const page={
  setup(){
    const host=ref(null),api=useApi();
    let dispose;
    onMounted(()=>{
      dispose=mount(host.value,
        async body=>(await api.post('/pixel-media/image',body)).data,
        async file=>{
          const data=new FormData();
          data.append('file',file);
          await api.post('/files',data);
        });
    });
    onBeforeUnmount(()=>dispose?.());
    return ()=>h(resolveComponent('private-view'),{title:'Pixel Media'},{
      default:()=>h('div',{ref:host})
    });
  }
};
export default {id:'pixel-media',name:'Pixel Media',icon:'photo',routes:[{path:'',component:page}]};
