import test from 'node:test';
import assert from 'node:assert/strict';
import { recipe, applyEdits } from '../scripts/studio-source.mjs';
import { studioApps } from '../src/studio-config.mjs';
test('all studio source patches are pinned and fail on changed context',()=>{
  for(const app of studioApps){
    const r=recipe(app.id);
    assert.equal(r.version,app.version);
    assert.match(r.commit,/^[a-f0-9]{40}$/);
    assert.match(r.lock,/^[a-f0-9]{40}$/);
    assert.ok(r.files.length>=3);
    for(const f of r.files){assert.match(f.blob,/^[a-f0-9]{40}$/);assert.ok(f.edits.length);}
  }
  assert.equal(applyEdits('one two',[{before:'two',after:'three'}]),'one three');
  assert.throws(()=>applyEdits('one two two',[{before:'two',after:'three'}]),/context changed/);
});

test('VectorCraft release uses bounded Rust resources and avoids the expensive optional Binaryen pass', () => {
  const build = recipe('vectorcraft');
  assert.deepEqual(build.buildResources, { cargoJobs: 2, releaseLto: false, releaseCodegenUnits: 8 });
  const html = build.files.find(file => file.path === 'apps/vectorcraft-web/index.html');
  assert.equal(html.edits.length, 2);
  assert.ok(html.edits.every(edit => edit.before.includes('data-wasm-opt="z"') && edit.after.includes('data-wasm-opt="0"')));
});

test('EffectCraft compatibility uses the pinned native eframe GL backend, not an unused URL flag',()=>{
  const app=recipe('effectcraft').files.find(file=>file.path==='apps/effectcraft-web/src/app.rs');
  assert.equal(app.blob,'444b8c0cdced243780ef1d80f46267d40cd507fc');
  assert.ok(app.edits.some(edit=>edit.before.includes('eframe::WebOptions::default()')&&edit.after.includes('query_flag("webgl")')&&edit.after.includes('Backends::GL')));
});
