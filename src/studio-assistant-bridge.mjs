import { validAction } from './studio-command-core.mjs';

// This function is serialized into the existing CSP-hashed, opaque-origin editor document.
export function installAssistantBridge(validate){
  const app=location.pathname.split('/')[2];
  if(!['vectorcraft','filmcraft','lightcraft','effectcraft'].includes(app)||window.parent===window||self.origin!=='null')return;
  const hostOrigin=new URL(location.href).origin;
  let active=null, busy=false, selection=null, scheduled=null, observer=null;
  // The native EffectCraft API queues control work for its frame loop. Keep
  // the invocation out of the MessagePort task; one frame, no polling/retry.
  function frameTurn(){return new Promise(resolve=>{
    const frame=requestAnimationFrame(()=>{scheduled=null;resolve();});
    scheduled={frame,resolve};
  });}
  const unwrap=value=>{if(value?.ok===false||value?.error)throw Error('Command rejected');return value?.ok===true&&Object.hasOwn(value,'result')?value.result:value;};
  const api=()=>window[app];
  const deviceLost=()=>app==='effectcraft'&&!!document.getElementById('device-lost');
  async function state(){
    let data;
    if(app==='vectorcraft'){
      data=unwrap(await api().docInspect({limit:1,depth:0,childLimit:1}));
      if(!Array.isArray(data?.selection))throw Error('No document');
      return {ready:true,selected:data.selection.slice(0,101),safe:data.selection.length<=100};
    }
    if(app==='filmcraft'){
      data=unwrap(await api().uiInspect());
      return {ready:data?.activeSequence!=null&&!data.dialog&&!data.playback?.playing,selected:Array.isArray(data?.selection)?data.selection.slice(0,101):[],safe:Array.isArray(data?.selection)&&data.selection.length<=100};
    }
    if(app==='effectcraft'){
      if(deviceLost())throw Error('Graphics device lost');
      data=unwrap(await api().inspect());
      if(deviceLost())throw Error('Graphics device lost');
      return {ready:data?.activeComp!=null&&!data.dialog&&!data.playing,selected:Array.isArray(data?.selectedLayers)?data.selectedLayers.slice(0,101):[],safe:Array.isArray(data?.selectedLayers)&&data.selectedLayers.length<=100};
    }
    data=unwrap(JSON.parse(await api().command('photo.inspect','{}')));
    return {ready:!!data?.develop&&Number.isFinite(data?.width),selected:[],safe:true};
  }
  const summarize=s=>({ready:s.ready===true,selected:s.selected.length,safe:s.safe===true});
  async function execute(step,port){
    const {id,args}=step;
    const current=await state();
    if(active!==port)throw Error('Connection closed');
    if(!current.ready)throw Error('Editor not ready');
    if(['move','rotate','scale','speed','flip'].includes(id)){
      if(!current.safe||!current.selected.length||!selection||JSON.stringify(selection)!==JSON.stringify(current.selected))throw Error('Selection changed');
    }
    let name,params={};
    if(id==='undo'||id==='redo')name='edit.'+id;
    else if(id==='rectangle'){name='shape.rectangle';params={x:20,y:20,width:args.width,height:args.height};}
    else if(id==='move'){name='object.move';params={dx:args.dx,dy:args.dy};}
    else if(id==='rotate'){name='object.rotate';params={angle:args.angle};}
    else if(id==='scale'){name='object.scale';params={sx:args.percent,sy:args.percent};}
    else if(id==='speed'){name='clip.speedDuration';params={speed:args.percent,reverse:false,ripple:false};}
    else if(id==='exposure'){name='develop.set';params={values:{'light.exposure':args.value}};}
    else if(id==='flip'){name='layer.transform';params={op:'flipH'};}
    else if(id==='solid'){name='layer.newSolid';params={name:'EveryHub solid',width:args.width,height:args.height,color:args.color};}
    else throw Error('Unsupported command');
    if(app==='lightcraft')unwrap(JSON.parse(await api().command(name,JSON.stringify(params))));
    else unwrap(await api().execute(name,params));
  }
  function disconnect(port){
    if(active!==port)return;
    active=null;selection=null;port.onmessage=null;port.close();
    observer?.disconnect();observer=null;
    if(scheduled){const task=scheduled;scheduled=null;cancelAnimationFrame(task.frame);task.resolve();}
  }
  addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==hostOrigin||event.data?.type!=='everyhub-studio-assistant-v1'||Object.keys(event.data).length!==1||event.ports.length!==1)return;
    const port=event.ports[0];
    if(busy){port.close();return;}
    if(active)disconnect(active);
    active=port;
    port.onmessage=async({data})=>{
      if(active!==port)return;
      if(data?.type==='close'){disconnect(port);return;}
      if(busy||!data||!Number.isSafeInteger(data.id)||data.id<=0)return;
      const id=data.id;
      busy=true;
      let done=0;
      try{
        const context=data.type==='context'&&Object.keys(data).length===2;
        const mutation=data.type==='execute'&&Object.keys(data).length===3&&Array.isArray(data.steps)&&data.steps.length>0&&data.steps.length<=4&&data.steps.every(step=>validate(app,step));
        if(app==='effectcraft'&&(context||mutation)){
          if(deviceLost())throw Error('Graphics device lost');
          observer=new MutationObserver(()=>{
            if(active===port&&deviceLost()){
              port.postMessage({id,ok:false,done,deviceLost:true});disconnect(port);
            }
          });
          observer.observe(document.body,{childList:true});
          await frameTurn();if(active!==port)return;
        }
        if(context){
          const s=await state();
          if(active!==port)return;
          selection=s.safe?s.selected:null;
          port.postMessage({id,ok:true,state:summarize(s)});
        }else if(mutation){
          for(const step of data.steps){
            if(active!==port)break;
            await execute(step,port);done++;
            if(active!==port)break;
            const s=await state();selection=s.safe?s.selected:null;
          }
          if(active===port){const s=await state();selection=s.safe?s.selected:null;port.postMessage({id,ok:true,done,state:summarize(s)});}
        }else if(active===port)port.postMessage({id,ok:false,done:0});
      }catch{if(active===port)port.postMessage({id,ok:false,done,...(deviceLost()?{deviceLost:true}:{})});}
      finally{observer?.disconnect();observer=null;busy=false;}
    };
    port.start();
  });
  addEventListener('pagehide',()=>{if(active)disconnect(active);},{once:true});
}
export function assistantBridgeScript(){
  return ';('+installAssistantBridge.toString()+')('+validAction.toString()+');';
}
