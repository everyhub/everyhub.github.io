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
    // Exercise the visitor consent path, but intercept every request.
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
    await page.goto(origin + '/');
    assert.equal(await page.locator('[data-analytics-banner], [data-analytics-consent], [data-analytics-status]').count(), 0);
    assert.equal(tagLoads, 0);
    assert.equal(await page.locator('main').isVisible(), true);
    await page.locator('.footer-privacy a').click();
    await controls.waitFor({ state: 'visible' });
    assert.equal(tagLoads, 0);
    assert.equal(await page.locator('[data-analytics-banner]').count(), 0);
    const settings = page.locator('.privacy-analytics-settings');
    await settings.scrollIntoViewIfNeeded();
    const rect = await settings.boundingBox();
    assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= width + 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No horizontal overflow');
    for (const selector of ['[data-analytics-deny]', '[data-analytics-allow]']) {
      const box = await page.locator(selector).boundingBox();
      assert.ok(box && box.height >= 44 && box.width >= 44);
    }
    await page.locator('[data-analytics-deny]').click();
    await page.goto(origin + '/');
    assert.equal(tagLoads, 0);
    await page.goto(origin + '/privacy/');
    await page.locator('[data-analytics-allow]').click();
    assert.equal(tagLoads, 0);
    await Promise.all([
      page.waitForResponse(r => r.url().startsWith('https://www.googletagmanager.com/gtag/js')),
      page.goto(origin + '/'),
    ]);
    assert.equal(tagLoads, 1);
    assert.equal(await controls.count(), 0);
    await page.reload();
    assert.equal(tagLoads, 2);
    const policy = await context.newPage();
    await policy.goto(origin + '/privacy/');
    assert.equal(tagLoads, 2);
    await Promise.all([page.waitForEvent('load'), policy.locator('[data-analytics-deny]').click()]);
    assert.equal(tagLoads, 2);
    await policy.close();
    assert.equal(await controls.count(), 0);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('Privacy-only consent controls passed at ' + width + 'x' + height + ' (mocked GA, no public banner, deny/allow/reload/withdraw).');
  }
} finally {
  await browser.close();
}
