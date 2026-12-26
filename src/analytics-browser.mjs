import { measurementId, consentKey, analyticsPreference, safeAnalyticsLocation } from './analytics-policy.mjs';

const disabledKey = 'ga-disable-' + measurementId;
const pageLocation = safeAnalyticsLocation(location.href);
let started = false;
let enabled = false;
const available = Boolean(pageLocation) && !navigator.webdriver;
function readChoice() {
  try { return analyticsPreference(localStorage, navigator); }
  catch { return false; }
}
function gtag() { window.dataLayer.push(arguments); }
function start() {
  if (started || !available || !enabled) return;
  started = true;
  window[disabledKey] = false;
  window.dataLayer = window.dataLayer || [];
  const consent = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  gtag('consent', 'default', consent);
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);
  gtag('js', new Date());
  gtag('config', measurementId, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: pageLocation, page_referrer: ''
  });
  gtag('event', 'page_view', { send_to: measurementId, page_location: pageLocation, page_referrer: '' });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
}
window[disabledKey] = true;
if (available) {
  enabled = readChoice();
  window[disabledKey] = !enabled;
  if (enabled) start();
  function syncPreference() {
    const next = readChoice();
    if (enabled && !next) {
      enabled = false;
      window[disabledKey] = true;
      location.reload();
      return;
    }
    enabled = next;
    window[disabledKey] = !enabled;
    if (enabled) start();
  }
  window.addEventListener('storage', event => {
    if (event.key === consentKey || event.key === null) syncPreference();
  });
  window.addEventListener('pageshow', syncPreference);
}
