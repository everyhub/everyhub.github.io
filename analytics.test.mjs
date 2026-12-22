import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleAnalyticsPage, safeAnalyticsLocation, selectionEvent, analyticsCSP, measurementId } from './src/analytics-policy.mjs';
import { layout, privacyPage } from './src/pages.mjs';

const baseURL = 'https://everyhub.github.io/';
const config = { baseURL };
const page = (path, options = {}) => layout({ config, title: 'Test', description: 'Test', path, root: '/', main: '<h1>Test</h1>', ...options });

test('analytics is limited to production public landing pages, including regenerated news', () => {
  for (const path of ['', 'news/', 'news/ai/', 'pay/', 'housing/']) {
    assert.equal(eligibleAnalyticsPage({ path, baseURL }), true);
    assert.match(page(path), /assets\/analytics-browser\.mjs/);
    assert.match(page(path), /data-analytics-consent/);
    assert.match(page(path), /script-src 'self' https:\/\/www\.googletagmanager\.com/);
  }
  assert.equal(eligibleAnalyticsPage({ path: '', baseURL: 'http://localhost/' }), false);
  assert.doesNotMatch(page('', { config: { baseURL: 'https://example.com/' } }), /analytics-browser|googletagmanager/);
});

test('private, calculator, studio and utility pages retain their original CSP and no tracking loader', () => {
  for (const [path, opts] of [
    ['tools/salary-calculator/', { calculator: true }],
    ['tools/photo-location/', { localOnly: true }],
    ['tools/background-removal/', { localOnly: true }],
    ['studio/', { localOnly: true, networkless: true }],
    ['studio/pdfcraft/', { localOnly: true, application: 'PDF' }],
    ['studio/pdfcraft/window/', { localOnly: true, adFree: true }],
    ['play/wish-tree/', { localOnly: true }],
    ['pay/', { application: 'Test' }],
    ['news/', { networkless: true }],
  ]) {
    const html = page(path, opts);
    assert.doesNotMatch(html, /analytics-browser|data-analytics-consent|googletagmanager|google-analytics/);
    assert.match(html, /connect-src '(?:self|none)'/);
  }
  assert.doesNotMatch(analyticsCSP, /unsafe-inline|unsafe-eval|\*;/);
  assert.match(privacyPage(config), /선택적 방문 통계/);
});

test('query strings, fragments, arbitrary origins and sensitive routes are never measurement locations', () => {
  assert.equal(safeAnalyticsLocation(baseURL), baseURL);
  assert.equal(safeAnalyticsLocation(baseURL + 'news/ai/index.html'), baseURL + 'news/ai/');
  for (const value of ['?salary=12345', '#input', 'news/?q=secret', 'tools/photo-location/', 'studio/pdfcraft/', 'privacy/']) {
    assert.equal(safeAnalyticsLocation(baseURL + value), null);
  }
  assert.equal(safeAnalyticsLocation('https://example.com/'), null);
  assert.equal(measurementId, 'G-GDECQT9LMJ');
});

test('selection events count navigation intent and contain only the safe slug', () => {
  assert.deepEqual(selectionEvent(baseURL + 'tools/salary-calculator/'), { name: 'tool_select', id: 'salary-calculator' });
  assert.deepEqual(selectionEvent(baseURL + 'studio/pdfcraft/'), { name: 'studio_select', id: 'pdfcraft' });
  for (const value of ['tools/salary-calculator/?amount=123', 'tools/qr-generator/#secret', 'studio/pdfcraft/window/', 'studio/unknown/', 'news/', 'tools/', 'tools/a%20b/']) {
    assert.equal(selectionEvent(baseURL + value), null);
  }
  assert.equal(selectionEvent('https://example.com/tools/pdf/'), null);
});

test('loader makes no Google request before consent, on preview origins, or in automated browsers', async () => {
  const keys = ['document','window','location','navigator','localStorage'];
  const originals = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  let serial = 0;
  async function simulate({ href = baseURL, webdriver = false, choice = null } = {}) {
    const scripts = [];
    const callbacks = {};
    const data = new Map(choice === null ? [] : [['everyhub-analytics-consent-v1', choice]]);
    const button = { setAttribute() {}, addEventListener(type, callback) { callbacks[type] = callback; } };
    const status = {};
    const win = { addEventListener() {} };
    const globals = {
      window: win,
      document: { querySelector: selector => selector.includes('consent') ? button : status, referrer: 'https://example.org/?secret=123',
        createElement: () => ({}), head: { append: script => scripts.push(script) }, addEventListener() {} },
      location: { href, reload() {} },
      navigator: { webdriver },
      localStorage: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) },
    };
    for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    await import('./src/analytics-browser.mjs?test=' + (++serial));
    return { scripts, callbacks, win };
  }
  try {
    const fresh = await simulate();
    assert.equal(fresh.scripts.length, 0);
    assert.equal(fresh.win['ga-disable-' + measurementId], true);
    fresh.callbacks.click();
    assert.equal(fresh.scripts.length, 1);
    assert.equal(fresh.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + measurementId);
    assert.doesNotMatch(JSON.stringify(fresh.win.dataLayer), /secret=123/);
    fresh.callbacks.click();
    assert.equal(fresh.win['ga-disable-' + measurementId], true);
    for (const options of [{ webdriver: true, choice: 'yes' }, { href: 'https://example.com/', choice: 'yes' }, { href: baseURL + '?q=secret', choice: 'yes' }]) {
      const result = await simulate(options);
      assert.equal(result.scripts.length, 0);
      assert.equal(result.win['ga-disable-' + measurementId], true);
    }
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
