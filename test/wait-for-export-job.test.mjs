import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForExportJob } from '../scripts/wait-for-export-job.mjs';

test('export poll awaits async snapshots and returns only the requested terminal job', async () => {
  let calls = 0;
  const terminal = { id: 7, finished: true, result: { bytes: 123, frames: 12 } };
  const actual = await waitForExportJob(async () => {
    calls++;
    return [{ id: 9, finished: true }, calls < 3 ? { id: 7, finished: false, result: null } : terminal];
  }, 7, { interval: 1, timeout: 1000 });
  assert.equal(calls, 3);
  assert.equal(actual, terminal);
});

test('export poll returns terminal failure for caller to reject', async () => {
  const failed = { id: 1, finished: true, result: { error: 'encoder failed' } };
  assert.equal(await waitForExportJob(async () => [failed], 1), failed);
});

test('export poll fails closed if the job never completes or the API rejects', async () => {
  await assert.rejects(waitForExportJob(async () => [{ id: 1, finished: false, done: 6 }], 1, { interval: 1, timeout: 15 }), /timed out/);
  await assert.rejects(waitForExportJob(async () => { throw new Error('API failed'); }, 1), /API failed/);
});
