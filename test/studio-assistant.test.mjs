import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {parsePlan,validAction,suggestions,automaticApps} from '../src/studio-command-core.mjs';
import {assistantBridgeScript} from '../src/studio-assistant-bridge.mjs';
import {performance} from 'node:perf_hooks';
import {spawnSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
test('bounded Korean natural language and all-or-nothing parsing',()=>{
  assert.deepEqual(parsePlan('vectorcraft','사각형 80×45 만들어줘; 실행 취소').steps,[{id:'rectangle',args:{width:80,height:45}},{id:'undo',args:{}}]);
  assert.deepEqual(parsePlan('vectorcraft','선택한 도형 오른쪽으로 20 이동').steps[0],{id:'move',args:{dx:20,dy:0}});
  assert.equal(parsePlan('lightcraft','노출 -0.5 EV로 설정해줘').steps[0].args.value,-.5);
  assert.equal(parsePlan('filmcraft','선택한 클립 속도 150% 설정').steps[0].args.percent,150);
  assert.equal(parsePlan('effectcraft','단색 레이어 120x80 #3366cc').steps[0].args.color,'#3366cc');
  for(const x of ['사각형 9999x9999','사각형 10x10; 삭제','실행 취소 하지 마','실행 취소;','a'.repeat(241),'실행 취소;실행 취소;실행 취소;실행 취소;실행 취소'])assert.equal(parsePlan('vectorcraft',x).ok,false,x);
  assert.equal(validAction('vectorcraft',{id:'file.save',args:{}}),false);
  assert.equal(validAction('vectorcraft',{id:'rectangle',args:{width:80,height:45,path:'https://example.com'}}),false);
  assert.equal(validAction('vectorcraft',{id:'rectangle',args:{width:Infinity,height:45}}),false);
  assert.equal(validAction('photocraft',{id:'undo',args:{}}),false);
  assert.equal(validAction('lightcraft',{id:'exposure',args:{value:NaN}}),false);
  for(const app of ['photocraft','pdfcraft','designcraft'])for(const s of suggestions(app))assert.equal(parsePlan(app,s).manual,true);
  for(const app of automaticApps)for(const s of suggestions(app,{ready:true,selected:1}))assert.equal(parsePlan(app,s).ok,true,s);
  assert.ok(!suggestions('vectorcraft',{ready:true,selected:0}).some(x=>x.includes('선택한')));
  assert.ok(suggestions('vectorcraft',{ready:true,selected:1}).some(x=>x.includes('선택한')));
});
test('assistant payload budgets and bounded parser repeat workload',async()=>{
  const files=await Promise.all(['studio-command-core.mjs','studio-assistant-browser.mjs','studio-assistant-bridge.mjs'].map(name=>readFile(new URL('../src/'+name,import.meta.url))));
  const bytes=files.reduce((n,x)=>n+x.length,0);assert.ok(bytes<=32768,'Assistant source budget');
  assert.ok(Buffer.byteLength(assistantBridgeScript())<=8192,'Editor guard addition budget');
  const start=performance.now();
  for(let i=0;i<20000;i++)assert.ok(parsePlan('vectorcraft','사각형 80x45; 실행 취소').ok);
  const elapsed=performance.now()-start;
  console.log('Studio assistant parser benchmark '+JSON.stringify({bytes,bridgeBytes:Buffer.byteLength(assistantBridgeScript()),iterations:20000,elapsedMs:Math.round(elapsed),meanMs:elapsed/20000}));
  assert.ok(elapsed<5000,'Parser repeat workload exceeded lab budget');
});

test('serialized bridge rejects wrong source/origin and unlisted commands; closes and does not return selection IDs',async()=>{
  const events={},parent={},calls=[],replies=[];
  const w={parent,vectorcraft:{async docInspect(){return {selection:[17],objects:1,privateName:'do not transmit'};},async execute(id,args){calls.push({id,args});return {};}}};
  const ctx={window:w,parent,self:{origin:'null'},location:{pathname:'/studio-runtime/vectorcraft/1/editor.html',href:'https://example.com/studio-runtime/vectorcraft/1/editor.html'},URL,addEventListener:(name,fn)=>events[name]=fn};
  runInNewContext(assistantBridgeScript(),ctx);
  const port=()=>({closed:false,onmessage:null,postMessage(x){replies.push(JSON.parse(JSON.stringify(x)));},start(){},close(){this.closed=true;}});
  const send=(p,source=parent,origin='https://example.com')=>events.message({source,origin,data:{type:'everyhub-studio-assistant-v1'},ports:[p]});
  const bad=port();send(bad,{});assert.equal(bad.onmessage,null);send(bad,parent,'https://attacker.invalid');assert.equal(bad.onmessage,null);
  const p=port();send(p);
  await p.onmessage({data:{id:1,type:'context'}});
  assert.deepEqual(replies.pop(),{id:1,ok:true,state:{ready:true,selected:1,safe:true}});
  await p.onmessage({data:{id:2,type:'execute',steps:[{id:'file.open',args:{path:'secret'}}]}});
  assert.equal(replies.pop().ok,false);assert.equal(calls.length,0);
  await p.onmessage({data:{id:3,type:'execute',steps:[{id:'move',args:{dx:20,dy:0}}]}});
  assert.equal(replies.pop().ok,true);assert.equal(calls[0].id,'object.move');
  await p.onmessage({data:{type:'close'}});assert.equal(p.onmessage,null);assert.equal(p.closed,true);
  const next=port();send(next);events.pagehide();assert.equal(next.closed,true);
});
test('parser heap after repeated workload and forced garbage collection',()=>{
  const url=new URL('../src/studio-command-core.mjs',import.meta.url).href;
  const code='import {parsePlan} from '+JSON.stringify(url)+'; const run=()=>{for(let i=0;i<100000;i++) if(!parsePlan("vectorcraft","사각형 80x45; 실행 취소").ok)throw Error("parse");}; run(); global.gc(); const before=process.memoryUsage().heapUsed; run();global.gc();const after=process.memoryUsage().heapUsed;console.log(JSON.stringify({before,after,delta:after-before,iterations:100000}));if(after-before>2*1024*1024)process.exitCode=1;';
  const result=spawnSync(process.execPath,['--expose-gc','--input-type=module','-e',code],{encoding:'utf8',timeout:15000});
  console.log('Studio assistant parser heap '+result.stdout.trim());
  assert.equal(result.status,0,result.stderr);
});

// Real browser acceptance still must pass; this tests scheduling and cancellation, not GPU behavior.
test('EffectCraft bridge defers editor API to one frame and cancels pending work on close',async()=>{
  const events={},parent={},replies=[],frames=new Map();let next=0,inspections=0;
  const w={parent,effectcraft:{async inspect(){inspections++;return {activeComp:1,selectedLayers:[4]};}}};
  const ctx={window:w,parent,self:{origin:'null'},location:{pathname:'/studio-runtime/effectcraft/1/editor.html',href:'https://example.com/studio-runtime/effectcraft/1/editor.html'},URL,document:{getElementById:()=>null,body:{}},MutationObserver:class{observe(){}disconnect(){}},addEventListener:(name,fn)=>events[name]=fn,requestAnimationFrame(fn){frames.set(++next,fn);return next;},cancelAnimationFrame(id){frames.delete(id);}};
  runInNewContext(assistantBridgeScript(),ctx);
  const port=()=>({closed:false,onmessage:null,postMessage(x){replies.push(JSON.parse(JSON.stringify(x)));},start(){},close(){this.closed=true;}});
  const connect=p=>events.message({source:parent,origin:'https://example.com',data:{type:'everyhub-studio-assistant-v1'},ports:[p]});
  const p=port();connect(p);
  await p.onmessage({data:{id:1,type:'diagnostic-noop'}});assert.deepEqual(replies.pop(),{id:1,ok:false,done:0});assert.equal(frames.size,0);assert.equal(inspections,0);
  const pending=p.onmessage({data:{id:2,type:'context'}});assert.equal(frames.size,1);assert.equal(inspections,0);
  const [id,fn]=frames.entries().next().value;frames.delete(id);fn();await pending;
  assert.deepEqual(replies.pop(),{id:2,ok:true,state:{ready:true,selected:1,safe:true}});assert.equal(inspections,1);
  const cancelled=p.onmessage({data:{id:3,type:'context'}});assert.equal(frames.size,1);
  await p.onmessage({data:{type:'close'}});await cancelled;assert.equal(frames.size,0);assert.equal(inspections,1);assert.equal(p.closed,true);assert.equal(replies.length,0);
});

test('closed bridge cannot start a mutation after asynchronous preflight resolves',async()=>{
  const events={},parent={},replies=[];let release,mutations=0;
  const w={parent,vectorcraft:{docInspect:()=>new Promise(resolve=>{release=resolve;}),async execute(){mutations++;}}};
  const ctx={window:w,parent,self:{origin:'null'},location:{pathname:'/studio-runtime/vectorcraft/1/editor.html',href:'https://example.com/studio-runtime/vectorcraft/1/editor.html'},URL,addEventListener:(name,fn)=>events[name]=fn};
  runInNewContext(assistantBridgeScript(),ctx);
  const p={onmessage:null,postMessage(x){replies.push(x);},start(){},close(){}};
  events.message({source:parent,origin:'https://example.com',data:{type:'everyhub-studio-assistant-v1'},ports:[p]});
  const pending=p.onmessage({data:{id:1,type:'execute',steps:[{id:'rectangle',args:{width:80,height:45}}]}});
  await p.onmessage({data:{type:'close'}});release({selection:[]});await pending;
  assert.equal(mutations,0);assert.equal(replies.length,0);
});
test('EffectCraft device loss while native request is pending is reported immediately and observer released',async()=>{
  const events={},parent={},replies=[];let lost=false,notify,frame,release,disconnected=0,closed=false;
  const w={parent,effectcraft:{inspect:()=>new Promise(resolve=>{release=resolve;})}};
  const ctx={window:w,parent,self:{origin:'null'},location:{pathname:'/studio-runtime/effectcraft/1/editor.html',href:'https://example.com/studio-runtime/effectcraft/1/editor.html'},URL,document:{getElementById:()=>lost?{}:null,body:{}},MutationObserver:class{constructor(fn){notify=fn;}observe(){}disconnect(){disconnected++;}},addEventListener:(name,fn)=>events[name]=fn,requestAnimationFrame(fn){frame=fn;return 1;},cancelAnimationFrame(){}};
  runInNewContext(assistantBridgeScript(),ctx);
  const p={onmessage:null,postMessage(x){replies.push(JSON.parse(JSON.stringify(x)));},start(){},close(){closed=true;}};
  events.message({source:parent,origin:'https://example.com',data:{type:'everyhub-studio-assistant-v1'},ports:[p]});
  const pending=p.onmessage({data:{id:1,type:'context'}});frame();await Promise.resolve();
  lost=true;notify();assert.deepEqual(replies,[{id:1,ok:false,done:0,deviceLost:true}]);assert.ok(closed);assert.equal(disconnected,1);
  release({activeComp:1,selectedLayers:[]});await pending;assert.equal(replies.length,1);
});
