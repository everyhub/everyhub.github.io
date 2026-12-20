import test from 'node:test';
import assert from 'node:assert/strict';
import {preparedSize,readExactAsset} from '../src/studio-memory.mjs';
test('asset inventory rejects invalid and excessive totals before allocation',()=>{
  assert.equal(preparedSize([{bytes:3},{bytes:4}],7),7);
  for(const assets of [[{bytes:3},{bytes:5}],[{bytes:-1}],[{}],[{bytes:Infinity}]]) assert.throws(()=>preparedSize(assets,7),/budget exceeded/);
});
test('streamed assets must have exactly the declared length',async()=>{
  assert.deepEqual(new Uint8Array(await readExactAsset(new Response(new Uint8Array([1,2,3])),3)),new Uint8Array([1,2,3]));
  await assert.rejects(readExactAsset(new Response('abcd'),3),/larger/);
  await assert.rejects(readExactAsset(new Response('ab'),3),/shorter/);
});
