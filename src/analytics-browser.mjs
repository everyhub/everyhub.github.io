import { measurementId, consentKey, safeAnalyticsLocation, selectionEvent } from './analytics-policy.mjs';

const button = document.querySelector('[data-analytics-consent]');
const status = document.querySelector('[data-analytics-status]');
const disabledKey = 'ga-disable-' + measurementId;
const pageLocation = safeAnalyticsLocation(location.href);
let started = false;
let enabled = false;
let available = Boolean(pageLocation) && !navigator.webdriver;
function readChoice() {
  try { return localStorage.getItem(consentKey) === 'yes'; }
  catch { available = false; return false; }
}
function show() {
  if (!button || !status) return;
  button.disabled = !available;
  button.setAttribute('aria-pressed', String(enabled));
  button.textContent = enabled ? '방문 통계 수집 끄기' : '방문 통계 수집 허용';
  status.textContent = !available ? '이 환경에서는 통계를 수집하지 않습니다.' : enabled ? '허용됨' : '수집하지 않음';
}
function gtag() { window.dataLayer.push(arguments); }
function start() {
  if (started || !available || !enabled) return;
  started = true;
  window[disabledKey] = false;
  window.dataLayer = window.dataLayer || [];
  const consent = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' };
  gtag('consent', 'default', consent);
  gtag('js', new Date());
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch {}
  gtag('config', measurementId, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: pageLocation, page_referrer: referrer
  });
  gtag('event', 'page_view', { send_to: measurementId, page_location: pageLocation, page_referrer: referrer });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
}
if (button && status) {
  enabled = available && readChoice();
  window[disabledKey] = !enabled;
  show();
  if (enabled) start();
  button.addEventListener('click', () => {
    if (!available) return;
    const next = !enabled;
    try { localStorage.setItem(consentKey, next ? 'yes' : 'no'); }
    catch { available = false; enabled = false; window[disabledKey] = true; show(); return; }
    enabled = next;
    window[disabledKey] = !enabled;
    if (!enabled && started) {
      // Reload into a clean document with no Google script; the disabled flag is set first.
      location.reload();
      return;
    }
    show();
    if (enabled) start();
  });
  window.addEventListener('storage', event => {
    if (event.key !== consentKey && event.key !== null) return;
    if (enabled && !readChoice()) {
      window[disabledKey] = true;
      enabled = false;
      location.reload();
    }
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted || !enabled || !started || !readChoice()) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    const selected = selectionEvent(link.href);
    if (selected) gtag('event', selected.name, { send_to: measurementId, tool_id: selected.id, page_location: pageLocation });
  });
}
