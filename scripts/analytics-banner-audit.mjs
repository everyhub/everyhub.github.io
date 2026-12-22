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
  for (const width of [320, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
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
    const banner = page.locator('[data-analytics-banner]');
    await page.goto(origin + '/');
    await banner.waitFor({ state:'visible' });
    assert.equal(tagLoads, 0);
    assert.equal(await page.locator('main').isVisible(), true);
    const rect = await banner.boundingBox();
    assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= width + 1 && rect.y >= 0 && rect.y + rect.height <= 801);
    for (const selector of ['[data-analytics-deny]', '[data-analytics-allow]']) {
      const button = page.locator(selector);
      const box = await button.boundingBox();
      assert.ok(box && box.height >= 44 && box.width >= 44);
    }
    await page.locator('[data-analytics-deny]').click();
    await banner.waitFor({ state:'hidden' });
    await page.reload();
    assert.equal(await banner.isVisible(), false);
    assert.equal(tagLoads, 0);
    await page.locator('[data-analytics-consent]').click();
    await banner.waitFor({ state:'visible' });
    await Promise.all([
      page.waitForResponse(r => r.url().startsWith('https://www.googletagmanager.com/gtag/js')),
      page.locator('[data-analytics-allow]').click(),
    ]);
    assert.equal(tagLoads, 1);
    await banner.waitFor({ state:'hidden' });
    await page.reload();
    assert.equal(tagLoads, 2);
    assert.equal(await banner.isVisible(), false);
    await page.locator('[data-analytics-consent]').click();
    await Promise.all([page.waitForEvent('load'), page.locator('[data-analytics-deny]').click()]);
    assert.equal(await banner.isVisible(), false);
    assert.equal(tagLoads, 2);
    assert.deepEqual(errors, []);
    await context.close();
    console.log('Consent banner passed at ' + width + 'px (mocked GA, deny/allow/reload/withdraw).');
  }
} finally {
  await browser.close();
}
