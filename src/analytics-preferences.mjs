import { analyticsOrigin, consentKey, measurementId } from './analytics-policy.mjs';

// Local-only preference management, never loads a Google tag.
const status = document.querySelector('[data-analytics-status]');
const allow = document.querySelector('[data-analytics-allow]');
const deny = document.querySelector('[data-analytics-deny]');
const url = new URL(location.href);
let available = url.origin === analyticsOrigin && /^\/privacy\/(?:index\.html)?$/.test(url.pathname) && !url.search && !url.hash && !navigator.webdriver;
function choice() {
  try { return localStorage.getItem(consentKey) === 'yes'; }
  catch { available = false; return false; }
}
function show() {
  const enabled = available && choice();
  window['ga-disable-' + measurementId] = true;
  allow.disabled = !available;
  deny.disabled = !available;
  status.textContent = !available ? '방문 통계 설정: 사용 불가' : enabled ? '방문 통계 수집: 허용' : '방문 통계 수집: 수집 안 함';
}
if (status && allow && deny) {
  function save(value) {
    if (!available) return;
    try { localStorage.setItem(consentKey, value); }
    catch { available = false; }
    show();
  }
  allow.addEventListener('click', () => save('yes'));
  deny.addEventListener('click', () => save('no'));
  window.addEventListener('storage', event => {
    if (event.key === consentKey || event.key === null) show();
  });
  show();
}
