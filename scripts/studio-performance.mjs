// Broad CI safety ceilings, not promises about actual customer devices.
export const budgets = Object.freeze({
  pageMs: 15000, prepareMs: 60000, readyMs: 90000,
  preparedBytes: 256 * 1024 * 1024,
  responseBodyBytes: 256 * 1024 * 1024
});
export function performanceFailures(sample) {
  const errors=[];
  for (const [key,max] of Object.entries(budgets)) {
    const value=sample[key];
    if (value===null && ['preparedBytes','responseBodyBytes'].includes(key)) continue;
    if (!Number.isFinite(value) || value<0 || value>max)
      errors.push(key+': '+String(value)+' exceeds valid CI budget 0–'+max);
  }
  return errors;
}
