import assert from 'node:assert/strict';
export async function verifyStudioAssistant({app,page,child}){
  const panel=page.locator('[data-studio-assistant-panel]'),toggle=page.locator('[data-studio-assistant-toggle]');
  if(!await toggle.count())return; // Only for the pre-feature production baseline; caller separately checks candidate markup.
  await toggle.click();
  await panel.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
  const input=panel.locator('[data-assistant-input]'),analyze=panel.locator('[data-assistant-analyze]'),apply=panel.locator('[data-assistant-apply]');
  const status=panel.locator('[data-assistant-status]');
  const parse=async text=>{await input.fill(text);await analyze.click();};
  await parse('지원하지 않는 임의 명령');assert.ok(await apply.isDisabled());
  const manual=['photocraft','pdfcraft','designcraft'].includes(app.id);
  if(manual){
    await parse('실행 취소');assert.ok(await apply.isDisabled());assert.match(await status.textContent(),/직접 작업 안내/);
  }else{
    const run=async text=>{
      await parse(text);assert.ok(await apply.isEnabled(),app.id+': command not ready: '+await status.textContent());
      await apply.click();
      await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
      assert.match(await status.textContent(),/개 작업 적용 완료/,app.id+' assistant: '+await status.textContent());
    };
    if(app.id==='vectorcraft'){
      const count=()=>child.evaluate(async()=> (await vectorcraft.docInspect({limit:1,depth:0,childLimit:1})).objects);
      const before=await count();
      await run('사각형 80x45');assert.equal(await count(),before+1);
      await run('실행 취소');assert.equal(await count(),before);
    }else if(app.id==='lightcraft'){
      const value=()=>child.evaluate(async()=>JSON.parse(await lightcraft.command('photo.inspect','{}')).develop.light.exposure);
      const before=await value();await run('노출 0.3');assert.ok(Math.abs(await value()-.3)<.001);
      await run('실행 취소');assert.ok(Math.abs(await value()-before)<.001);
    }else if(app.id==='filmcraft'){
      await child.evaluate(()=>filmcraft.execute('edit.selectAll',{}));
      await panel.locator('[data-assistant-refresh]').click();
      await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
      assert.ok(Number(await panel.getAttribute('data-assistant-selected'))>0);
      assert.ok(await panel.locator('[data-assistant-example]').filter({hasText:'선택한 클립 속도 150%'}).count());
      await run('선택한 클립 속도 150% 설정');await run('실행 취소');
    }else if(app.id==='effectcraft'){
      await run('단색 레이어 120x80 #3366cc');await run('실행 취소');
    }
  }
  await toggle.click();assert.ok(await panel.isHidden());assert.equal(await input.inputValue(),'');
  // Repeated opening/closing exercises release of the single port and bounded DOM.
  for(let i=0;i<3;i++){
    await toggle.click();
    await page.waitForFunction(()=>document.querySelector('[data-studio-assistant-panel]').dataset.assistantBusy==='false',null,{timeout:20000});
    assert.ok((await panel.locator('[data-assistant-example]').count())<=8);
    assert.equal(await panel.getAttribute('data-assistant-pending'),'0');
    await toggle.click();assert.ok(await panel.isHidden());
    assert.equal(await input.inputValue(),'');
    assert.equal(await panel.locator('[data-assistant-preview] li').count(),0);
  }
  console.log('Studio local assistant offline PASS: '+JSON.stringify({editor:app.id,mode:manual?'guided':'command',cycles:4,model:false,external:false}));
}
