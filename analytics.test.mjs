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
    assert.doesNotMatch(page(path), /data-analytics-(?:consent|banner|status|deny|allow)|analytics-preferences/);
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
  const privacy = privacyPage(config);
  assert.match(privacy, /서비스 개선을 위해 허용한 방문자/);
  assert.match(privacy, /analytics-preferences\.mjs/);
  assert.match(privacy, /data-analytics-deny disabled/);
  assert.match(privacy, /data-analytics-allow disabled/);
  assert.doesNotMatch(privacy, /analytics-browser|googletagmanager|google-analytics\.com/);
  assert.match(privacy, /connect-src 'self'/);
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

test('local preferences and measured pages respect consent, withdrawal, and excluded environments', async () => {
  const keys = ['document','window','location','navigator','localStorage'];
  const originals = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  let serial = 0;
  async function simulate({ href = baseURL, webdriver = false, choice = null, settings = false, storageFails = false } = {}) {
    const scripts = [], callbacks = {};
    const data = new Map(choice === null ? [] : [['everyhub-analytics-consent-v1', choice]]);
    const makeButton = key => ({ addEventListener(type, callback) { callbacks[key] = callback; } });
    const allow = makeButton('allow'), deny = makeButton('deny'), status = {};
    const win = { addEventListener(type, callback) { callbacks[type] = callback; } };
    let reloads = 0;
    const nodes = { '[data-analytics-status]': status, '[data-analytics-allow]': allow, '[data-analytics-deny]': deny };
    const globals = {
      window: win,
      document: { querySelector: selector => settings ? nodes[selector] : null, referrer: 'https://example.org/?secret=123',
        createElement: () => ({}), head: { append: script => scripts.push(script) }, addEventListener() {} },
      location: { href, reload() { reloads++; } }, navigator: { webdriver },
      localStorage: { getItem: key => { if (storageFails) throw Error('unavailable'); return data.get(key) ?? null; }, setItem: (key, value) => data.set(key, value) },
    };
    for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    if (settings) await import('./src/analytics-preferences.mjs?test=' + (++serial));
    else await import('./src/analytics-browser.mjs?test=' + (++serial));
    return { scripts, callbacks, win, data, status, allow, deny, reloads: () => reloads };
  }
  try {
    const fresh = await simulate();
    assert.equal(fresh.scripts.length, 0);
    assert.equal(fresh.win['ga-disable-' + measurementId], true);
    const settings = await simulate({ href: baseURL + 'privacy/', settings: true });
    assert.equal(settings.allow.disabled, false);
    settings.callbacks.allow();
    assert.equal(settings.data.get('everyhub-analytics-consent-v1'), 'yes');
    assert.equal(settings.scripts.length, 0);
    settings.callbacks.deny();
    assert.equal(settings.data.get('everyhub-analytics-consent-v1'), 'no');
    assert.equal(settings.scripts.length, 0);
    const allowed = await simulate({ choice: 'yes' });
    assert.equal(allowed.scripts.length, 1);
    assert.equal(allowed.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + measurementId);
    assert.doesNotMatch(JSON.stringify(allowed.win.dataLayer), /secret=123/);
    allowed.data.set('everyhub-analytics-consent-v1', 'no');
    allowed.callbacks.storage({ key: 'everyhub-analytics-consent-v1' });
    assert.equal(allowed.win['ga-disable-' + measurementId], true);
    assert.equal(allowed.reloads(), 1);
    for (const options of [{ choice: 'no' }, { webdriver: true, choice: 'yes' }, { href: 'https://example.com/', choice: 'yes' }, { href: baseURL + '?q=secret', choice: 'yes' }, { href: baseURL + 'privacy/', choice: 'yes' }, { storageFails: true, choice: 'yes' }]) {
      const result = await simulate(options);
      assert.equal(result.scripts.length, 0);
      assert.equal(result.win['ga-disable-' + measurementId], true);
    }
    const invalid = await simulate({ href: baseURL + 'privacy/?q=secret', settings: true });
    assert.equal(invalid.allow.disabled, true);
    assert.equal(invalid.scripts.length, 0);
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
