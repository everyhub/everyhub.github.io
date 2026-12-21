import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseStudioRenderer, studioLaunchParams } from '../src/studio-graphics.mjs';
const choose = (adapter, options={}) => chooseStudioRenderer({supportsWebgl:true,gpu:{requestAdapter:async()=>adapter},...options});
test('normal studio launch retains confirmed hardware WebGPU', async()=>{
  assert.deepEqual(await choose({info:{isFallbackAdapter:false,description:'Hardware'}}),{mode:'webgpu',reason:'hardware'});
});
test('normal studio launch selects compatibility for software, missing or unconfirmed adapters', async()=>{
  for (const adapter of [{info:{isFallbackAdapter:true}}, {info:{isFallbackAdapter:false,architecture:'swiftshader'}},{isFallbackAdapter:true}])
    assert.deepEqual(await choose(adapter),{mode:'webgl2',reason:'software'});
  assert.deepEqual(await choose(null),{mode:'webgl2',reason:'unavailable'});
  assert.deepEqual(await choose({info:{}}),{mode:'webgl2',reason:'unconfirmed'});
  assert.deepEqual(await chooseStudioRenderer({supportsWebgl:true,gpu:{requestAdapter:()=>Promise.reject(Error('test'))}}),{mode:'webgl2',reason:'unavailable'});
  assert.deepEqual(await chooseStudioRenderer({supportsWebgl:true,gpu:{requestAdapter:()=>new Promise(()=>{})},timeoutMs:5}),{mode:'webgl2',reason:'unavailable'});
});
test('manual compatibility and native-only editors do not probe GPU', async()=>{
  const gpu={requestAdapter(){assert.fail('unexpected GPU probe');}};
  assert.deepEqual(await chooseStudioRenderer({supportsWebgl:true,explicitWebgl:true,gpu}),{mode:'webgl2',reason:'explicit'});
  assert.deepEqual(await chooseStudioRenderer({supportsWebgl:false,gpu}),{mode:'default',reason:'native'});
});

test('EffectCraft uses the pinned upstream storage and worker flags, not ignored legacy aliases',()=>{
  const params=studioLaunchParams('effectcraft',{compatibility:true});
  assert.deepEqual([...params],[['nosw',''],['storage','memory'],['noworkers',''],['nogpuworkers',''],['webgl','']]);
  assert.deepEqual([...studioLaunchParams('effectcraft')],[['nosw',''],['storage','memory'],['noworkers',''],['nogpuworkers','']]);
  assert.deepEqual([...studioLaunchParams('vectorcraft',{korean:true,compatibility:true})],[['nosw',''],['store','memory'],['workers','0'],['lang','ko'],['webgl','']]);
});
