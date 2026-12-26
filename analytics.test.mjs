import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleAnalyticsPage, safeAnalyticsLocation, analyticsCSP, measurementId, analyticsPreference } from './src/analytics-policy.mjs';
import { layout, privacyPage } from './src/pages.mjs';

const baseURL = 'https://everyhub.github.io/';
const config = { baseURL };
const page = (path, options = {}) => layout({ config, title: 'Test', description: 'Test', path, root: '/', main: '<h1>Test</h1>', ...options });

test('analytics is limited to production public landing pages, including regenerated news', () => {
  for (const path of ['', 'news/', 'news/ai/', 'pay/', 'housing/']) {
    assert.equal(eligibleAnalyticsPage({ path, baseURL }), true);
    assert.match(page(path), /assets\/analytics-browser\.mjs/);
    assert.doesNotMatch(page(path), /data-analytics-(?:consent|banner|status|deny|allow|toggle)|analytics-preferences/);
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
  assert.match(privacy, /Google Analytics 4로 집계합니다/);
  assert.match(privacy, /분석용 쿠키를 사용하지 않으며/);
  assert.match(privacy, /analytics-preferences\.mjs/);
  assert.match(privacy, /data-analytics-toggle role="switch"/);
  assert.doesNotMatch(privacy, /data-analytics-(?:deny|allow)/);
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

test('default-on candidate never overrides an existing refusal or privacy signal', () => {
  const storage = value => ({ getItem: () => value });
  assert.equal(analyticsPreference(storage(null), {}), true);
  assert.equal(analyticsPreference(storage('yes'), {}), true);
  assert.equal(analyticsPreference(storage('no'), {}), false);
  assert.equal(analyticsPreference(storage('invalid'), {}), false);
  assert.equal(analyticsPreference(storage('yes'), { globalPrivacyControl: true }), false);
  assert.equal(analyticsPreference(storage(null), { doNotTrack: '1' }), false);
  assert.equal(analyticsPreference({ getItem() { throw Error('blocked'); } }, {}), false);
});

test('privacy switch, default collection, existing refusal and excluded environments', async () => {
  const keys = ['document','window','location','navigator','localStorage'];
  const originals = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  let serial = 0;
  async function simulate({ href = baseURL, webdriver = false, choice = null, settings = false, storageFails = false, gpc = false, dnt = null } = {}) {
    const scripts = [], callbacks = {};
    const data = new Map(choice === null ? [] : [['everyhub-analytics-consent-v1', choice]]);
    const toggle = { disabled: true, checked: false, setAttribute(name, value) { if (name === 'aria-checked') this.checked = value === 'true'; }, addEventListener(type, callback) { callbacks.toggle = callback; } };
    const status = {};
    const win = { addEventListener(type, callback) { callbacks[type] = callback; } };
    let reloads = 0;
    const nodes = { '[data-analytics-status]': status, '[data-analytics-toggle]': toggle };
    const globals = {
      window: win,
      document: { querySelector: selector => settings ? nodes[selector] : null, referrer: 'https://example.org/?secret=123',
        createElement: () => ({}), head: { append: script => scripts.push(script) }, addEventListener() {} },
      location: { href, reload() { reloads++; } }, navigator: { webdriver, globalPrivacyControl: gpc, doNotTrack: dnt },
      localStorage: { getItem: key => { if (storageFails) throw Error('unavailable'); return data.get(key) ?? null; }, setItem: (key, value) => data.set(key, value) },
    };
    for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    if (settings) await import('./src/analytics-preferences.mjs?test=' + (++serial));
    else await import('./src/analytics-browser.mjs?test=' + (++serial));
    return { scripts, callbacks, win, data, status, toggle, reloads: () => reloads };
  }
  try {
    const fresh = await simulate();
    assert.equal(fresh.scripts.length, 1);
    assert.equal(fresh.data.has('everyhub-analytics-consent-v1'), false);
    assert.equal(fresh.win['ga-disable-' + measurementId], false);
    const commands = fresh.win.dataLayer.map(command => Array.from(command));
    assert.deepEqual(commands[0], ['consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }]);
    assert.deepEqual(commands.filter(command => command[0] === 'event').map(command => command[1]), ['page_view']);
    assert.equal(commands.find(command => command[0] === 'config')[2].page_referrer, '');
    assert.equal(commands.find(command => command[0] === 'config')[2].allow_google_signals, false);
    assert.equal(commands.find(command => command[0] === 'config')[2].allow_ad_personalization_signals, false);
    assert.equal(commands.find(command => command[0] === 'config')[2].send_page_view, false);
    assert.equal(commands.find(command => command[0] === 'set' && command[1] === 'url_passthrough')[2], false);
    assert.equal(commands.find(command => command[0] === 'set' && command[1] === 'ads_data_redaction')[2], true);
    const settings = await simulate({ href: baseURL + 'privacy/', settings: true });
    assert.equal(settings.toggle.disabled, false);
    assert.equal(settings.toggle.checked, true);
    settings.callbacks.toggle();
    assert.equal(settings.toggle.checked, false);
    assert.equal(settings.data.get('everyhub-analytics-consent-v1'), 'no');
    settings.callbacks.toggle();
    assert.equal(settings.toggle.checked, true);
    assert.equal(settings.data.get('everyhub-analytics-consent-v1'), 'yes');
    assert.equal(settings.scripts.length, 0);
    const allowed = await simulate({ choice: 'yes' });
    assert.equal(allowed.scripts.length, 1);
    assert.equal(allowed.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + measurementId);
    assert.doesNotMatch(JSON.stringify(allowed.win.dataLayer), /secret=123/);
    allowed.data.set('everyhub-analytics-consent-v1', 'no');
    allowed.callbacks.storage({ key: 'everyhub-analytics-consent-v1' });
    assert.equal(allowed.win['ga-disable-' + measurementId], true);
    assert.equal(allowed.reloads(), 1);
    for (const options of [{ choice: 'no' }, { gpc: true }, { dnt: '1', choice: 'yes' }, { webdriver: true, choice: 'yes' }, { href: 'https://example.com/', choice: 'yes' }, { href: baseURL + '?q=secret', choice: 'yes' }, { href: baseURL + 'privacy/', choice: 'yes' }, { storageFails: true, choice: 'yes' }]) {
      const result = await simulate(options);
      assert.equal(result.scripts.length, 0);
      assert.equal(result.win['ga-disable-' + measurementId], true);
    }
    for (const options of [{ href: baseURL + 'privacy/?q=secret' }, { gpc: true, href: baseURL + 'privacy/' }, { storageFails: true, href: baseURL + 'privacy/' }]) {
      const result = await simulate({ ...options, settings: true });
      assert.equal(result.toggle.disabled, true);
      assert.equal(result.toggle.checked, false);
      assert.equal(result.scripts.length, 0);
    }
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
