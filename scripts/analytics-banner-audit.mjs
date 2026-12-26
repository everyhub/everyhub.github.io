// Exercise real generated HTML and CSS without sending any analytics traffic.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const origin = 'https://everyhub.github.io';
const root = resolve('dist');
const types = { '.html':'text/html', '.mjs':'text/javascript', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.ico':'image/x-icon', '.webmanifest':'application/manifest+json' };
const browser = await chromium.launch();
try {
  for (const [width, height] of [[320,568],[390,844],[768,800],[1024,800],[1440,800],[667,320]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    // Exercise the proposed opt-out path, but intercept every request.
    await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    let tagLoads = 0;
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === 'https://www.googletagmanager.com' && url.pathname === '/gtag/js') {
        tagLoads++;
        assert.equal(url.searchParams.get('id'), 'G-GDECQT9LMJ');
        return route.fulfill({ contentType: 'text/javascript', body: '/* mocked analytics; no transmission */' });
      }
      if (url.origin !== origin) return route.abort();
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      const file = resolve(root, relative + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(root + '/')) return route.abort();
      try { return await route.fulfill({ contentType: types[extname(file)] || 'application/octet-stream', body: await readFile(file) }); }
      catch { return route.fulfill({ status: 404, body: '' }); }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const controls = page.locator('[data-analytics-status]');
    const toggle = page.locator('[data-analytics-toggle]');
    await Promise.all([
      page.waitForResponse(r => r.url().startsWith('https://www.googletagmanager.com/gtag/js')),
      page.goto(origin + '/'),
    ]);
    assert.equal(await page.locator('[data-analytics-banner], [data-analytics-consent], [data-analytics-status], [data-analytics-toggle]').count(), 0);
    assert.equal(tagLoads, 1);
    assert.equal(await page.evaluate(() => localStorage.getItem('everyhub-analytics-consent-v1')), null);
    const commands = await page.evaluate(() => window.dataLayer.map(command => Array.from(command)));
    assert.equal(commands[0][0], 'consent');
    assert.ok(Object.values(commands[0][2]).every(value => value === 'denied'));
    assert.deepEqual(commands.filter(command => command[0] === 'event').map(command => command[1]), ['page_view']);
    assert.equal(await page.locator('main').isVisible(), true);
    await page.locator('.footer-privacy a').click();
    await controls.waitFor({ state: 'visible' });
    assert.equal(tagLoads, 1);
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    assert.equal(await page.locator('[data-analytics-banner], [data-analytics-deny], [data-analytics-allow]').count(), 0);
    const settings = page.locator('.privacy-analytics-settings');
    await settings.scrollIntoViewIfNeeded();
    const rect = await settings.boundingBox(), box = await toggle.boundingBox();
    assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= width + 1);
    assert.ok(box && box.height >= 44 && box.width >= 44);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No horizontal overflow');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await page.goto(origin + '/');
    assert.equal(tagLoads, 1);
    await page.goto(origin + '/privacy/');
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    assert.equal(tagLoads, 1);
    await Promise.all([
      page.waitForResponse(r => r.url().startsWith('https://www.googletagmanager.com/gtag/js')),
      page.goto(origin + '/'),
    ]);
    assert.equal(tagLoads, 2);
    await page.reload();
    assert.equal(tagLoads, 3);
    const policy = await context.newPage();
    await policy.goto(origin + '/privacy/');
    assert.equal(tagLoads, 3);
    await Promise.all([page.waitForEvent('load'), policy.locator('[data-analytics-toggle]').click()]);
    assert.equal(tagLoads, 3);
    await policy.close();
    assert.equal(await controls.count(), 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('Cookieless visitor measurement and privacy switch passed at ' + width + 'x' + height + ' (mocked GA, default-on, no public banner, persistent stop/restart).');
  }
} finally {
  await browser.close();
}
