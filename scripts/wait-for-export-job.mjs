import { setTimeout as sleep } from 'node:timers/promises';

// Poll in Node, not in the page's waitForFunction: the command API is asynchronous.
// Return the exact terminal snapshot so a second read cannot disagree with the predicate.
export async function waitForExportJob(readJobs, jobId, { timeout = 180000, interval = 250 } = {}) {
  const deadline = performance.now() + timeout;
  let last;
  do {
    const jobs = await readJobs();
    if (!Array.isArray(jobs)) throw new Error('Invalid FilmCraft job list');
    last = jobs.find(job => job.id === jobId);
    if (last?.finished === true) return last;
    const remaining = deadline - performance.now();
    if (remaining <= 0) break;
    await sleep(Math.min(interval, remaining));
  } while (performance.now() < deadline);
  throw new Error('FilmCraft export timed out: ' + JSON.stringify({ jobId, last }));
}
