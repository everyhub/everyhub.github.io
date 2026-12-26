import { analyticsOrigin, consentKey, measurementId, analyticsPreference } from './analytics-policy.mjs';

// Settings are local only; no Google tag on the privacy page.
const status = document.querySelector('[data-analytics-status]');
const toggle = document.querySelector('[data-analytics-toggle]');
const url = new URL(location.href);
let available = url.origin === analyticsOrigin && /^\/privacy\/(?:index\.html)?$/.test(url.pathname) && !url.search && !url.hash && !navigator.webdriver;
let enabled = false;
function show() {
  try {
    if (available) localStorage.getItem(consentKey);
  } catch { available = false; }
  const blockedByBrowser = navigator.globalPrivacyControl === true || ['1', 'yes'].includes(navigator.doNotTrack);
  enabled = available && !blockedByBrowser && analyticsPreference(localStorage, navigator);
  window['ga-disable-' + measurementId] = true;
  toggle.disabled = !available || blockedByBrowser;
  toggle.setAttribute('aria-checked', String(enabled));
  status.textContent = !available ? '설정 사용 불가' : blockedByBrowser ? '브라우저의 개인정보 보호 설정에 따라 수집 중지' : enabled ? '수집 중' : '수집 중지';
}
if (status && toggle) {
  toggle.addEventListener('click', () => {
    if (toggle.disabled) return;
    try { localStorage.setItem(consentKey, enabled ? 'no' : 'yes'); }
    catch { available = false; }
    show();
  });
  window.addEventListener('storage', event => {
    if (event.key === consentKey || event.key === null) show();
  });
  window.addEventListener('pageshow', show);
  show();
}
