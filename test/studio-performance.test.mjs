import test from 'node:test';
import assert from 'node:assert/strict';
import {budgets,performanceFailures} from '../scripts/studio-performance.mjs';
test('CI startup and asset budgets report overrun and invalid measurements',()=>{
  const good={pageMs:200,prepareMs:2000,readyMs:5000,preparedBytes:100000000,responseBodyBytes:90000000};
  assert.deepEqual(performanceFailures(good),[]);
  assert.equal(performanceFailures({...good,readyMs:budgets.readyMs+1}).length,1);
  assert.equal(performanceFailures({...good,pageMs:NaN,prepareMs:-1}).length,2);
  assert.deepEqual(performanceFailures({...good,preparedBytes:null,responseBodyBytes:null}),[]);
});
