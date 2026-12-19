import { execFileSync, spawnSync } from 'node:child_process';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices, errors, firefox, webkit } from 'playwright';
import { adminTimeline, sortAdminTimeline } from './src/admin-log.mjs';
import activeWork from './src/admin-now.json' with { type: 'json' };
import { newsFeeds, newsSections } from './src/news-config.mjs';
import { examplePages, medianPages } from './src/navigation.mjs';
import { salaries, salaryPath } from './src/pages.mjs';
import { ladderPath, playItems } from './src/play-config.mjs';
import { fortuneCategories } from './src/prompt-fortune.mjs';
import { PDFDocument } from './src/utility-vendor/pdf-lib-1.17.1.mjs';
import { jpegLocation } from './src/photo-location.mjs';
import { jpegWithGPS } from './test/photo-location-fixture.mjs';
import { studioApps } from './src/studio-config.mjs';

const dist = fileURLToPath(new URL('./dist', import.meta.url));
const live = process.env.AUDIT_LIVE_URL && new URL(process.env.AUDIT_LIVE_URL);
const profiles = {
  chromium: { engine: chromium },
  firefox: { engine: firefox },
  webkit: { engine: webkit },
  iphone: { engine: webkit, device: devices['iPhone 15'] },
  pixel: { engine: chromium, device: devices['Pixel 7'] },
};
const newsOnly = process.env.AUDIT_NEWS_ONLY === '1';
const profile = newsOnly ? 'chromium' : process.env.AUDIT_PROFILE;
if (profile && !Object.hasOwn(profiles, profile)) throw new Error('Unknown AUDIT_PROFILE: ' + profile);
if (!live && !process.env.AUDIT_REUSE_BUILD) {
  execFileSync(process.execPath, [fileURLToPath(new URL('./build.mjs', import.meta.url))], {
    stdio: 'inherit', env: { ...process.env, GITHUB_OUTPUT: '', NEWS_ONLY: '0' },
  });
}
if (!profile) {
  let failed = false;
  for (const [name, { engine }] of Object.entries(profiles)) {
    if (!process.env.CI && engine !== chromium && !existsSync(engine.executablePath())) {
      console.log(`Browser audit [${name}]: 미설치 — CI에서 검사`);
      continue;
    }
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
      stdio: 'inherit', env: {
        ...process.env, AUDIT_PROFILE: name, AUDIT_REUSE_BUILD: '1',
        AUDIT_REPORT: process.env.AUDIT_REPORT ? `${process.env.AUDIT_REPORT}.${name}.json` : '',
      },
    });
    if (result.error) throw result.error;
    if (result.status !== 0) failed = true;
  }
  process.exit(Number(failed));
}
const { engine, device } = profiles[profile];
const widths = newsOnly ? [390, 1440] : device ? [device.viewport.width] : [390, 768, 1024, 1440];
const publicRoutes = live ? await liveInventory(live) : [];
const newsRoutes = ['/news/', ...newsSections.map(({ path }) => '/' + path)];
const noindexRoutes = new Set([...newsRoutes, ...salaries.map((salary) => '/' + salaryPath(salary)),
  ...[...examplePages, ...medianPages].map(({ path }) => '/' + path)]);
const detachedRoutes = live ? (await Promise.all(studioApps.map(async app => {
  const path = '/' + app.path + 'window/';
  const response = await fetch(new URL(path, live), { redirect: 'error', signal: AbortSignal.timeout(15000) });
  return response.ok ? path : null;
}))).filter(Boolean) : [];
const inventory = live ? [...new Set([...publicRoutes, ...noindexRoutes, ...detachedRoutes,
  '/ops-7f3a9c2d/', '/ops-7f3a9c2d/recommendations/', '/assets/background-removal/'])]
  : (await readdir(dist, { recursive: true })).map((path) => path.split(sep).join('/')).filter((path) => /(^|\/)index\.html$/.test(path))
    .map((path) => '/' + path.replace(/index\.html$/, ''));
const routes = newsOnly ? newsRoutes :
  inventory.filter((path) => !/^\/(salary|hourly|severance|median-income)\/\d+\//.test(path)).sort();
const detailTemplates = newsOnly ? [] : ['/salary/2000/', '/salary/4000/', '/salary/20000/', '/hourly/10000/', '/hourly/10320/', '/hourly/12000/', '/hourly/30000/',
  '/severance/2400/', '/severance/4000/', '/severance/15000/', '/median-income/2026/1/', '/median-income/2026/4/', '/median-income/2026/7/',
  '/median-income/2027/1/', '/median-income/2027/7/'];
const screenshotDir = process.env.AUDIT_SCREENSHOTS;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://localhost').pathname;
    const file = resolve(dist, '.' + decodeURIComponent(path), ...(path.endsWith('/') ? ['index.html'] : []));
    const inside = relative(dist, file);
    if (!inside || isAbsolute(inside) || inside === '..' || inside.startsWith('..' + sep) || !['GET', 'HEAD'].includes(request.method)) throw new Error();
    const info = await stat(file);
    if (!info.isFile()) throw new Error();
    const { size } = info;
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': size, 'Access-Control-Allow-Origin': '*' });
    createReadStream(file).pipe(response);
  } catch { response.writeHead(404).end(); }
});
const pdf = await PDFDocument.create();
pdf.addPage();
const pdfBytes = Buffer.from(await pdf.save());
const pdfFixture = { name: 'audit.pdf', mimeType: 'application/pdf', buffer: pdfBytes };
const invalidFile = { name: 'audit-invalid', mimeType: 'application/octet-stream', buffer: Buffer.from('Not a PDF or image') };
const issues = [];
const requests = [];
let cases = 0;
let forms = 0;
let layouts = 0;
let browser;
let route;
let width;
const issue = (message) => issues.push({ route, width, message });
const caseFailures = (failures) => failures.forEach(issue);

async function readClipboardText(page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  // Windows converts the clipboard's logical newlines to CRLF.
  return process.platform === 'win32' ? text.replaceAll('\r\n', '\n') : text;
}

async function waitForCase(page, label, predicate, argument) {
  try {
    await page.waitForFunction(predicate, argument, { polling: 125, timeout: 3_000 });
  } catch (error) {
    if (!(error instanceof errors.TimeoutError)) throw error;
    console.log(`${profile} ${width}px ${route}: retrying ${label} after timeout`);
    try {
      await page.waitForFunction(predicate, argument, { polling: 125, timeout: 3_000 });
    } catch (retryError) {
      throw new Error(`${label}: ${retryError.message}`, { cause: retryError });
    }
  }
}

async function liveInventory(site) {
  const response = await fetch(new URL('/sitemap.xml', site));
  if (!response.ok) throw new Error('Live sitemap returned ' + response.status);
  const locations = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
  if (!locations.length || locations.some((url) => url.origin !== site.origin || url.search || url.hash)
    || new Set(locations.map(({ href }) => href)).size !== locations.length) {
    throw new Error('Invalid or duplicate URL in live sitemap');
  }
  return locations.map(({ pathname }) => pathname);
}

async function checkLinks(page, origin) {
  const removed = /^\/(?:about|contact|report-error)(?:\/|$)/;
  const pages = new Map();
  const sitemap = new Set(live ? publicRoutes : [...(await readFile(join(dist, 'sitemap.xml'), 'utf8'))
    .matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname));
  for (let i = 0; i < inventory.length; i += 12) {
    const batch = await Promise.all(inventory.slice(i, i + 12).map(async (path) => {
      try {
        if (!live) return [path, await readFile(resolve(dist, '.' + decodeURIComponent(path), 'index.html'), 'utf8')];
        const response = await fetch(new URL(path, origin), { redirect: 'error', signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return [path, await response.text()];
      } catch (error) { issues.push({ route: path, width: 'HTML', message: 'Page inventory: ' + error.message }); }
    }));
    const parsed = await page.evaluate(({ batch, origin }) => batch.map(([path, html]) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const fragments = [...doc.querySelectorAll('[id], a[name]')].map((node) => node.id || node.name);
      if (doc.querySelector('[data-calendar-today]') && doc.querySelector('#holiday-calendar time[datetime]')) fragments.push('today');
      for (const button of doc.querySelectorAll('[data-news-filter]')) fragments.push('source-' + button.dataset.newsFilter);
      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      const anchors = [...doc.querySelectorAll('a[href]')];
      const privacyLinks = anchors.filter((node) => {
        try {
          const url = new URL(node.getAttribute('href'), canonical ?? origin + path);
          return (!canonical || url.origin === new URL(canonical).origin)
            && /\/privacy(?:\/index\.html|\/)?$/.test(url.pathname);
        } catch { return false; }
      });
      return [path, {
        fragments, canonical,
        robots: doc.querySelector('meta[name="robots"]')?.getAttribute('content'),
        hasAds: Boolean(doc.querySelector('script[src*="adsbygoogle"], [data-ad-slot], [data-ad-client]')),
        hasRemovedCopy: /사이트\s*소개|개인정보 및 광고|오류\s*제보|(?:^|\s)문의(?:\s|$)/.test(doc.body.textContent)
          || (!['/', '/privacy/'].includes(path) && /개인정보\s*처리\s*방침/.test(doc.body.textContent)),
        validPrivacyPlacement: path === '/'
          ? privacyLinks.length === 1 && privacyLinks[0].matches('footer.site-foot .wrap > p:last-child > a')
            && privacyLinks[0].textContent === '개인정보처리방침'
          : privacyLinks.length === 0,
        links: [...new Set(anchors.map((node) => node.getAttribute('href')))],
      }];
    }), { batch: batch.filter(Boolean), origin });
    for (const [path, data] of parsed) pages.set(path, { ...data, fragments: new Set(data.fragments) });
  }
  const canonical = pages.get('/')?.canonical && new URL(pages.get('/').canonical);
  for (const app of studioApps) {
    const path = '/' + app.path + 'window/';
    if (!live || pages.has(path)) {
      const entry = pages.get(path);
      if (!entry || entry.robots !== 'noindex,nofollow' || entry.hasAds || sitemap.has(path)) issues.push({ route: path, width: 'HTML', message: 'Detached editor must be ad-free and excluded from sitemap' });
    }
  }
  if (canonical) for (const path of noindexRoutes) {
    const entry = pages.get(path);
    const expected = new URL('.' + path, canonical);
    if (sitemap.has(expected.pathname) || entry?.robots !== 'noindex,follow' || entry?.canonical !== expected.href) {
      issues.push({ route: path, width: 'HTML', message: 'Expected noindex,follow, a self-canonical and no XML sitemap entry' });
    }
  }
  if (!pages.has('/privacy/')) issues.push({ route: '/privacy/', width: 'HTML', message: 'Missing privacy policy page' });
  for (const [path, { hasRemovedCopy, validPrivacyPlacement, hasAds }] of pages) {
    if (removed.test(path) || hasRemovedCopy) {
      issues.push({ route: path, width: 'HTML', message: 'Includes removed contact, report, privacy or about content' });
    }
    if (!validPrivacyPlacement) issues.push({ route: path, width: 'HTML', message: 'Expected exactly one privacy link, at the bottom of the homepage footer only' });
    if (hasAds) issues.push({ route: path, width: 'HTML', message: 'Unexpected advertising code before AdSense approval' });
  }
  const checked = new Set();
  const linkPages = newsOnly ? [...pages].filter(([path]) => routes.includes(path)) : pages;
  for (const [path, { links }] of linkPages) for (const href of links) {
    let url;
    try { url = new URL(href, origin + path); } catch {
      issues.push({ route: path, width: 'HTML', message: 'Invalid link: ' + href });
      continue;
    }
    let target = url.pathname;
    if (url.origin !== origin) {
      if (live || url.origin !== canonical?.origin || !target.startsWith(canonical.pathname)) continue;
      target = '/' + target.slice(canonical.pathname.length);
    }
    if (removed.test(target)) {
      issues.push({ route: path, width: 'HTML', message: 'Links to removed page: ' + href });
      continue;
    }
    if (target.endsWith('/index.html')) target = target.slice(0, -'index.html'.length);
    if (pages.has(target + '/')) target += '/';
    let hash;
    try { hash = decodeURIComponent(url.hash.slice(1)).split(':~:text=')[0]; } catch { hash = url.hash.slice(1); }
    if (target === '/' && url.searchParams.has('salary')) { target = '/tools/salary-calculator/'; hash ||= 'calculator'; }
    const key = target + '#' + hash;
    if (checked.has(key)) continue;
    checked.add(key);
    const entry = pages.get(target);
    const found = entry ? (!hash || hash.toLowerCase() === 'top' || entry.fragments.has(hash) ||
      (!live && hash.startsWith('source-') && newsFeeds.some(({ id, section }) => '/' + section === target && hash === 'source-' + id)))
      : !hash && !target.endsWith('/') && await (live
        ? fetch(new URL(target, origin), { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(15000) }).then((res) => res.ok)
        : stat(resolve(dist, '.' + decodeURIComponent(target))).then((info) => info.isFile())).catch(() => false);
    if (!found) issues.push({ route: path, width: 'HTML', message: 'Broken internal link: ' + href });
  }
  console.log(`Internal links: ${checked.size} targets from ${pages.size} HTML pages.`);
}

async function auditPlayTool(page, context) {
  const start = requests.length;
  const tool = page.locator('[data-play]');
  const result = tool.locator('[data-play-result]');
  const error = tool.locator('[data-play-error]');
  const submit = () => tool.locator('button[type="submit"]').click();
  await context.setOffline(true);
  try {
    if (route === '/play/new-year-countdown/') {
      const digits = tool.locator('[data-play-time]');
      const date = '2026-12-31T15:00:00Z';
      if (!(await digits.allTextContents()).some((digit) => Number(digit) > 0)) issue('Countdown does not show remaining time');
      await page.clock.setFixedTime(new Date(date));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      if ((await digits.allTextContents()).some((value) => value !== '00') || !/새해가 밝았습니다/.test(await result.textContent()) ||
          !await tool.locator('.play-fireworks i').first().isVisible()) issue('KST countdown did not celebrate at midnight');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (await tool.locator('.play-fireworks i').first().isVisible()) issue('Countdown firework ignores reduced motion');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      if (await tool.locator('.play-fireworks i').first().evaluate((node) => getComputedStyle(node).animationPlayState) !== 'paused') issue('Countdown did not pause while hidden');
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.clock.setFixedTime(new Date('2026-05-24T15:05:00Z'));
      cases += 4;
    } else if (route === '/play/resolution-card/' || route === '/play/year-in-review/') {
      const field = tool.locator('textarea').first();
      const example = '기억하고 싶은 우리 가족 여행 🐏';
      await field.fill(example);
      await submit();
      const save = tool.getByRole('button', { name: 'PNG 저장' });
      if (!await save.isVisible() || !await tool.locator('canvas').isVisible()) issue('PNG preview missing');
      const [download] = await Promise.all([page.waitForEvent('download', { timeout: 7000 }), save.click()]);
      const bytes = await readFile(await download.path());
      if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || bytes.length < 5000) issue('Downloaded card is not a rendered PNG');
      await tool.getByRole('button', { name: '지우기' }).click();
      if (await save.isVisible() || await field.inputValue() || await result.textContent()) issue('Card reset failed');
      cases += 3;
    } else if (route === '/play/prompt-fortune-cookie/') {
      const draw = tool.locator('[data-fortune-draw]');
      const slip = tool.locator('[data-fortune-slip]');
      const topic = tool.locator('[data-fortune-topic]');
      const prompt = tool.locator('[data-fortune-prompt]');
      const category = tool.locator('[data-fortune-category]');
      const copy = tool.locator('[data-fortune-copy]');
      const copyStatus = tool.locator('[data-fortune-copy-status]');
      if (await slip.isVisible()) issue('Fortune cookie result appears before opening');
      await draw.press('Enter');
      await slip.waitFor({ state: 'visible' });
      const first = await prompt.textContent();
      const firstTopic = await topic.textContent();
      if (!Object.values(fortuneCategories).some(({ label, prompts }) => prompts.includes(first) && label === firstTopic) ||
          await draw.locator('.fortune-half').first().evaluate((node) => getComputedStyle(node).animationName) !== 'fortune-crack') {
        issue('Fortune cookie did not animate and reveal a prompt');
      }
      await draw.press('Space');
      await slip.waitFor({ state: 'visible' });
      if (await prompt.textContent() === first) issue('Fortune cookie repeated the previous prompt');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      try {
        await category.selectOption('creative');
        if (await slip.isVisible()) issue('Fortune cookie kept the old result after a category change');
        await draw.click();
        await slip.waitFor({ state: 'visible' });
        const text = await prompt.textContent();
        if (await topic.textContent() !== fortuneCategories.creative.label || !fortuneCategories.creative.prompts.includes(text) ||
            await draw.locator('.fortune-half').first().evaluate((node) => getComputedStyle(node).animationName) !== 'none') {
          issue('Fortune cookie did not honor the selected category or reduced motion');
        }
        if (engine === chromium) {
          await copy.click();
          await copyStatus.waitFor({ state: 'visible' });
          if (await readClipboardText(page) !== text) issue('Fortune cookie did not copy the displayed prompt');
        }
        const links = await tool.locator('.fortune-links a').evaluateAll(nodes => nodes.map(node => [node.href, node.target, node.rel]));
        if (JSON.stringify(links) !== JSON.stringify(['https://chatgpt.com/', 'https://gemini.google.com/', 'https://claude.ai/']
          .map(url => [url, '_blank', 'noopener noreferrer']))) issue('Fortune cookie AI links do not open clean service URLs in separate tabs');
      } finally {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
      }
      cases += engine === chromium ? 6 : 5;
    } else if (route === '/play/zodiac-age/') {
      const birth = tool.locator('[name="birthday"]');
      const year = tool.locator('[name="year"]');
      await year.fill('2027');
      await year.press('Enter');
      if (!/정미년\(양띠\)/.test(await result.textContent())) issue('Year-mode zodiac missing 2027');
      await year.fill('');
      await birth.fill('2026-02-16');
      await submit();
      if (!/만 0세.*을사년\(뱀띠\)/.test(await result.textContent())) issue('Before-Seollal age or zodiac incorrect');
      await birth.fill('2026-02-17');
      await submit();
      if (!/만 0세.*병오년\(말띠\)/.test(await result.textContent())) issue('Seollal boundary incorrect');
      await birth.fill('2000-02-05');
      await submit();
      if (!/만 26세.*경진년\(용띠\)/.test(await result.textContent())) issue('Browser lunar calendar result incorrect');
      await birth.fill('2028-02-17');
      await submit();
      if (!/빠를 수 없습니다/.test(await error.textContent()) || await result.textContent()) issue('Future birthday did not clear prior result');
      cases += 5;
    } else {
      const count = tool.locator('[data-entry-count]');
      const entries = tool.locator('[data-entry-group]').first().locator('[data-entry-input]:enabled');
      await submit();
      if (!/1 칸을 채워/.test(await error.textContent())) issue('Blank entry field was not rejected');
      await entries.nth(0).fill('하늘');
      await entries.nth(0).press('Enter');
      if (!await entries.nth(1).evaluate((node) => node === document.activeElement)) issue('Enter did not focus the next entry');
      await entries.nth(1).fill('하늘');
      await submit();
      if (!/겹치는/.test(await error.textContent())) issue('Duplicate entries were not rejected');
      await count.selectOption('3');
      await entries.nth(1).fill('나무');
      await entries.nth(2).fill('바다');
      await count.selectOption('2');
      if (await entries.count() !== 2) issue('Entry count did not shrink');
      await count.selectOption('3');
      if (await entries.count() !== 3 || await entries.nth(2).inputValue() !== '바다') issue('Entry count did not grow or preserve input');
      if (route === '/' + ladderPath) {
        const choices = tool.locator('[data-entry-group="choices"] [data-entry-input]:enabled');
        for (const [index, label] of ['당첨', '꽝', '꽝'].entries()) await choices.nth(index).fill(label);
      }
      await submit();
      cases += 4;
      if (route === '/play/secret-santa/') {
        const secret = tool.locator('[data-play-secret]');
        const used = new Set();
        for (const name of ['하늘', '나무', '바다']) {
          if (await secret.textContent() || !(await tool.locator('[data-play-person]').textContent()).includes(name)) issue('Pair shown before reveal or wrong turn');
          await tool.getByRole('button', { name: '내 짝 보기' }).click();
          const value = (await secret.textContent()).replace('내 짝: ', '');
          if (!['하늘', '나무', '바다'].includes(value) || value === name || used.has(value)) issue('Invalid secret pairing');
          used.add(value);
          await tool.locator('[data-play-next]').click();
          cases++;
        }
        if (await secret.textContent() || await tool.locator('[data-play-pair]').isVisible()) issue('Secret draw did not clear after last person');
      } else if (route === '/play/roulette/') {
        await page.waitForFunction(() => /뽑힌 항목: (하늘|나무|바다)/.test(document.querySelector('[data-play-result]').textContent), null, { timeout: 4500 });
        if (await tool.locator('.play-legend li').count() !== 3 || await tool.locator('.play-legend .play-winner').count() !== 1) issue('Roulette choices or winner styling are missing');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await submit();
        if (!/뽑힌 항목:/.test(await result.textContent()) ||
            await tool.locator('.play-wheel').evaluate((node) => node.getAnimations().length)) issue('Roulette ignores reduced motion');
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        cases += 2;
      } else if (route === '/' + ladderPath) {
        const diagram = tool.locator('[data-play-ladder] svg');
        const buttons = tool.locator('.play-ladder-matches button');
        const trace = diagram.locator('polyline');
        const before = await trace.getAttribute('points');
        if (!await diagram.isVisible() || await diagram.locator('line').count() < 3 ||
            await buttons.count() !== 3 || !/^1\. 하늘→ [1-3]\. /.test(await buttons.first().textContent())) issue('Missing ladder diagram or participant results');
        await buttons.nth(1).click();
        if (await buttons.nth(1).getAttribute('aria-pressed') !== 'true' || await trace.getAttribute('points') === before) issue('Ladder trace did not follow the participant selection');
        cases += 2;
      } else {
        const teams = tool.locator('[data-play-teams] ul');
        if (await teams.count() !== 2 || await teams.nth(0).locator('li').count() !== 2 || await teams.nth(1).locator('li').count() !== 1 ||
            (await teams.locator('li').allTextContents()).sort().join() !== ['하늘', '나무', '바다'].sort().join()) issue('Teams are not balanced or members changed');
        cases++;
      }
      const copy = tool.locator('[data-play-copy]');
      if (await copy.count()) {
        if (!await copy.isVisible()) issue('Result copy button missing');
        if (engine === chromium) {
          await copy.click();
          await tool.locator('[data-play-copy-status]').waitFor({ state: 'visible' });
          const copied = await readClipboardText(page);
          const expected = route === '/play/roulette/' ? await result.textContent() : '하늘';
          if (!copied.includes(expected)) issue('Game copy is missing the displayed result');
          cases++;
        }
      }
      await tool.getByRole('button', { name: '지우기' }).click();
      if (await count.inputValue() !== '2' || await entries.count() !== 2 || await result.textContent() ||
          (await copy.count() && await copy.isVisible())) issue('Entry reset did not restore the default count and clear results');
      await count.selectOption('3');
      if (await tool.locator('[data-entry-input]').evaluateAll((inputs) => inputs.some((input) => input.value))) issue('Entry reset did not clear saved fields');
      cases++;
    }
  } finally {
    await context.setOffline(false);
    if (requests.length !== start) issue('Play interaction made a network request');
  }
}

async function auditViewport(origin) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, ...device, serviceWorkers: 'block' });
  if (engine === chromium) await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  else await context.addInitScript(() => {
    let value = '';
    Object.defineProperty(navigator.clipboard, 'readText', { value: async () => value });
    Object.defineProperty(navigator.clipboard, 'writeText', { value: async (text) => { value = text; } });
  });
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      console.error('CSP blocked ' + event.violatedDirective);
    });
  });
  await context.route('**/*', async (requestRoute) => {
    const request = requestRoute.request();
    const url = new URL(request.url());
    const versionedAsset = /^\/assets\/[^?]+\.(?:css|m?js|json|svg|png|jpe?g|webp|gif|avif|ico|webmanifest)$/i.test(url.pathname) &&
      /^\?v=[a-f0-9]{16}$/.test(url.search);
    if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method()) || (url.search && !versionedAsset)) {
      issue(`Blocked request: ${request.method()} ${url.origin}${url.pathname}`);
      await requestRoute.abort();
    } else await requestRoute.continue();
  });
  await context.routeWebSocket(/.*/, (socket) => {
    issue('Blocked WebSocket: ' + new URL(socket.url()).origin);
    socket.close();
  });
  context.on('request', (request) => {
    const url = new URL(request.url());
    requests.push({ route, width, method: request.method(), protocol: url.protocol, url: url.origin + url.pathname, hasQuery: Boolean(url.search) });
  });
  context.on('response', (response) => {
    if (response.status() >= 400) issue(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
  });
  const page = await context.newPage();
  if (width === widths[0]) await checkLinks(page, origin);
  await page.clock.setFixedTime(new Date('2026-05-24T15:05:00Z'));
  page.on('pageerror', (error) => issue('Page error: ' + (error.stack || error.message)));
  page.on('console', (message) => {
    if (message.type() === 'error') issue('Console: ' + message.text());
  });
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#075'; ctx.fillRect(14, 10, 36, 48);
    return canvas.toDataURL().split(',')[1];
  });
  const imageFixture = { name: 'audit.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  const jpeg = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 16;
    return canvas.toDataURL('image/jpeg').split(',')[1];
  });
  const jpegFixture = { name: 'audit.jpg', mimeType: 'image/jpeg', buffer: jpegWithGPS(Buffer.from(jpeg, 'base64')) };
  const heicFixture = { name: 'audit.heic', mimeType: 'image/heic', buffer: await readFile(new URL('./test/sample.heic', import.meta.url)) };

  try {
    for (route of [...routes, ...detailTemplates]) {
      try {
        const response = await page.goto(origin + route, { waitUntil: 'load' });
        if (!response?.ok()) issue('Page did not return 200');
        const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (await overflow() > 1) issue('Page overflows horizontally');
        const layoutIssues = await page.evaluate(() => {
          const found = [];
          const standalone = location.pathname === '/assets/background-removal/';
          if (document.querySelectorAll('h1').length !== 1 || (!standalone && !document.querySelector('.site-foot a'))) found.push('Missing or duplicate heading/footer');
          const controls = document.querySelectorAll(standalone ? '#refineNum, #bgColor' :
            '.site-head :is(button, .home-link, .play-head-link), main :is(button, .button, select, input:not([type=checkbox], [type=radio], [type=range]))');
          for (const control of controls) {
            const { width, height } = control.getBoundingClientRect();
            if (width > 0 && height > 0 && height < 43.75) found.push('Control under 44px: ' + (control.id || control.name || control.textContent.trim()));
          }
          const images = [...document.querySelectorAll('img[src]')].filter((img) => img.complete && !img.naturalWidth);
          if (images.length) found.push('Broken image: ' + images.map((img) => img.getAttribute('src')).join(', '));
          return found;
        });
        caseFailures(layoutIssues);
        if (route === '/studio/') {
          if (await page.locator('.studio-card').count() !== studioApps.length) issue('Creative studio apps missing');
          if (!await page.locator('.studio-head-link').isVisible()) issue('Creative studio header link missing');
          cases += 2;
        } else if (studioApps.some(app => '/' + app.path === route)) {
          const frame = page.locator('[data-studio-frame]');
          if (await frame.getAttribute('src') || await frame.getAttribute('sandbox') !== 'allow-scripts allow-downloads') issue('Editor should load on demand in isolated sandbox');
          cases++;
        }
        const aligned = route === '/assets/background-removal/' || await page.evaluate(() => {
          const edge = (selector) => document.querySelector(selector).getBoundingClientRect();
          const frame = edge('.page-grid');
          const sidebar = document.querySelector('.sidebar');
          const main = edge('.page-grid main');
          const near = (a, b) => Math.abs(a - b) <= 1;
          return near(edge('.brand').left, frame.left)
            && near(edge('.home-link').right, main.right)
            && (sidebar.hidden ? near(main.left, frame.left) : near(edge('.sidebar').left, frame.left) && near(edge('.sidebar').top, main.top));
        });
        if (!aligned) issue('Header, sidebar and content edges do not align');
        if (route === '/') {
          const sidebar = page.locator('.sidebar');
          const toggle = page.locator('.nav-toggle');
          if (await toggle.isVisible()) await toggle.click();
          const categories = sidebar.locator('.nav-category > details');
          for (const category of await categories.all()) {
            const summary = category.locator('summary');
            await summary.press('Enter');
            if (await category.getAttribute('open') === null) issue('Navigation category failed to expand');
            const undersized = await category.locator('summary, a').evaluateAll(nodes => nodes.some(node => node.getBoundingClientRect().height < 44));
            if (undersized) issue('Navigation category has a target under 44px');
            await summary.press('Enter');
            if (await category.getAttribute('open') !== null) issue('Navigation category failed to collapse');
          }
          if (!await toggle.isVisible() && !await sidebar.evaluate(node => getComputedStyle(node).position === 'sticky' && getComputedStyle(node).overflowY === 'auto')) {
            issue('Desktop navigation is not sticky and independently scrollable');
          }
          await sidebar.getByRole('link', { name: '바로가기 검색' }).click();
          if (!await page.locator('#shortcut-search').evaluate(input => input === document.activeElement) ||
              (await toggle.isVisible() && await sidebar.isVisible())) issue('Sidebar shortcut did not focus search');
          cases++;
          const home = await page.evaluate(() => {
            const heading = document.querySelector('#shortcuts').getBoundingClientRect();
            const input = document.querySelector('[data-dashboard-search]').getBoundingClientRect();
            const card = document.querySelector('.dashboard-card-head h2 a');
            const intro = document.querySelector('.home-hero .intro');
            return {
              desktopAlignment: Math.abs(heading.top + heading.height / 2 - input.top - input.height / 2),
              mobileStack: heading.bottom < input.top,
              plainCategory: getComputedStyle(card).textDecorationLine === 'none',
              heroWrap: getComputedStyle(intro).wordBreak === 'keep-all' && intro.textContent.includes('기능을\u00a0바로'),
            };
          });
          if ((width === 1440 && home.desktopAlignment > 3) || (width < 768 && !home.mobileStack)) issue('Shortcut heading and search placement are misaligned');
          if (!home.plainCategory || !home.heroWrap) issue('Home card title or hero wrapping styles are incorrect');
        }
        if (screenshotDir) await page.screenshot({ path: join(screenshotDir, `${profile}-${width}-${route.split('/').filter(Boolean).join('_') || 'home'}.png`) });
        layouts++;
        if (detailTemplates.includes(route)) continue;
        if (route === '/') {
          const branding = await page.evaluate(() => ['.brand img', '.home-hero-art'].every((selector) => document.querySelector(selector)?.naturalWidth > 0));
          if (!branding) issue('Home branding image failed to load');
          const sameHeaderRow = await page.evaluate(() => {
            const midpoint = (selector) => {
              const { top, height } = document.querySelector(selector).getBoundingClientRect();
              return top + height / 2;
            };
            return Math.abs(midpoint('.brand') - midpoint('.home-link')) < 2;
          });
          if (!sameHeaderRow) issue('Branded header wraps the home link onto another row');
          cases++;
          const search = page.locator('[data-dashboard-search]');
          const matches = page.locator('[data-dashboard-results] li:not([hidden]) > a');
          await page.keyboard.press('/');
          if (!await search.evaluate((input) => document.activeElement === input)) issue('Shortcut search hotkey did not focus the input');
          for (const [query, first, related] of [
            ['나이', 'age', 'date-difference'],
            ['집', 'rent-conversion', 'subscription-score'],
            ['방', 'rent-conversion', 'subscription-score'],
            ['주거', 'rent-conversion', 'subscription-score'],
            ['ㅇㅂ', 'salary-calculator'],
            ['디데히', 'date-difference'],
            ['퇴사', 'severance-pay', 'unemployment-pay'],
            ['pdf', 'pdf-merge', 'pdf-split'],
          ]) {
            await search.fill(query);
            const paths = await matches.evaluateAll((links) => links.map((link) => link.getAttribute('href')));
            if (paths[0] !== `./tools/${first}/` || (related && !paths.includes(`./tools/${related}/`))) issue('Incorrect shortcut matches for ' + query);
            if (await overflow() > 1) issue('Shortcut results overflow horizontally');
            cases++;
          }
          await search.press('ArrowDown');
          await page.keyboard.press('ArrowDown');
          if (await matches.nth(1).evaluate((link) => document.activeElement !== link)) issue('Shortcut result keyboard navigation failed');
          await page.keyboard.press('Escape');
          if (!await search.evaluate((input) => document.activeElement === input)) issue('Shortcut search Escape did not return focus');
          for (const query of ['트리', '크리스마스', '소원']) {
            await search.fill(query);
            if (await matches.first().getAttribute('href') !== './info/christmas-wish-tree/') issue('Wish tree shortcut missing for ' + query);
            cases++;
          }
          for (const query of ['포츈쿠키', '프롬프트']) {
            await search.fill(query);
            if (await matches.first().getAttribute('href') !== './play/prompt-fortune-cookie/') issue('Fortune cookie shortcut missing for ' + query);
            cases++;
          }
          await search.fill('랩타임');
          if (await matches.first().getAttribute('href') !== './tools/timer-stopwatch/') issue('Timer and stopwatch shortcut missing for 랩타임');
          cases++;
          await search.fill('없는결과확인');
          const suggestions = page.locator('[data-dashboard-empty]');
          if (!await suggestions.isVisible()) issue('No shortcut suggestions for an unmatched query');
          await suggestions.getByRole('button', { name: '집', exact: true }).click();
          if (await search.inputValue() !== '집' || await matches.count() < 6) issue('Shortcut suggestion did not run the related search');
          await search.fill('');
          if (!await page.locator('[data-dashboard-card]').first().isVisible()) issue('Clearing search did not restore shortcut cards');
          if (await page.getByText('연봉 실수령액 계산기와 공식 계산 기준 보기', { exact: true }).count() ||
              await page.locator('main form[id="calculator"]').count()) issue('Standalone salary content remains on the home page');
          if (await page.locator('.nav-toggle').isVisible()) {
            const toggle = page.locator('.nav-toggle');
            if (device) await toggle.tap();
            else await toggle.click();
            if (await toggle.getAttribute('aria-expanded') !== 'true' || !await page.locator('.sidebar').isVisible()) issue('Mobile navigation did not open');
            await page.keyboard.press('Escape');
            if (await toggle.getAttribute('aria-expanded') !== 'false') issue('Mobile navigation did not close on Escape');
          }
          cases += 3;
        }
        if (route === '/info/support-calendar/') {
          const main = page.locator('main');
          const schedules = await main.locator('time').evaluateAll((nodes) => nodes.map((time) => time.dateTime));
          if (schedules.join() !== '2026-12-01,2026-06-15,2026-12-31,2026-08-07,2026-12-31' ||
              await main.locator('.support-schedule > li').count() !== 4 ||
              !await main.getByRole('link', { name: '국가법령정보센터 · 취업지원 신청 근거' }).isVisible() ||
              !await main.getByRole('link', { name: '국민취업지원제도 접수처' }).isVisible() ||
              !await main.getByText('접수 일정은 신청처에서 확인', { exact: true }).isVisible()) issue('Missing official support application dates or notice');
          cases++;
        }
        if (route === '/news/korea/' && !await page.getByRole('link', { name: '우아한형제들 기술블로그 원문' }).isVisible()) {
          issue('Missing Woowahan official source link');
        }
        if (route.startsWith('/info/holidays/')) {
          const calendar = await page.locator('.calendar-grid').evaluate((grid) => {
            const current = grid.querySelector('[aria-current="date"]');
            return {
              months: grid.children.length,
              columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
              today: current?.dateTime ?? null,
              substitute: grid.querySelector('.long-break.substitute time[datetime$="-05-25"]')?.dateTime ?? null,
            };
          });
          const is2026 = route.endsWith('/2026/');
          const columns = width <= 544 ? 1 : width <= 1056 ? 2 : 3;
          if (calendar.months !== 12 || calendar.columns !== columns) issue('Incorrect calendar layout');
          if (calendar.today !== (is2026 ? '2026-05-25' : null) || (is2026 && calendar.substitute !== '2026-05-25')) {
            issue('Incorrect Korean-time today or substitute holiday indicator');
          }
          if (await page.locator('.calendar-years a[aria-current="page"]').getAttribute('href') !== '../../..' + route) {
            issue('Incorrect active calendar year');
          }
          cases++;
        }
        if (route === '/ops-7f3a9c2d/') {
          const evidence = page.locator('#official-value-evidence');
          const group = evidence.locator('details').first();
          await group.locator('summary').click();
          if (!await group.getByRole('link', { name: '기관 원문' }).first().isVisible() ||
              !/2026-01-01/.test(await group.textContent()) || await overflow() > 1) {
            issue('Official value evidence is missing or overflows');
          }
          cases++;
          const activePanel = page.locator('section[aria-labelledby="admin-now-title"]');
          const titles = await activePanel.getByRole('heading', { level: 3 }).allTextContents();
          const activeTitles = [...activeWork].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(({ title }) => title);
          if (!await activePanel.locator('#admin-now-title').isVisible() || JSON.stringify(titles) !== JSON.stringify(activeTitles) ||
              (!activeWork.length && !await activePanel.getByText('현재 진행 중인 작업 없음', { exact: true }).isVisible())) {
            issue('Incorrect admin active work');
          }
          const expected = sortAdminTimeline(adminTimeline);
          const rows = page.locator('.admin-timeline tbody > tr[id]');
          const actual = await rows.evaluateAll((nodes) => nodes.map((row) => ({
            id: row.id,
            text: Array.from(row.cells).slice(0, 5).map((cell) => {
              const node = cell.cloneNode(true);
              node.querySelector('.admin-cell-label')?.remove();
              return node.textContent.trim();
            }),
            links: Array.from(row.cells[5].querySelectorAll('a'), (link) => link.href),
            items: Array.from(row.nextElementSibling.querySelectorAll('.admin-audit-items > li'), (item) => ({
              status: item.dataset.auditStatus,
              requirement: item.firstChild.nextSibling.textContent.trim().replace(/^—\s*/, ''),
              note: item.querySelector('p').textContent.trim(),
              links: Array.from(item.querySelectorAll('a'), (link) => link.href),
            })),
          })));
          const reference = expected.map(({ id, time, request, reflection, status, reason, links, items }) => ({
            id, text: [time, request, reflection, status, reason ?? '—'], links: links.map((link) => new URL(link).href),
            items: items.map(({ status, requirement, evidence, reason, links }) => ({
              status, requirement, note: evidence ?? reason, links: links.map((link) => new URL(link).href),
            })),
          }));
          if (JSON.stringify(actual) !== JSON.stringify(reference)) issue('Live audit timeline differs from exported audit data');
          const details = page.locator('[data-request-id="writing-tools"]');
          await details.locator('summary').click();
          const list = details.locator('.admin-audit-items');
          if (!await list.isVisible() || await overflow() > 1 || (width === 1440 && (await list.boundingBox()).width < 360)) {
            issue('Admin audit details are hidden, cramped or overflow');
          }
          const brokenLinks = await page.locator('.admin-evidence-links a:visible').evaluateAll((links) => links.some((link) => {
            const range = document.createRange();
            range.selectNodeContents(link);
            return range.getClientRects().length !== 1 || link.textContent.includes('/');
          }));
          if (brokenLinks) issue('Admin evidence is not displayed as short, single-line labels');
          const filters = page.getByRole('group', { name: '타임라인 상태 필터' });
          for (const status of ['진행중', '대기', '부분', '미확인', '실패', '완료', '제외', '전체']) {
            const button = filters.getByRole('button', { name: status, exact: true });
            await button.click();
            const visible = await rows.evaluateAll((nodes) => nodes.filter((row) => !row.hidden).map((row) => row.id));
            const referenceIds = expected.filter((row) => status === '전체' || row.status === status).map(({ id }) => id);
            if (JSON.stringify(visible) !== JSON.stringify(referenceIds) ||
                await rows.evaluateAll((nodes) => nodes.some((row) => row.hidden !== row.nextElementSibling.hidden ||
                  row.hidden !== (getComputedStyle(row).display === 'none') ||
                  row.hidden !== (getComputedStyle(row.nextElementSibling).display === 'none'))) ||
                await button.getAttribute('aria-pressed') !== 'true' ||
                await filters.getByRole('button', { pressed: true }).count() !== 1 ||
                await overflow() > 1) issue('Admin timeline filter mismatch: ' + status);
            cases++;
          }
          cases += 3;
        }
        if (route === '/ops-7f3a9c2d/recommendations/') {
          if (!await page.getByText(/한 번에 최대 1건/).isVisible() ||
              !await page.getByRole('heading', { name: /^최근 점검:/ }).isVisible()) issue('Automatic feature selection criteria or review outcome missing');
          const cards = page.locator('.proposal-card');
          if (await cards.count() < 3 || !await cards.first().getByText('왜 필요하나요?', { exact: true }).isVisible()) issue('Missing proposal detail');
          cases += 2;
        }
        if (newsSections.some(({ path }) => '/' + path === route)) {
          const articles = page.locator('[data-news-source]');
          const sources = [...new Set(await articles.evaluateAll(nodes => nodes.flatMap(({ dataset }) => [dataset.newsSource, ...(dataset.newsRelated || '').split(' ').filter(Boolean)])))];
          const featured = newsFeeds.find(({ id, featured }) => featured && sources.includes(id));
          if (featured && sources[0] !== featured.id) issue('Featured news source is not first: ' + featured.id);
          const filters = page.locator('[data-news-filter]');
          if (await filters.count() !== (sources.length > 1 ? sources.length + 1 : 0)) issue('Incorrect number of news source filters');
          if (sources.length > 1) {
            for (const source of sources) {
              const filter = page.locator(`[data-news-filter="${source}"]`);
              await filter.click({ timeout: 5000 });
              if (new URL(page.url()).hash !== '#source-' + source) issue('Missing shareable source tab URL: ' + source);
              await page.reload();
              const filtered = await page.locator('[data-news-source]:visible').evaluateAll((nodes) => nodes.map(({ dataset }) => [dataset.newsSource, ...(dataset.newsRelated || '').split(' ')]));
              if (await filter.getAttribute('aria-pressed') !== 'true' ||
                  !filtered.length || !filtered.every(ids => ids.includes(source))) issue('Incorrect source filter: ' + source);
              await page.locator('[data-news-filter=""]').click();
              cases++;
            }
          }
          if (await articles.count()) {
            const search = page.locator('[data-news-search]');
            const title = (await articles.first().locator('h2').innerText()).slice(0, 30);
            await search.fill(title);
            if (!await page.locator('[data-news-source]:visible').count()) issue('News title search failed');
            await search.fill('everyhub-no-such-news-fixture');
            if (await page.locator('[data-news-source]:visible').count() || !await page.locator('[data-news-empty]').isVisible()) issue('News search empty state mismatch');
            await page.locator('[data-news-reset]').click();
            if (await page.locator('[data-news-source]:visible').count() !== await articles.count()) issue('News reset failed');
            await page.locator('[data-news-sort]').selectOption('newest');
            const dates = await articles.evaluateAll(nodes => nodes.map(node => node.dataset.newsDate));
            if (dates.some((date, index) => index && date > dates[index - 1])) issue('News newest sort failed');
            await page.clock.setFixedTime(new Date());
            await page.locator('[data-news-period]').selectOption('7');
            const outdated = await page.locator('[data-news-source]:visible').evaluateAll(nodes => nodes.some(node => Date.parse(node.dataset.newsDate) < Date.now() - 7 * 86_400_000));
            if (outdated) issue('News period filter failed');
            await page.locator('[data-news-reset]').click();
            await page.clock.setFixedTime(new Date('2026-05-24T15:05:00Z'));
            cases += 5;
          }
        }
        if (route === '/tools/background-removal/') {
          const embedded = page.frameLocator('iframe');
          if (!await embedded.locator('input[value="portrait"]').isChecked() ||
              !await embedded.locator('#solo').isChecked() || await embedded.locator('#precise').isChecked()) {
            issue('Default should run one automatic portrait pass');
          }
          if (width === widths[0]) {
            await embedded.locator('input[value="fast"]').check();
            if (await embedded.locator('#solo').isVisible()) issue('Portrait controls visible in fast mode');
            if (await embedded.locator('#precise').isChecked()) issue('Fast mode did not disable refinement');
            await embedded.locator('#prepare').click();
            await embedded.locator('#prepare[aria-pressed="true"]').waitFor({ timeout: 60_000 });
            await context.setOffline(true);
            const before = requests.length;
            try {
              await embedded.locator('#file').setInputFiles(imageFixture);
              await embedded.locator('.save:enabled').waitFor({ timeout: 60_000 });
              await embedded.locator('.edit').click();
              await embedded.locator('#editorCancel').click();
              const [download] = await Promise.all([page.waitForEvent('download'), embedded.locator('.save').click()]);
              const bytes = await readFile(await download.path());
              if (bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a') issue('Invalid offline PNG');
              await embedded.locator('#clearAll').click();
              const traffic = requests.slice(before).filter(({ protocol }) => ['http:', 'https:'].includes(protocol));
              if (traffic.length) issue('Background removal made a request after offline preparation: ' + traffic.map(r => r.url).join(', '));
              cases += 4;
            } finally { await context.setOffline(false); }
            await embedded.locator('#prepare').click();
            await embedded.locator('#prepare[aria-pressed="false"]').waitFor();
          }
          await embedded.locator('input[value="portrait"]').check();
          await embedded.locator('#precise').uncheck();
          await embedded.locator('#file').setInputFiles(imageFixture);
          await embedded.locator('.save:enabled').first().waitFor({ timeout: 60_000 });
          if (!/인물 자동 · 잔머리 보정/.test(await embedded.locator('.state').first().innerText())) issue('Automatic portrait refinement did not finish');
          if (width === widths[0]) {
            const before = requests.length;
            for (const solo of [false, true]) {
              await embedded.locator('#solo').setChecked(solo);
              await embedded.locator('.save:enabled').first().waitFor({ timeout: 60_000 });
              if (!/이전 AI 결과 재사용/.test(await embedded.locator('.state').first().innerText())) issue('Portrait option reran the model');
            }
            if (requests.slice(before).some(r => ['http:', 'https:'].includes(r.protocol))) issue('Portrait option made a network request');
            cases += 2;
          }
          cases++;
          continue;
        }
        if (route === '/housing/move-in-checklist/') {
          const sections = page.locator('main section');
          if (!/30일 이내/.test(await sections.nth(0).textContent()) ||
              !/확정일자가 부여된/.test(await sections.nth(1).textContent()) ||
              !/14일 이내/.test(await sections.nth(2).textContent())) issue('Move-in steps are missing the official deadlines or deemed date rule');
          const links = await page.locator('main a[href^="https:"]').evaluateAll(nodes => nodes.map(node => new URL(node.href).hostname));
          if (!['www.gov.kr', 'www.iros.go.kr', 'rtms.molit.go.kr', 'www.law.go.kr'].every(host => links.includes(host))) {
            issue('Move-in checklist is missing an official link');
          }
          cases++;
        }
        if (route.startsWith('/play/') || route === '/' + ladderPath) {
          if (await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content').then((policy) => !policy?.includes("connect-src 'none'"))) {
            issue('Play page does not block connections');
          }
          cases++;
          if (route === '/play/') {
            for (const { path } of playItems) if (await page.locator(`main a[href="../${path}"]`).count() !== 1) issue('Play hub link missing: ' + path);
          } else {
            await auditPlayTool(page, context);
            if (await overflow() > 1) issue('Play page overflows after interaction');
          }
          continue;
        }
        const form = page.locator('main form');
        if (!await form.count()) continue;
        forms++;
        if (route === '/info/christmas-wish-tree/') {
          const input = form.getByLabel('소원', { exact: true });
          const count = page.locator('[data-wish-count]');
          const wishes = page.locator('[data-wish-list] li');
          const canvas = page.locator('.wish-canvas');
          const motion = page.getByRole('button', { name: '움직임 멈추기' });
          const start = requests.length;
          const frame = () => canvas.evaluate(node => node.toDataURL());
          const frameChanged = previous => document.querySelector('.wish-canvas').toDataURL() !== previous;
          await page.bringToFront();
          await context.setOffline(true);
          try {
            if (await count.textContent() !== '0' || !await page.getByText(/예시 소원 40개/).isVisible() ||
                await form.getByRole('button', { name: /초기화/ }).count() !== 1) issue('Wish tree starts without its personal counter, sample disclosure, or single reset');
            await motion.waitFor({ state: 'visible' });
            const initial = await frame();
            await waitForCase(page, 'wish tree startup motion', frameChanged, initial);
            await input.press('Enter');
            await form.getByText('소원을 입력해 주세요.', { exact: true }).waitFor();
            await input.fill('가'.repeat(31));
            await input.press('Enter');
            await form.getByText('소원은 30자 이내로 적어 주세요.', { exact: true }).waitFor();
            const text = '<b>행복</b> 🎄';
            await input.fill('  ' + text + '  ');
            await input.press('Enter');
            if (await count.textContent() !== '1' || await wishes.first().textContent() !== text ||
                await wishes.locator('b').count() || await input.inputValue()) issue('Wish submission did not trim, escape, or update the accessible list');
            const moving = await frame();
            await waitForCase(page, 'wish tree motion after adding a wish', frameChanged, moving);
            await motion.click();
            const still = await frame();
            await page.waitForTimeout(150);
            if (await frame() !== still) issue('Wish tree kept moving after pause');
            await page.getByRole('button', { name: '움직임 켜기' }).click();
            await waitForCase(page, 'wish tree resumed motion', frameChanged, still);
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await waitForCase(page, 'wish tree reduced motion preference', () => matchMedia('(prefers-reduced-motion: reduce)').matches);
            await page.locator('[data-wish-motion]').waitFor({ state: 'hidden' });
            const reduced = await frame();
            await page.waitForTimeout(150);
            if (await frame() !== reduced) issue('Wish tree ignored reduced-motion preference');
            if (requests.length !== start) issue('Wish submission or animation controls made a network request');
            cases += 6;
          } finally {
            await context.setOffline(false);
            await page.emulateMedia({ reducedMotion: null });
          }
          await page.reload();
          if (await wishes.count() !== 1 || await count.textContent() !== '1') issue('Wish did not persist on reload');
          const resetStart = requests.length;
          await form.getByRole('button', { name: '초기화', exact: true }).click();
          if (await count.textContent() !== '0' || await wishes.count() ||
              !await page.getByText(/예시 소원 40개/).isVisible() || requests.length !== resetStart) issue('Wish reset did not preserve samples or made a request');
          await page.reload();
          if (await count.textContent() !== '0') issue('Wish reset did not persist on reload');
          await page.emulateMedia({ reducedMotion: 'reduce' });
          try {
            await page.reload();
            await input.waitFor();
            await waitForCase(page, 'wish tree resized canvas', () => {
              const node = document.querySelector('.wish-canvas');
              return node.getContext('2d').getImageData(Math.floor(node.width / 2), Math.floor(node.height * .91), 1, 1).data[3] === 255;
            });
            const initial = await frame();
            await page.waitForTimeout(150);
            if (await page.locator('[data-wish-motion]').isVisible() || await frame() !== initial) issue('Wish tree did not start still with reduced motion');
          } finally {
            await page.emulateMedia({ reducedMotion: null });
          }
          cases += 6;
          continue;
        }
        if (route === '/tools/timer-stopwatch/') {
          await page.waitForLoadState('networkidle');
          const homeScreenIcon = await page.locator('link[rel="apple-touch-icon"]').evaluate(link => link.href);
          let interactionRequests = 0;
          const recordInteraction = (request) => {
            const browserIcon = request.method() === 'GET' && request.resourceType() === 'other' && request.url() === homeScreenIcon;
            if (!browserIcon) interactionRequests++;
          };
          const title = await page.title();
          const timer = form.locator('[data-timer-display]');
          const toggle = form.locator('[data-timer-toggle]');
          const status = form.locator('[data-timer-status]');
          const reset = form.locator('[data-timer-reset]');
          const hours = form.getByLabel('시', { exact: true });
          const minutes = form.getByLabel('분', { exact: true });
          const seconds = form.getByLabel('초', { exact: true });
          const stopwatch = form.locator('[data-stopwatch-display]');
          const stopwatchToggle = form.locator('[data-stopwatch-toggle]');
          const lap = form.locator('[data-stopwatch-lap]');
          const copy = form.locator('[data-stopwatch-copy]');
          const rows = form.locator('.time-laps tbody tr');
          const copyStatus = form.locator('[data-stopwatch-status]');
          const saved = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
          const before = await saved();
          await page.emulateMedia({ reducedMotion: 'reduce' });
          context.on('request', recordInteraction);
          try {
            await toggle.press('Enter');
            if (await form.locator('.utility-error').textContent() !== '1초 이상을 설정하세요.' ||
                await timer.textContent() !== '00:00:00' || !await lap.isDisabled() ||
                !await copy.isDisabled() || await rows.count()) issue('Empty timer or lap state is invalid');
            await seconds.fill('1.5');
            await toggle.click();
            if (await form.locator('.utility-error').textContent() !== '초 칸에 0~59 사이의 정수를 입력하세요.') issue('Timer accepted a fraction');
            await hours.fill('100');
            await toggle.click();
            if (await form.locator('.utility-error').textContent() !== '시 칸에 0~99 사이의 정수를 입력하세요.') issue('Timer accepted an hour over the limit');
            await hours.fill('99');
            await minutes.fill('59');
            await seconds.fill('59');
            await toggle.click();
            if (await timer.textContent() !== '99:59:59' || !(await page.title()).startsWith('99:59:59') ||
                !await seconds.isDisabled()) issue('Timer rejected the upper limit or did not start');
            await reset.click();
            if (await timer.textContent() !== '00:00:00' || await seconds.inputValue() !== '0' ||
                await page.title() !== title) issue('Timer reset did not clear the settings, display or title');
            for (const value of [1, 3, 5, 10, 25]) {
              await form.locator(`[data-timer-preset="${value}"]`).click();
              if (await timer.textContent() !== `00:${String(value).padStart(2, '0')}:00`) issue('Incorrect timer preset: ' + value);
            }
            await minutes.fill('0');
            await seconds.fill('1');
            await seconds.press('Enter');
            await status.filter({ hasText: '타이머가 끝났습니다.' }).waitFor({ timeout: 5000 });
            if (await timer.textContent() !== '00:00:00' || await page.title() !== title ||
                await seconds.isDisabled()) issue('Timer completion did not restore the title or controls');
            await form.locator('[data-timer-preset="1"]').click();
            await toggle.click();
            await toggle.click();
            const paused = await timer.textContent();
            if (await toggle.textContent() !== '재개' || !await status.isVisible()) issue('Timer did not pause');
            await toggle.click();
            if (await toggle.textContent() !== '일시정지' || await timer.textContent() !== paused) issue('Timer did not resume from its paused time');
            await reset.click();
            await stopwatchToggle.press('Enter');
            await stopwatch.filter({ hasNotText: '00:00:00.00' }).waitFor();
            await lap.press('Enter');
            await stopwatchToggle.click();
            const stopped = await stopwatch.textContent();
            if (!await lap.isDisabled() || await stopwatchToggle.textContent() !== '재개') issue('Stopwatch did not stop');
            await stopwatchToggle.click();
            await stopwatch.filter({ hasNotText: stopped }).waitFor();
            await lap.click();
            await stopwatchToggle.click();
            const records = await rows.evaluateAll((rows) => rows.map((row) => Array.from(row.cells, (cell) => cell.textContent)));
            if (records.length !== 2 || records[0][1] !== records[0][2] ||
                records[1][1] >= records[1][2] || records[1][2] <= records[0][2]) issue('Lap split times and totals are inconsistent');
            await copy.click();
            await copyStatus.filter({ hasText: '랩을 복사했습니다.' }).waitFor();
            const copied = await readClipboardText(page);
            if (copied !== ['회차\t구간 시간\t누적 시간', ...records.map((row) => row.join('\t'))].join('\n')) issue('Copy did not preserve the lap records');
            if (await overflow() > 1) issue('Time tool overflows horizontally after recording laps');
            await page.evaluate(() => {
              const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
              const writeText = () => new Promise((resolve) => {
                window.finishAuditLapCopy = () => {
                  if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
                  else delete navigator.clipboard;
                  delete window.finishAuditLapCopy;
                  resolve();
                };
              });
              Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
            });
            await copy.click();
            await form.locator('[data-stopwatch-reset]').click();
            if (await stopwatch.textContent() !== '00:00:00.00' || await rows.count() ||
                !await lap.isDisabled() || !await copy.isDisabled()) issue('Stopwatch reset left time or lap records');
            await stopwatchToggle.click();
            await lap.click();
            await stopwatchToggle.click();
            await page.evaluate(() => window.finishAuditLapCopy());
            if (await copyStatus.textContent() !== '1번째 랩을 기록했습니다.') issue('An earlier clipboard result replaced the current lap message');
            await form.locator('[data-stopwatch-reset]').click();
            if (await saved() !== before) issue('Time tool persisted its inputs or records');
            if (interactionRequests) issue('Timer or stopwatch interaction made a network request');
            cases += 14;
          } finally {
            context.off('request', recordInteraction);
            await page.emulateMedia({ reducedMotion: null });
          }
          continue;
        }
        if (route === '/tools/csv-json-converter/') {
          const start = requests.length;
          const text = form.locator('[name="text"]');
          const mode = form.locator('[name="direction"]');
          const delimiter = form.locator('[name="delimiter"]');
          const output = form.locator('output');
          const submit = form.locator('[type="submit"]');
          const save = form.locator('.utility-download');
          const copy = form.locator('.convenience-copy');
          await context.setOffline(true);
          try {
            await page.evaluate(() => navigator.clipboard.writeText('이름;번호\n하나;001'));
            await form.getByRole('button', { name: '붙여 넣기' }).click();
            await page.waitForFunction(() => document.querySelector('[name="text"]').value.includes('001'));
            await delimiter.selectOption('semicolon');
            await submit.click();
            if (JSON.parse(await output.textContent())[0].번호 !== '001') issue('CSV paste did not preserve string cells');

            const fixture = '\uFEFF이름,메모\r\n하나,"첫 줄, ""인용""\r\n둘째 줄"\r\n';
            await delimiter.selectOption('comma');
            await form.locator('[name="file"]').setInputFiles({ name: 'audit.csv', mimeType: 'text/csv', buffer: Buffer.from(fixture) });
            await form.getByText('파일을 읽었습니다.', { exact: false }).waitFor();
            await submit.click();
            const json = await output.textContent();
            if (JSON.parse(json)[0].메모 !== '첫 줄, "인용"\r\n둘째 줄') issue('CSV file lost escaping or embedded CRLF');
            const downloaded = page.waitForEvent('download');
            await save.click();
            const file = await downloaded;
            if (file.suggestedFilename() !== 'converted.json' || await readFile(await file.path(), 'utf8') !== json) issue('JSON download did not match result');
            await copy.click();
            if (await readClipboardText(page) !== json) issue('Copy did not preserve the JSON result');

            await mode.selectOption('json-to-csv');
            await delimiter.selectOption('tab');
            await text.fill('[{"명":"=1+1","번호":"007"}]');
            await submit.click();
            const tsv = "명\t번호\r\n'=1+1\t007\r\n";
            if (await output.textContent() !== tsv) issue('JSON export lost tab separator, formula protection, or final line break');
            const waiting = page.waitForEvent('download');
            await save.click();
            const exported = await waiting;
            if (exported.suggestedFilename() !== 'converted.tsv' || await readFile(await exported.path(), 'utf8') !== tsv) issue('TSV download did not match result');
            await form.locator('[name="protect"]').uncheck();
            await submit.click();
            if (!(await output.textContent()).includes('\t007\r\n') || (await output.textContent()).includes("'=1+1")) issue('Disabling protection did not preserve the original string');

            await text.fill('[{"한글":[]}]');
            await submit.click();
            await form.getByText('중첩 객체나 배열은 변환할 수 없습니다.', { exact: true }).waitFor();
            if (await save.isVisible() || !await copy.isDisabled()) issue('Invalid input left a copyable or downloadable result');
            await form.locator('[name="file"]').setInputFiles({ name: 'invalid.csv', mimeType: 'text/csv', buffer: Buffer.from([0xff, 0xff]) });
            await form.getByText('UTF-8 파일을 읽을 수 없습니다.', { exact: false }).waitFor();
            await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
            if (await text.inputValue() || await output.textContent() || await save.isVisible() || await mode.inputValue() !== 'csv-to-json') issue('Converter did not reset cleanly');
            if (requests.length !== start) issue('CSV/JSON paste, file read, conversion, copy, or download made a network request');
            cases += 9;
          } finally { await context.setOffline(false); }
          continue;
        }
        if (route === '/tools/photo-location/') {
          const start = requests.length;
          await context.setOffline(true);
          try {
            const input = form.locator('[name="file"]');
            const save = form.locator('.utility-download');
            const submit = form.locator('[type="submit"]');
            await input.setInputFiles(jpegFixture);
            await submit.click();
            await save.waitFor();
            if (!/위도 -37\.500000, 경도 127\.250000/.test(await form.locator('output').textContent())) issue('GPS coordinates not read');
            const downloaded = page.waitForEvent('download');
            await save.click();
            const file = await downloaded;
            const bytes = await readFile(await file.path());
            if (jpegLocation(Uint8Array.from(bytes).buffer) !== null || bytes.includes(Buffer.from('Exif'))) issue('Downloaded JPEG retains original EXIF');
            if (!await page.evaluate(async (base64) => {
              const image = new Image();
              image.src = 'data:image/jpeg;base64,' + base64;
              await image.decode();
              return image.naturalWidth === 16 && image.naturalHeight === 32;
            }, bytes.toString('base64'))) issue('EXIF orientation was not applied to the downloaded JPEG');
            await input.setInputFiles(invalidFile);
            await submit.click();
            await page.getByText('JPG 사진을 선택하세요.', { exact: true }).waitFor();
            if (await save.isVisible()) issue('Invalid JPEG produced a download');
            if (requests.length !== start) issue('Photo inspection, removal or download made a network request');
            cases += 4;
          } finally { await context.setOffline(false); }
          continue;
        }
        const fixture = route.includes('/pdf-') ? pdfFixture : imageFixture;
        const file = form.locator('input[type="file"]');
        const hasFile = await file.count();
        if (hasFile) await file.setInputFiles(await file.getAttribute('multiple') !== null ? [fixture, fixture] : fixture);
        for (const date of await form.locator('input[type="date"]:enabled').all()) {
          if (await date.isVisible() && !await date.inputValue()) await date.fill('2000-01-01');
        }
        const report = await form.evaluate((form) => {
          const failures = [];
          let cases = 0;
          const output = form.querySelector('output') ?? form.parentElement.querySelector('.tool-result, .net');
          const result = () => (output?.value ?? output?.textContent ?? '').trim();
          const badNumber = /(?:\b(?:NaN|Infinity)\b|∞)/;
          const fields = [...form.elements];
          const data = { first: '첫 줄', second: '다른 줄', pages: '1', people: '가\n나', choices: '당첨\n꽝',
            text: form.dataset.utility === 'json-formatter' ? '{"audit":1}' : '테스트 한 줄\n두 번째 줄' };
          if (fields.some((field) => field.name === 'preset')) {
            form.elements.preset.value = 'custom';
            form.elements.preset.dispatchEvent(new Event('input', { bubbles: true }));
          }
          for (const field of fields) {
            if (field.type === 'date' && !field.value) field.value = '2000-01-01';
            if ((field.type === 'textarea' || field.type === 'text') && !field.value) field.value = data[field.name] ?? '테스트';
            if (field.name === 'target' && field.type === 'number') field.value = '500';
          }
          if (!form.checkValidity()) failures.push('Valid fixture rejected');
          else if (!form.querySelector('.utility-download')) {
            form.requestSubmit();
            cases++;
            if (!result() || badNumber.test(result())) {
              const feedback = form.querySelector('[role="alert"]')?.textContent?.trim();
              failures.push('Missing or nonfinite result for valid fixture' + (feedback ? `: ${feedback}` : ''));
            }
          }
          const fuzz = (field, values) => {
            const original = field.value;
            for (const [value, mustReject] of values) {
              field.value = value;
              field.dispatchEvent(new Event('input', { bubbles: true }));
              const accepted = form.checkValidity();
              cases++;
              if (mustReject && accepted) failures.push(`${field.name || field.id} accepts invalid value ${JSON.stringify(value)}`);
              if (mustReject && field.type === 'date' && !/날짜를 입력해 주세요/.test(field.validationMessage)) {
                failures.push(`${field.name} missing friendly date validation`);
              }
              if (accepted && !form.querySelector('.utility-download')) {
                form.requestSubmit();
                if (badNumber.test(result())) failures.push(`${field.name || field.id} displays NaN/Infinity for ${value}`);
              }
            }
            field.value = original;
            field.dispatchEvent(new Event('input', { bubbles: true }));
          };
          for (const field of fields) {
            if (field.matches(':disabled')) continue;
            if (field.type === 'number') {
              fuzz(field, [['', field.required], ['abc', field.required], ['-1', Number(field.min) >= 0],
                ['0', Number(field.min) > 0], ['1e308', !!field.max], ...[field.min, field.max].filter(Boolean).map((value) => [value, false])]);
            } else if (field.type === 'date') {
              if (!field.min || !field.max) failures.push('Date field missing min/max');
              fuzz(field, [['', field.required], ['2026-02-29', true], ['123456-01-01', true], ['1899-12-31', true],
                ['2101-01-01', true], [field.min, false], [field.max, false]]);
            }
          }
          return { failures, cases };
        });
        caseFailures(report.failures);
        cases += report.cases;
        const download = form.locator('.utility-download');
        if (await download.count()) {
          const submit = () => form.locator('[type="submit"]').first().click();
          if (hasFile) {
            await file.setInputFiles(await file.getAttribute('multiple') !== null ? [invalidFile, invalidFile] : invalidFile);
            await submit();
            await form.locator('.utility-error:not(:empty)').waitFor({ timeout: 5000 });
            if (await download.isVisible()) issue('Invalid file produced a download');
            await file.setInputFiles(await file.getAttribute('multiple') !== null ? [fixture, fixture] : fixture);
            if (route === '/tools/passport-photo/') await form.locator('canvas').waitFor();
            cases++;
          }
          await submit();
          await download.waitFor({ timeout: 10000 });
          cases++;
          if (route === '/tools/pdf-merge/') {
            const count = form.locator('[data-pdf-file-count]');
            const list = form.locator('.utility-file-list li');
            if (await count.textContent() !== '선택한 PDF: 2개' || await list.count() !== 2) issue('PDF merge did not show two selected files');
            await file.setInputFiles(fixture);
            if (await count.textContent() !== '선택한 PDF: 1개' || await list.count() !== 1 || await download.isVisible()) issue('PDF merge did not update the selection or clear the download');
            await submit();
            await form.getByText('PDF를 두 개 이상 선택해 주세요.', { exact: true }).waitFor();
            await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
            if (await count.textContent() !== '선택한 PDF: 0개' || await list.count() || await download.isVisible()) issue('PDF merge reset did not clear the selection');
            cases += 3;
          }
          if (route === '/tools/pdf-split/') {
            const pages = form.locator('[name="pages"]');
            await pages.fill('１，１－１');
            await pages.press('Enter');
            await download.waitFor({ timeout: 10000 });
            if (await download.getAttribute('download') !== 'pdf-split.pdf') issue('Full-width page selection did not produce a PDF');
            await pages.fill('２');
            await submit();
            await form.getByText(/1~1 사이의 유효한 페이지/).waitFor();
            if (await download.isVisible()) issue('Out-of-range full-width page produced a download');
            cases += 2;
          }
          if (route === '/tools/image-resize/') {
            await file.setInputFiles(heicFixture);
            await submit();
            await download.waitFor({ timeout: 10000 });
            if (await download.getAttribute('download') !== 'image-12x8.jpg' ||
                !(await download.evaluate(async (link) => {
                  const image = new Image();
                  image.src = link.href;
                  await image.decode();
                  return image.naturalWidth === 12 && image.naturalHeight === 8;
                }))) {
              issue('HEIC did not produce a 12×8 JPEG');
            }
            cases++;
          }
          if (route === '/tools/passport-photo/') {
            await form.locator('[name="format"]').selectOption('custom');
            await form.locator('[name="width"]').fill('320');
            await form.locator('[name="height"]').fill('400');
            await submit();
            await download.waitFor({ timeout: 10000 });
            if (await download.getAttribute('download') !== 'id-photo-320x400.jpg') issue('Wrong custom ID photo output');
            cases++;
          }
        }
        if (route === '/tools/lunar-calendar/') {
          await form.locator('[name="solar"]').fill('2028-06-23');
          await form.locator('[type="submit"]').click();
          if (!/2028년 윤5월 1일/.test(await form.locator('output').textContent())) issue('Wrong solar to leap lunar result');
          await form.locator('[name="mode"]').selectOption('lunar');
          await form.locator('[name="leap"]').check();
          await form.locator('[type="submit"]').click();
          if (!/2028-06-23/.test(await form.locator('output').textContent())) issue('Wrong leap lunar to solar result');
          cases += 2;
        }
        if (route === '/tools/workdays/') {
          const requestCount = requests.length;
          const start = form.locator('[name="start"]');
          const end = form.locator('[name="end"]');
          const submit = form.locator('[type="submit"]');
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          await start.fill('2027-05-01');
          await end.fill('2027-05-05');
          await submit.focus();
          await submit.press('Enter');
          const expected = '근무일 1일 · 총 5일\n토·일요일 2일 · 평일 공휴일 2일\n기간: 2027-05-01 ~ 2027-05-05 (시작일·종료일 포함)';
          if ((await output.textContent()).trim() !== expected) issue('Workday result is missing its inclusive date range');
          await copy.click();
          if (await readClipboardText(page) !== expected) issue('Workday copy is missing its date range');
          await end.fill('2027-05-01');
          if (await output.textContent() || !await copy.isDisabled()) issue('Editing dates left an old copyable workday result');
          await submit.click();
          if (!(await output.textContent()).includes('근무일 0일 · 총 1일')) issue('Same-day workday range was not counted once');
          await end.fill('2027-04-30');
          await submit.click();
          await form.getByText('종료일이 시작일보다 빠릅니다.').waitFor();
          if (await output.textContent() || !await copy.isDisabled()) issue('Reversed workday dates left a copyable result');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await start.inputValue() !== '2026-01-01' || await end.inputValue() !== '2026-01-31' ||
              await output.textContent() || !await copy.isDisabled()) issue('Workday reset left an unexpected result');
          if (requests.length !== requestCount) issue('Workday interaction made a network request');
          cases += 5;
        }
        if (route === '/tools/world-time/') {
          const requestCount = requests.length;
          const date = form.locator('[name="reference"]');
          const defaultDate = await date.inputValue();
          const time = form.locator('[name="time"]');
          const submit = form.locator('[type="submit"]');
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          await date.fill('1989-01-01');
          await time.fill('00:00');
          await submit.focus();
          await submit.press('Enter');
          const previous = (await output.textContent()).trim();
          if (!/뉴욕 · [^\n]+\(서울 기준 전날\)/.test(previous) ||
              !/^서울 · [^(\n]+$/m.test(previous)) issue('World time did not distinguish the previous day from the Seoul date');
          await copy.click();
          if (await readClipboardText(page) !== previous) issue('Copy did not include the world time day change');
          await date.fill('2100-12-31');
          await time.fill('23:59');
          if (await output.textContent() || !await copy.isDisabled()) issue('Editing world time left an old copyable result');
          await submit.click();
          if (!/시드니 · [^\n]+\(서울 기준 다음 날\)/.test(await output.textContent())) issue('World time is missing the next-day label');
          await time.fill('');
          await submit.click();
          if (await time.evaluate((input) => input.validity.valid) || await output.textContent() || !await copy.isDisabled()) issue('Blank time left a copyable result');
          if (!(await form.locator('.utility-error').textContent()).includes('서울 시각')) issue('Blank world time has no inline validation');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await date.inputValue() !== defaultDate || await time.inputValue() !== '12:00' ||
              await output.textContent() || !await copy.isDisabled() ||
              await form.locator('.utility-error').textContent()) issue('World time reset did not restore the default inputs');
          if (requests.length !== requestCount) issue('World time interaction made a network request');
          cases += 5;
        }
        if (route === '/tools/date-difference/') {
          const output = form.locator('output');
          await form.locator('[name="reference"]').fill('2026-12-03');
          await form.locator('[name="target"]').fill('2026-08-26');
          await form.locator('[type="submit"]').click();
          if (!/D\+99 · 99일 지남\n목표일을 1일째로 세면 기준일은 100일째\n기준일 2026-12-03\(목\) · 목표일 2026-08-26\(수\)/.test(await output.textContent())) issue('D-day past result is missing the 1st-day count or weekdays');
          await form.locator('[name="target"]').fill('2026-12-25');
          await form.locator('[type="submit"]').click();
          if (!/^D-22 · 22일 남음\n기준일 2026-12-03\(목\) · 목표일 2026-12-25\(금\)$/.test((await output.textContent()).trim())) issue('D-day future result is wrong');
          cases += 2;
        }
        if (route === '/tools/text-compare/') {
          const start = requests.length;
          const [first, second] = await form.locator('textarea').all();
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          const submit = form.getByRole('button', { name: '줄 비교', exact: true });
          await first.fill('원본');
          await second.fill('비교');
          await submit.focus();
          await submit.press('Enter');
          if ((await output.textContent()).trim() !== '다른 줄 1개\n1행 · 원본: 원본\n1행 · 비교: 비교') issue('Single-line comparison is wrong');
          await first.fill(Array(100).fill('원본').join('\n'));
          await second.fill(Array(100).fill('비교').join('\n'));
          await submit.click();
          if (!(await output.textContent()).startsWith('다른 줄 100개\n')) issue('Complete 100-line comparison indicates truncation');
          await second.fill(Array(101).fill('비교').join('\n'));
          if (await output.textContent() || !await copy.isDisabled()) issue('Editing comparison left an old copyable result');
          await submit.click();
          const truncated = (await output.textContent()).trim();
          if (!truncated.startsWith('다른 줄 101개 · 처음 100개만 표시\n') ||
              !truncated.endsWith('100행 · 비교: 비교') || truncated.includes('101행')) issue('Truncated comparison is not clearly labeled');
          await copy.click();
          if (await readClipboardText(page) !== truncated) issue('Copy did not include the comparison limit');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await first.inputValue() || await second.inputValue() || await output.textContent() || !await copy.isDisabled()) issue('Text comparison reset left a copyable result');
          if (requests.length !== start) issue('Text comparison made a network request');
          cases += 5;
        }
        if (route === '/tools/energy-requirement/') {
          const start = requests.length;
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          const age = form.locator('[name="age"]');
          const submit = form.getByRole('button', { name: '칼로리 계산', exact: true });
          await submit.click();
          if (!/하루 필요 칼로리\(에너지필요추정량\): 2,542kcal \(저활동적, 신체활동계수 1\.11\)\n기초대사량: 1,610kcal\/일/.test(await output.textContent()) || await copy.isDisabled()) issue('Default energy requirement is not shown or copyable');
          await copy.click();
          if (await readClipboardText(page) !== (await output.textContent()).trim()) issue('Copy did not preserve the energy requirement result');
          await form.locator('[name="sex"]').selectOption('female');
          if (await output.textContent() || !await copy.isDisabled()) issue('Changing sex left an old copyable energy result');
          await age.fill('24');
          await form.locator('[name="height"]').fill('161.5');
          await form.locator('[name="weight"]').fill('55.9');
          await submit.click();
          if (!/2,087kcal/.test(await output.textContent())) issue('Female reference energy requirement is wrong');
          await age.fill('18');
          await age.press('Enter');
          if (await age.evaluate(input => input.validity.valid) || await output.textContent() || !await copy.isDisabled()) issue('Under-19 age left a copyable energy result');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await age.inputValue() !== '30' || await form.locator('[name="sex"]').inputValue() !== 'male' || await form.locator('[name="activity"]').inputValue() !== 'low' || await output.textContent() || !await copy.isDisabled()) issue('Energy requirement reset did not restore the default inputs');
          if (requests.length !== start) issue('Energy requirement calculation made a network request');
          cases += 6;
        }
        if (route === '/tools/stress-dsr/') {
          const start = requests.length;
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          const income = form.locator('[name="income"]');
          const submit = form.getByRole('button', { name: 'DSR 비교', exact: true });
          if (!await form.getByRole('spinbutton', { name: '상환 기간 (개월, 예: 30년은 360개월)', exact: true }).isVisible()) issue('Stress DSR repayment term is missing its month conversion example');
          await submit.click();
          if (!/스트레스 DSR \(비교용\): 39\.92%/.test(await output.textContent()) || await copy.isDisabled()) issue('Default stress DSR is not correct and copyable');
          await copy.click();
          if (await readClipboardText(page) !== (await output.textContent()).trim()) issue('Copy did not preserve the stress DSR result');
          await form.locator('[name="region"]').selectOption('other');
          if (await output.textContent() || !await copy.isDisabled()) issue('Changing stress DSR region left an old copyable result');
          await submit.click();
          if (!/\+0\.75%p/.test(await output.textContent())) issue('Non-regulated non-capital region surcharge is wrong');
          await income.fill('0');
          await income.press('Enter');
          if (await income.evaluate(input => input.validity.valid) || await output.textContent() || !await copy.isDisabled()) issue('Invalid stress DSR income left a copyable result');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await income.inputValue() !== '60000000' || await output.textContent() || !await copy.isDisabled()) issue('Stress DSR reset did not restore the default inputs');
          if (requests.length !== start) issue('Stress DSR comparison made a network request');
          cases += 6;
        }
        if (route === '/tools/car-tax/') {
          const displacement = form.locator('[name="displacement"]');
          const vehicle = form.locator('[name="vehicleType"]');
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          await displacement.fill('1600');
          await displacement.press('Enter');
          if (!/1,600cc/.test(await output.textContent()) || await copy.isDisabled()) issue('Valid car tax input did not produce a copyable result');
          if (!/주의: 연간 보유 기준 비교액입니다\..*신규등록·소유권 이전·말소등록에 따른 일할계산\(지방세법 제130조·시행령 제126조\)은 반영하지 않습니다\./.test(await output.textContent())) issue('Car tax result does not explain the annual ownership assumption and proration exclusion');
          await displacement.fill('0');
          await displacement.press('Enter');
          if (await displacement.evaluate(input => input.validity.valid) ||
              await output.textContent() || !await copy.isDisabled()) issue('Invalid car tax input left an old copyable result');
          await displacement.fill('1600');
          await displacement.press('Enter');
          if (!/1,600cc/.test(await output.textContent()) || await copy.isDisabled()) issue('Corrected car tax input did not restore the result');
          await vehicle.selectOption('electric');
          if (!await displacement.isDisabled() || await output.textContent() || !await copy.isDisabled()) issue('Changing the car type left an old copyable result');
          await form.locator('[type="submit"]').click();
          if (!/정액/.test(await output.textContent())) issue('Electric car tax was not calculated');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          await page.waitForFunction(() => document.querySelector('[data-utility="car-tax"] output').value.includes('1,998cc'));
          if (await displacement.isDisabled() || await displacement.inputValue() !== '1998' ||
              await copy.isDisabled()) issue('Car tax reset did not restore the default example');
          cases += 7;
        }
        if (route === '/tools/electricity-bill/') {
          const usage = form.locator('[name="usage"]');
          const voltage = form.locator('[name="voltage"]');
          const season = form.locator('[name="season"]');
          const output = form.locator('output');
          const copy = form.locator('.convenience-copy');
          const usageHelp = form.locator('#electricity-usage-help');
          if (!await usageHelp.isVisible() || await usage.getAttribute('aria-describedby') !== 'electricity-usage-help' ||
              !/250kWh\s→\s250/.test(await usageHelp.textContent())) issue('Electricity bill did not provide an associated monthly usage example');
          await usage.fill('250');
          await usage.press('Enter');
          if (!/44,880원/.test(await output.textContent()) || await copy.isDisabled()) issue('Valid electricity bill input did not produce expected copyable result');
          if (!(await output.textContent()).includes('현재 구간에서 150kWh 더 사용할 수 있습니다. 401kWh부터 3단계입니다.')) issue('Electricity bill did not distinguish remaining usage from the next tier');
          await usage.fill('400');
          await usage.press('Enter');
          if (!(await output.textContent()).includes('현재 구간의 상한에 도달했습니다. 401kWh부터 3단계입니다.')) issue('Electricity bill did not explain usage at the current tier limit');
          await usage.fill('401');
          await usage.press('Enter');
          if (!(await output.textContent()).includes('401kWh (누진 3단계)') || (await output.textContent()).includes('401kWh부터')) issue('Electricity bill did not advance to the next tier above the limit');
          await usage.fill('0');
          await usage.press('Enter');
          if (await usage.evaluate(input => input.validity.valid) ||
              await output.textContent() || !await copy.isDisabled()) issue('Invalid electricity bill input left an old copyable result');
          await usage.fill('420');
          await season.selectOption('summer');
          await form.locator('[type="submit"]').click();
          if (!/78,010원/.test(await output.textContent()) || await copy.isDisabled()) issue('Summer electricity bill tier did not calculate expected result');
          await voltage.selectOption('high');
          await season.selectOption('other');
          await usage.fill('250');
          await form.locator('[type="submit"]').click();
          if (!/38,830원/.test(await output.textContent())) issue('High-voltage electricity bill did not calculate expected result');
          await season.selectOption('winter');
          await usage.fill('1100');
          await form.locator('[type="submit"]').click();
          if (!/예상 청구금액: 318,670원/.test(await output.textContent()) ||
              !(await output.textContent()).includes('슈퍼유저 요금 적용: 1,000kWh 초과분 100kWh')) issue('High-voltage winter electricity bill did not apply the current super-user rate');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          await page.waitForFunction(() => document.querySelector('[data-utility="electricity-bill"] output').value.includes('300kWh'));
          if (await usage.inputValue() !== '300' || await copy.isDisabled()) issue('Electricity bill reset did not restore the default example');
          cases += 9;
        }
        if (route === '/tools/json-formatter/') {
          const text = form.locator('[name="text"]');
          const submit = form.locator('[type="submit"]');
          const copy = page.locator('.convenience-copy');
          const reset = form.getByRole('button', { name: '입력 초기화', exact: true });
          const output = form.locator('output');
          await text.fill('{invalid}');
          await submit.click();
          if (!/올바른 JSON을 입력하세요/.test(await form.locator('.utility-error').textContent()) ||
              await output.textContent() || !await copy.isDisabled()) issue('Invalid JSON must show guidance without a copyable result');
          await reset.click();
          await page.waitForFunction(() => document.querySelector('.convenience-copy').disabled);
          if (await text.inputValue() || await output.textContent()) issue('Reset did not clear input and output');
          await text.fill('{"copy":1}');
          await submit.click();
          await copy.click();
          if (await readClipboardText(page) !== (await output.textContent()).trim()) issue('Copy did not write the actual result');
          await page.goto(origin + '/');
          const recent = page.locator('[data-recent-tools] li > a').first();
          if (await recent.getAttribute('href') !== route) issue('Recently used tool did not appear first');
          cases += 4;
        }
        if (route === '/tools/maternity-leave-pay/') {
          const wage = form.locator('#field-monthlyWage');
          const copy = page.locator('.convenience-copy');
          const benefit = page.locator('[data-result="benefit"]');
          await wage.fill('2156880');
          await wage.press('Enter');
          if (!/6,470,640\s*원/.test(await benefit.textContent()) || await copy.isDisabled()) issue('Valid wage did not produce a copyable maternity benefit');
          await wage.fill('0');
          await wage.press('Enter');
          if (!await copy.isDisabled()) issue('An invalid wage left a copyable maternity benefit result');
          const validation = form.getByRole('alert');
          if (!await validation.isVisible() || !await validation.textContent()) issue('An invalid wage did not show inline validation');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await wage.inputValue() !== '3000000' || await validation.isVisible()) issue('Reset did not restore the default wage or clear the validation message');
          await waitForCase(page, 'maternity benefit recalculation after reset', () =>
            document.querySelector('[data-result="benefit"]').textContent.includes('6,600,000') && !document.querySelector('.convenience-copy').disabled);
          await copy.click();
          if (!/6,600,000\s*원/.test(await readClipboardText(page))) issue('Copy did not restore the valid maternity benefit result');
          cases += 4;
        }
        if (route === '/tools/gift-tax/') {
          const relation = form.locator('#field-relation');
          const gift = form.locator('#field-gift');
          const filing = form.locator('#field-onTimeFiling');
          const skip = form.locator('#field-generationSkip');
          const copy = page.locator('.convenience-copy');
          const payable = page.locator('[data-result="payableTax"]');
          const status = page.locator('#tool-status');
          const filingHint = form.locator('#field-onTimeFiling-hint');
          if (await filing.getAttribute('aria-describedby') !== 'field-onTimeFiling-hint' || !await filingHint.isVisible() ||
              !/달의 말일부터 3개월[^]*토요일·공휴일·근로자의 날/.test(await filingHint.textContent())) issue('Gift tax filing deadline guidance is missing');
          await filing.selectOption('no');
          await gift.press('Enter');
          if (!/5,000,000\s*원/.test(await payable.textContent())) issue('Gift tax without the filing credit is incorrect');
          await filing.selectOption('yes');
          await relation.selectOption('minor');
          await gift.fill('2100000000');
          await skip.selectOption('yes');
          await gift.press('Enter');
          if (!/912,576,000\s*원/.test(await payable.textContent()) || await copy.isDisabled()) issue('Generation-skipping gift tax calculation failed');
          await relation.selectOption('ancestor');
          await gift.fill('50499999');
          await skip.selectOption('no');
          await gift.press('Enter');
          if (!/^0\s*원$/.test((await payable.textContent()).trim()) || !/50만 원 미만/.test(await status.textContent())) issue('Gift tax minimum threshold exemption failed');
          await gift.fill('0');
          await gift.press('Enter');
          const validation = form.getByRole('alert');
          if (!await copy.isDisabled() || !await validation.isVisible()) issue('Invalid gift amount did not disable copy or show inline validation');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await gift.inputValue() !== '100000000' || await validation.isVisible()) issue('Reset did not restore default gift tax inputs');
          await waitForCase(page, 'gift tax recalculation after reset', () =>
            document.querySelector('[data-result="payableTax"]').textContent.includes('4,850,000') && !document.querySelector('.convenience-copy').disabled);
          await copy.click();
          if (!/4,850,000\s*원/.test(await readClipboardText(page))) issue('Copy did not write the restored gift tax result');
          cases += 6;
        }
        if (route === '/tools/retirement-income-tax/') {
          const gross = form.locator('#field-grossPay');
          const nonTaxable = form.locator('#field-nonTaxable');
          const years = form.locator('#field-serviceYears');
          const partial = form.locator('#field-partialYear');
          const copy = page.locator('.convenience-copy');
          const calcTax = page.locator('[data-result="calculatedTax"]');
          const netPay = page.locator('[data-result="netPay"]');
          const status = page.locator('#tool-status');
          const partialHint = form.locator('#field-partialYear-hint');
          if (await partial.getAttribute('aria-describedby') !== 'field-partialYear-hint' || !await partialHint.isVisible() ||
              !/소득세법 제48조/.test(await partialHint.textContent())) issue('Retirement income tax partial-year guidance is missing');
          await gross.fill('20000000');
          await nonTaxable.fill('0');
          await years.fill('3');
          await partial.selectOption('yes');
          await years.press('Enter');
          if (!/380,000\s*원/.test(await calcTax.textContent()) || !/19,582,000\s*원/.test(await netPay.textContent()) || await copy.isDisabled()) issue('Partial-year rounded retirement income tax calculation failed');
          await nonTaxable.fill('20000000');
          await nonTaxable.press('Enter');
          if (!/^0\s*원$/.test((await calcTax.textContent()).trim()) || !/비과세 퇴직소득/.test(await status.textContent())) issue('Non-taxable retirement income exemption failed');
          await gross.fill('0');
          await gross.press('Enter');
          const validation = form.getByRole('alert');
          if (!await copy.isDisabled() || !await validation.isVisible()) issue('Invalid retirement gross pay did not disable copy or show inline validation');
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          if (await gross.inputValue() !== '100000000' || await validation.isVisible()) issue('Reset did not restore default retirement income tax inputs');
          await waitForCase(page, 'retirement income tax recalculation after reset', () =>
            document.querySelector('[data-result="calculatedTax"]').textContent.includes('1,120,000') && !document.querySelector('.convenience-copy').disabled);
          await copy.click();
          if (!/98,768,000\s*원/.test(await readClipboardText(page))) issue('Copy did not write the restored retirement income tax result');
          cases += 5;
        }
        if (route === '/tools/salary-calculator/') {
          const children = form.locator('#children');
          const summary = page.locator('.net');
          const copy = page.locator('.convenience-copy');
          await children.fill('1');
          await children.press('Enter');
          if (!/부양가족 수보다 많을 수 없습니다/.test(await form.locator('#calc-error').textContent()) ||
              await summary.isVisible() || await page.locator('#calculation-table').isVisible() ||
              !await copy.isDisabled()) issue('Invalid family inputs must not display or copy old amounts');
          await children.fill('0');
          await children.press('Enter');
          if (await form.locator('#calc-error').textContent() || !await summary.isVisible() ||
              await copy.isDisabled()) issue('Valid Enter submission did not restore salary results');
          cases += 2;
        }
        if (route === '/tools/character-count/') {
          await form.locator('[name="preset"]').selectOption('bluesky');
          await form.locator('[name="text"]').fill('가'.repeat(301));
          if (!/1자 초과[\s\S]*2,097바이트 남음/.test(await form.locator('output').textContent())) issue('Wrong Bluesky character and byte limits');
          await form.locator('[name="preset"]').selectOption('x');
          await form.locator('[name="text"]').fill('가 👨‍👩‍👧‍👦 https://example.com/very/long/path');
          if (!/X 가중 글자 수 29자\n목표 280자 · 251자 남음/.test(await form.locator('output').textContent())) issue('Wrong X weighted character limit');
          cases += 2;
        }
        const preferences = {
          '/tools/character-count/': { preset: 'x' },
          '/tools/unit-converter/': { pair: 'in-cm' },
          '/tools/area-converter/': { unit: 'pyeong' },
          '/tools/password-generator/': { length: '24', symbols: false },
        }[route];
        if (preferences) {
          for (const [name, value] of Object.entries(preferences)) {
            const field = form.locator(`[name="${name}"]`);
            if (typeof value === 'boolean') await field.setChecked(value);
            else if (await field.evaluate(node => node.tagName === 'SELECT')) await field.selectOption(value);
            else { await field.fill(value); await field.press('Tab'); }
          }
          await page.reload();
          for (const [name, value] of Object.entries(preferences)) {
            const field = form.locator(`[name="${name}"]`);
            const actual = typeof value === 'boolean' ? await field.isChecked() : await field.inputValue();
            if (actual !== value) issue('Non-sensitive preference did not restore: ' + name);
          }
          await form.getByRole('button', { name: '입력 초기화', exact: true }).click();
          const stored = await page.evaluate(() => localStorage.getItem(`everyhub:preferences:${location.pathname}:${document.querySelector('main form').dataset.utility}`));
          if (stored !== null) issue('Reset did not clear saved preference');
          cases++;
        }
        if (await overflow() > 1) issue('Page overflows horizontally after input');
      } catch (error) {
        if (page.isClosed() || /(?:Target|Page) crashed/.test(error.message)) {
          throw new Error(`${profile} at ${width}px ${route}: ${error.message}`, { cause: error });
        }
        issue(error.message);
      }
    }
  } finally { await context.close(); }
}

try {
  if (!live) await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
  const origin = live ? live.origin : 'http://127.0.0.1:' + server.address().port;
  browser = await engine.launch({ executablePath: engine === chromium ? process.env.AUDIT_CHROMIUM_PATH : undefined });
  for (width of widths) await auditViewport(origin);
} finally {
  await browser?.close();
  if (server.listening) await new Promise((done) => server.close(done));
  if (process.env.AUDIT_REPORT) await writeFile(process.env.AUDIT_REPORT, JSON.stringify({ requests, issues }, null, 2) + '\n');
}

console.log(`Browser audit [${profile}${newsOnly ? ':news' : ''}]: ${layouts} layouts at ${widths.join('/')}px; ${routes.length} pages × ${widths.length} functional viewports, ${forms} form runs, ${cases} cases, ${requests.length} HTTP requests, ${issues.length} issues.`);
for (const entry of issues) {
  const detail = `${profile} ${entry.width}px ${entry.route}: ${entry.message}`;
  console.error(detail);
  if (process.env.GITHUB_ACTIONS === 'true') {
    const annotation = detail.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
    console.log(`::error::${annotation}`);
  }
}
process.exitCode = Number(issues.length > 0);
