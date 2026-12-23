import { measurementId, consentKey, safeAnalyticsLocation, selectionEvent } from './analytics-policy.mjs';

const button = document.querySelector('[data-analytics-consent]');
const status = document.querySelector('[data-analytics-status]');
const banner = document.querySelector('[data-analytics-banner]');
const allow = document.querySelector('[data-analytics-allow]');
const deny = document.querySelector('[data-analytics-deny]');
const disabledKey = 'ga-disable-' + measurementId;
const pageLocation = safeAnalyticsLocation(location.href);
let started = false;
let enabled = false;
let available = Boolean(pageLocation) && !navigator.webdriver;
let choice = null;
function setBanner(open) {
  banner.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('analytics-banner-open', open);
}
function readChoice() {
  try {
    const value = localStorage.getItem(consentKey);
    return value === 'yes' || value === 'no' ? value : null;
  } catch { available = false; return null; }
}
function show() {
  if (!button || !status) return;
  button.disabled = !available;
  status.textContent = !available ? '방문 통계 수집: 사용 불가' : enabled ? '방문 통계 수집: 허용' : '방문 통계 수집: 수집 안 함';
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
if (button && status && banner && allow && deny) {
  choice = available ? readChoice() : null;
  enabled = available && choice === 'yes';
  window[disabledKey] = !enabled;
  show();
  setBanner(available && choice === null);
  if (enabled) start();
  function saveChoice(next) {
    if (!available) return;
    const wasEnabled = enabled;
    try { localStorage.setItem(consentKey, next); }
    catch {
      available = false; enabled = false; window[disabledKey] = true;
      setBanner(false); show();
      if (started) location.reload();
      return;
    }
    choice = next;
    enabled = next === 'yes';
    window[disabledKey] = !enabled;
    setBanner(false);
    show();
    if (wasEnabled && !enabled && started) {
      // Revoke before reloading into a document without the third-party tag.
      location.reload();
      return;
    }
    if (enabled) start();
  }
  button.addEventListener('click', () => {
    if (!available) return;
    const open = banner.hidden;
    setBanner(open);
    if (open) deny.focus();
  });
  allow.addEventListener('click', () => saveChoice('yes'));
  deny.addEventListener('click', () => saveChoice('no'));
  window.addEventListener('storage', event => {
    if (event.key !== consentKey && event.key !== null) return;
    if (!available) return;
    choice = readChoice();
    const next = available && choice === 'yes';
    if (enabled && !next) {
      window[disabledKey] = true;
      enabled = false;
      location.reload();
      return;
    }
    enabled = next;
    window[disabledKey] = !enabled;
    show();
    setBanner(available && choice === null);
    if (enabled) start();
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted || !enabled || !started || readChoice() !== 'yes') return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    const selected = selectionEvent(link.href);
    if (selected) gtag('event', selected.name, { send_to: measurementId, tool_id: selected.id, page_location: pageLocation });
  });
}
