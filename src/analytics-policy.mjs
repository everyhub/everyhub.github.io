// Only public landing pages are eligible. Never add editing or input routes.
// Cookieless opt-out measurement; the preference controls whether a tag is loaded, never grants cookie consent.
export const measurementId = 'G-GDECQT9LMJ';
export const consentKey = 'everyhub-analytics-consent-v1';
export const analyticsOrigin = 'https://everyhub.github.io';
export function analyticsPreference(storage, browser) {
  try {
    if (browser.globalPrivacyControl === true || ['1', 'yes'].includes(browser.doNotTrack)) return false;
    const choice = storage.getItem(consentKey);
    // Missing preference is an operational default, not evidence of affirmative consent.
    return choice === null || choice === 'yes';
  } catch { return false; }
}
const publicPaths = new Set(['', 'pay/', 'hours/', 'separation/', 'leave/', 'housing/', 'tax/', 'living/', 'info/', 'news/', 'news/ai/', 'news/korea/', 'news/security/', 'news/trending/', 'news/world/']);
export function eligibleAnalyticsPage({ path, baseURL, privatePage, calculator, application, adFree, networkless }) {
  return baseURL === analyticsOrigin + '/' && publicPaths.has(path)
    && !privatePage && !calculator && !application && !adFree && !networkless;
}
export function safeAnalyticsLocation(href) {
  const url = new URL(href);
  if (url.origin !== analyticsOrigin || url.search || url.hash) return null;
  const path = url.pathname.slice(1).replace(/index\.html$/, '');
  return publicPaths.has(path) ? analyticsOrigin + '/' + path : null;
}
export const analyticsCSP = "script-src 'self' https://www.googletagmanager.com; connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; img-src 'self' blob: data: https://*.google-analytics.com https://www.googletagmanager.com;";
