import { automaticApps,parsePlan,describeAction,suggestions } from './studio-command-core.mjs';

export function createAssistant({app,frame,panel,toggle}){
  const input=panel.querySelector('[data-assistant-input]'), preview=panel.querySelector('[data-assistant-preview]'),
    status=panel.querySelector('[data-assistant-status]'), examples=panel.querySelector('[data-assistant-examples]'),
    apply=panel.querySelector('[data-assistant-apply]'), refresh=panel.querySelector('[data-assistant-refresh]'),
    analyze=panel.querySelector('[data-assistant-analyze]');
  const automatic=automaticApps.includes(app);
  let port=null,pending=null,next=0,plan=null,opened=false,disposed=false,uncertain=false,state={};
  const events=new AbortController();
  const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal});
  const message=text=>{status.textContent=text;};
  const busy=value=>{panel.dataset.assistantBusy=String(value);analyze.disabled=value;input.disabled=value;refresh.disabled=value||!automatic||uncertain;apply.disabled=value||uncertain||!plan||plan.manual||!state.ready;toggle.disabled=value;};
  function renderExamples(){
    examples.replaceChildren();
    for(const example of suggestions(app,state)){
      const button=document.createElement('button');button.type='button';button.textContent=example;
      button.dataset.assistantExample=example;examples.append(button);
    }
  }
  function clearPlan(){plan=null;preview.replaceChildren();apply.disabled=true;}
  function disposePort(){
    if(pending){clearTimeout(pending.timer);pending.reject(Error('Closed'));pending=null;}
    if(port){port.postMessage({type:'close'});port.onmessage=null;port.close();port=null;}
    panel.dataset.assistantPending='0';panel.dataset.assistantConnected='0';
  }
  function connect(){
    if(port)return;
    const channel=new MessageChannel();port=channel.port1;panel.dataset.assistantConnected='1';
    port.onmessage=({data})=>{
      if(!pending||data?.id!==pending.id||typeof data.ok!=='boolean')return;
      const p=pending;pending=null;clearTimeout(p.timer);panel.dataset.assistantPending='0';p.resolve(data);
    };
    frame.contentWindow.postMessage({type:'everyhub-studio-assistant-v1'},'*',[channel.port2]);
  }
  function request(type,extra={}){
    if(disposed||pending||uncertain)return Promise.reject(Error('Busy'));
    connect();
    return new Promise((resolve,reject)=>{
      const id=++next;
      const timer=setTimeout(()=>{
        if(!pending||pending.id!==id)return;
        pending=null;panel.dataset.assistantPending='0';
        // A timed-out mutation may still have applied; no retries or new mutations in this session.
        uncertain=true;disposePort();reject(Error('Timeout'));
      },15000);
      pending={id,timer,resolve,reject};panel.dataset.assistantPending='1';
      port.postMessage({id,type,...extra});
    });
  }
  function setState(s){
    state={ready:s?.ready===true,selected:Number.isInteger(s?.selected)&&s.selected>=0&&s.selected<=101?s.selected:0,safe:s?.safe===true};
    panel.dataset.assistantReady=String(state.ready);panel.dataset.assistantSelected=String(state.selected);
    renderExamples();
  }
  async function update(){
    if(!automatic||disposed||pending||uncertain)return;
    clearPlan();busy(true);
    try{
      const r=await request('context');if(disposed)return;
      setState(r.ok?r.state:{});
      if(r.deviceLost===true){uncertain=true;disposePort();message('그래픽 장치 연결이 끊어졌습니다. 편집기의 프로젝트 저장 안내를 이용하세요. 자동으로 다시 열지 않습니다.');return;}
      message(r.ok&&state.ready?(state.selected?'선택 '+state.selected+'개 · 추천 명령 갱신됨':'현재 작업에 맞는 명령을 선택하세요.'):'문서 또는 작업을 먼저 열고 선택 상태를 다시 확인하세요.');
    }catch{if(!disposed)message('상태 확인을 완료하지 못했습니다. 편집기에서 작업 상태를 확인하세요.');}
    finally{if(!disposed)busy(false);}
  }
  function parse(){
    clearPlan();const r=parsePlan(app,input.value);
    if(!r.ok){message(r.error);return;}
    plan=r;
    for(const step of r.steps){const li=document.createElement('li');li.textContent=step.manual?step.label+' — '+step.instruction:describeAction(step);preview.append(li);}
    message(r.manual?'직접 작업 안내입니다. 자동으로 실행하지 않습니다.':'미리보기 '+r.steps.length+'개 · 적용 버튼을 누를 때만 실행합니다.');
    busy(false);
  }
  listen(input,'input',()=>{clearPlan();message('입력을 분석하면 실행 전 작업 목록을 확인할 수 있습니다.');});
  listen(examples,'click',e=>{const button=e.target.closest('[data-assistant-example]');if(!button||pending)return;input.value=button.dataset.assistantExample;parse();});
  listen(analyze,'click',parse);listen(refresh,'click',update);
  listen(apply,'click',async()=>{
    if(!plan||plan.manual||pending||uncertain||!state.ready)return;
    const steps=plan.steps;clearPlan();busy(true);
    try{
      const r=await request('execute',{steps});if(disposed)return;
      if(r.ok){setState(r.state);message(r.done+'개 작업 적용 완료. 편집기에서 결과를 확인하세요.');}
      else{setState({});if(r.deviceLost===true){uncertain=true;disposePort();message('그래픽 장치 연결이 끊어졌습니다. 프로젝트를 저장하세요. 작업을 자동 재실행하지 않습니다.');}else message('작업 중단 · '+r.done+'개 명령 응답 완료. 편집기 상태를 직접 확인하고 필요하면 실행 취소하세요.');}
    }catch{if(!disposed)message('응답 시간 초과 또는 연결 종료. 일부 작업이 적용됐을 수 있으므로 자동 재실행하지 않습니다.');}
    finally{if(!disposed)busy(false);}
  });
  listen(toggle,'click',()=>{
    if(disposed||pending)return;
    opened=!opened;panel.hidden=!opened;toggle.setAttribute('aria-expanded',String(opened));
    if(opened){
      renderExamples();
      // Keep keyboard focus on the opener; users can tab to or select the input.
      // Do not force a second focus transfer while a graphics editor is active.
      if(app==='effectcraft'){setState({});message(uncertain?'편집기 상태를 확인하고 작업물을 저장하세요. 자동 재시도하지 않습니다.':'선택 상태 확인을 눌러 현재 레이어의 상태를 확인하세요.');}
      else if(automatic)update();
      else message('이 편집기는 저부하 직접 작업 안내를 제공합니다. 자동 조작은 지원하지 않습니다.');
    }
    else{input.value='';clearPlan();disposePort();setState({});message('');}
  });
  panel.dataset.assistantConnected='0';setState({});busy(false);
  return {dispose(){if(disposed)return;disposed=true;events.abort();disposePort();plan=null;state={};input.value='';preview.replaceChildren();examples.replaceChildren();status.textContent='';panel.hidden=true;panel.dataset.assistantReady='false';panel.dataset.assistantSelected='0';panel.dataset.assistantBusy='false';toggle.disabled=false;toggle.setAttribute('aria-expanded','false');}};
}
