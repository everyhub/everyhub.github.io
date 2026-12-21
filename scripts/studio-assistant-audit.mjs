import assert from 'node:assert/strict';
// Playwright evaluate() has no timeout option. Bound every direct editor probe
// and the complete helper acceptance; never retry an uncertain mutation.
function within(promise,ms,label){
  let timer;
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' exceeded '+ms+'ms')),ms);})]).finally(()=>clearTimeout(timer));
}
export async function verifyStudioAssistant(args){
  return within(verifyAssistant(args),180000,args.app.id+' assistant acceptance');
}
async function verifyAssistant({app,page,child}){
  const phase=label=>console.log('Studio assistant phase: '+app.id+' / '+label);
  const probe=(fn,label)=>within(child.evaluate(fn),20000,app.id+' / '+label);
  phase('open and context');
  // Opening the helper must not resize or move the GPU canvas in document coordinates.
  const geometry=()=>page.locator('[data-studio-frame]').evaluate(n=>{const r=n.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height};});
  const initialGeometry=await geometry();
  const panel=page.locator('[data-studio-assistant-panel]'),toggle=page.locator('[data-studio-assistant-toggle]');
  if(!await toggle.count())return; // Only for the pre-feature production baseline; caller separately checks candidate markup.
  if(app.id==='effectcraft'){
    assert.ok(!await child.getByText('The graphics device was lost',{exact:true}).isVisible(),'EffectCraft device lost before assistant opened');
    phase('direct inspect before opening assistant');
    const initial=await probe(()=>effectcraft.inspect(),'inspect before assistant opens');
    assert.ok(Array.isArray(initial.selectedLayers),'EffectCraft pre-open inspect did not return selectedLayers');
  }
  await toggle.click();
  await panel.waitFor({state:'visible'});
  const openedGeometry=await geometry();
  for(const key of ['x','y','w','h'])assert.ok(Math.abs(initialGeometry[key]-openedGeometry[key])<=1,app.id+': assistant moved editor '+key);
  phase('panel geometry stable');
  if(app.id==='effectcraft'){
    phase('direct inspect with panel open before bridge request');
    assert.equal(await panel.getAttribute('data-assistant-connected'),'0','EffectCraft opening helper must not issue a command');
    assert.ok(!await child.getByText('The graphics device was lost',{exact:true}).isVisible(),'EffectCraft device lost after focus transfer without bridge request');
    const focused=await probe(()=>effectcraft.inspect(),'inspect with helper open before bridge request');
    assert.ok(Array.isArray(focused.selectedLayers));
    phase('transport-only handshake and rejected no-op (no editor API)');
    const transport=await page.evaluate(()=>new Promise((resolve,reject)=>{
      const channel=new MessageChannel();const port=channel.port1;
      const cleanup=()=>{clearTimeout(timer);port.postMessage({type:'close'});port.close();};
      const timer=setTimeout(()=>{cleanup();reject(Error('EffectCraft transport-only timeout'));},3000);
      port.onmessage=({data})=>{cleanup();resolve(data);};
      document.querySelector('[data-studio-frame]').contentWindow.postMessage({type:'everyhub-studio-assistant-v1'},'*',[channel.port2]);
      port.postMessage({id:1,type:'diagnostic-noop'});
    }));
    assert.deepEqual(transport,{id:1,ok:false,done:0});
    assert.ok(!await child.getByText('The graphics device was lost',{exact:true}).isVisible(),'EffectCraft device lost on transport-only no-op');
    const afterTransport=await probe(()=>effectcraft.inspect(),'inspect after transport-only no-op');
    assert.ok(Array.isArray(afterTransport.selectedLayers));
    phase('explicit context via message channel, next editor frame');
    await panel.locator('[data-assistant-refresh]').click();
  }
  await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
  if(app.id==='effectcraft'){
    const lost=await child.getByText('The graphics device was lost',{exact:true}).isVisible();
    assert.ok(!lost,'EffectCraft graphics device lost during assistant context; preserve project and diagnose GPU');
    assert.equal(await panel.getAttribute('data-assistant-ready'),'true','EffectCraft assistant context unavailable');
  }
  const input=panel.locator('[data-assistant-input]'),analyze=panel.locator('[data-assistant-analyze]'),apply=panel.locator('[data-assistant-apply]');
  const status=panel.locator('[data-assistant-status]');
  const parse=async text=>{await input.fill(text);await analyze.click();};
  await parse('지원하지 않는 임의 명령');assert.ok(await apply.isDisabled());
  const manual=['photocraft','pdfcraft','designcraft'].includes(app.id);
  if(manual){
    await parse('실행 취소');assert.ok(await apply.isDisabled());assert.match(await status.textContent(),/직접 작업 안내/);
  }else{
    const run=async text=>{
      phase('apply '+text);
      await parse(text);assert.ok(await apply.isEnabled(),app.id+': command not ready: '+await status.textContent());
      await apply.click();
      await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
      assert.match(await status.textContent(),/개 작업 적용 완료/,app.id+' assistant: '+await status.textContent());
    };
    if(app.id==='vectorcraft'){
      const count=()=>child.evaluate(async()=> (await vectorcraft.docInspect({limit:1,depth:0,childLimit:1})).objects);
      const before=await count();
      await run('사각형 80x45');assert.equal(await count(),before+1);
      const inspect=()=>child.evaluate(()=>vectorcraft.docInspect({limit:1,depth:0,childLimit:1}));
      assert.ok((await inspect()).selection.length>0,'New rectangle must be selected');
      const start=(await inspect()).selectionBounds;
      assert.ok(await panel.locator('[data-assistant-example]').filter({hasText:'선택한 도형 오른쪽'}).count());
      await run('선택한 도형 오른쪽으로 20 이동');assert.ok(Math.abs((await inspect()).selectionBounds.x-start.x-20)<.01);
      await run('선택한 도형 시계 방향 90도 회전');assert.ok(Math.abs((await inspect()).selectionBounds.width-start.height)<.01);
      await run('선택한 도형 150% 크기 변경');assert.ok(Math.abs((await inspect()).selectionBounds.width-start.height*1.5)<.01);
      await run('실행 취소; 실행 취소; 실행 취소; 실행 취소');assert.equal(await count(),before);
      await run('다시 실행');assert.equal(await count(),before+1);await run('실행 취소');assert.equal(await count(),before);
    }else if(app.id==='lightcraft'){
      const value=()=>child.evaluate(async()=>JSON.parse(await lightcraft.command('photo.inspect','{}')).develop.light.exposure);
      const before=await value();await run('노출 0.3');assert.ok(Math.abs(await value()-.3)<.001);
      await run('실행 취소');assert.ok(Math.abs(await value()-before)<.001);
      await run('다시 실행');assert.ok(Math.abs(await value()-.3)<.001);await run('실행 취소');
    }else if(app.id==='filmcraft'){
      await child.evaluate(()=>filmcraft.execute('edit.selectAll',{}));
      await panel.locator('[data-assistant-refresh]').click();
      await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
      assert.ok(Number(await panel.getAttribute('data-assistant-selected'))>0);
      assert.ok(await panel.locator('[data-assistant-example]').filter({hasText:'선택한 클립 속도 150%'}).count());
      const history=()=>child.evaluate(()=>filmcraft.execute('history.list',{}));
      const previous=await history();await run('선택한 클립 속도 150% 설정');
      assert.ok((await history()).undo.length>previous.undo.length,'Speed did not create an edit');
      await run('실행 취소');await run('다시 실행');await run('실행 취소');
    }else if(app.id==='effectcraft'){
      const selected=()=>probe(async()=> (await effectcraft.inspect()).selectedLayers,'inspect selected layers');
      phase('inspect initial selected layers');
      const previous=await selected();await run('단색 레이어 120x80 #3366cc');
      assert.notDeepEqual(await selected(),previous,'Solid did not change layer selection');
      assert.ok((await selected()).length>0);assert.ok(await panel.locator('[data-assistant-example]').filter({hasText:'좌우 반전'}).count());
      await run('선택한 레이어 좌우 반전');await run('실행 취소');await run('실행 취소');await run('다시 실행');await run('실행 취소');
    }
  }
  phase('close and release');
  await toggle.click();assert.ok(await panel.isHidden());assert.equal(await input.inputValue(),'');
  assert.equal(await panel.getAttribute('data-assistant-connected'),'0');
  // Forced-GC samples are Chromium JS heap, not total process/WASM/GPU memory.
  const cdp=await page.context().newCDPSession(page);
  const sample=async()=>{await cdp.send('HeapProfiler.collectGarbage');return (await cdp.send('Runtime.getHeapUsage')).usedSize;};
  phase('heap before repeated open/close');
  const beforeHeap=await sample(),workerCount=page.workers().length;
  // Repeated opening/closing exercises release of the single port and bounded DOM.
  for(let i=0;i<8;i++){
    await toggle.click();
    if(app.id==='effectcraft')await panel.locator('[data-assistant-refresh]').click();
    await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
    if(app.id==='effectcraft')assert.equal(await panel.getAttribute('data-assistant-ready'),'true','EffectCraft repeated context unavailable');
    assert.ok((await panel.locator('[data-assistant-example]').count())<=8);
    assert.equal(await panel.getAttribute('data-assistant-pending'),'0');
    await toggle.click();assert.ok(await panel.isHidden());
    assert.equal(await input.inputValue(),'');
    assert.equal(await panel.locator('[data-assistant-preview] li').count(),0);
    assert.equal(await panel.getAttribute('data-assistant-connected'),'0');
  }
  phase('heap after repeated open/close');
  const afterHeap=await sample();await cdp.detach();
  assert.equal(page.workers().length,workerCount,'Assistant introduced a persistent worker');
  assert.ok(afterHeap-beforeHeap<=8*1024*1024,'Repeated helper open/close retained excessive Chromium JS heap');
  console.log('Studio local assistant offline PASS: '+JSON.stringify({editor:app.id,mode:manual?'guided':'command',cycles:9,model:false,external:false,beforeHeap,afterHeap,heapDelta:afterHeap-beforeHeap,workers:workerCount}));
}
