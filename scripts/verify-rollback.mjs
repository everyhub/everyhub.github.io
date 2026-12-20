// Only a completed, successful main Pages run with a successful deploy and live audit is eligible.
export function verifyRollback({run,jobs,artifacts,mainSha,expectedMainSha,expectedSourceSha}) {
  if (!/^[a-f0-9]{40}$/.test(expectedMainSha) || mainSha!==expectedMainSha) throw Error('main changed');
  if (!/^[a-f0-9]{40}$/.test(expectedSourceSha) || expectedSourceSha===mainSha) throw Error('Invalid prior source SHA');
  if (run.path!=='.github/workflows/pages.yml' || run.head_branch!=='main' || run.head_sha!==expectedSourceSha ||
      !['push','workflow_dispatch','schedule'].includes(run.event) || run.status!=='completed' || run.conclusion!=='success')
    throw Error('Not a verified production Pages run');
  if (!jobs.some(j=>j.name==='deploy'&&j.conclusion==='success') ||
      !jobs.some(j=>j.name==='live-audit / production'&&j.conclusion==='success'))
    throw Error('Production deploy or live audit missing');
  const candidates=artifacts.filter(a=>a.name==='github-pages'&&!a.expired&&a.size_in_bytes>0);
  if(candidates.length!==1) throw Error('Known-good Pages artifact unavailable');
  return candidates[0].id;
}
