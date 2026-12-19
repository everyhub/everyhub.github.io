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
