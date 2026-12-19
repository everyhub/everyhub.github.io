import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyRollback} from '../scripts/verify-rollback.mjs';
test('rollback only allows a retained artifact from an audited main deployment',()=>{
  const a='a'.repeat(40), b='b'.repeat(40);
  const good={mainSha:a,expectedMainSha:a,expectedSourceSha:b,
    run:{path:'.github/workflows/pages.yml',head_branch:'main',head_sha:b,event:'push',status:'completed',conclusion:'success'},
    jobs:[{name:'deploy',conclusion:'success'},{name:'live-audit / production',conclusion:'success'}],
    artifacts:[{name:'github-pages',expired:false,size_in_bytes:123,id:99}]};
  assert.equal(verifyRollback(good),99);
  assert.throws(()=>verifyRollback({...good,mainSha:b}),/main changed/);
  assert.throws(()=>verifyRollback({...good,run:{...good.run,head_branch:'feature'}}),/verified production/);
  assert.throws(()=>verifyRollback({...good,jobs:[good.jobs[0]]}),/audit missing/);
  assert.throws(()=>verifyRollback({...good,artifacts:[]}),/unavailable/);
});
