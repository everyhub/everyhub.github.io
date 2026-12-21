import { verifyStudioAssistant } from './scripts/studio-assistant-audit.mjs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, stat, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { resolve, sep, extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { studioApps, studioWebglEditors } from './src/studio-config.mjs';
import { waitForExportJob } from './scripts/wait-for-export-job.mjs';
import { verifyStudioFileOperations } from './scripts/studio-file-operations.mjs';
import { performanceFailures } from './scripts/studio-performance.mjs';

const dist = resolve('dist');
const temp = await mkdtemp(join(tmpdir(), 'studio-privacy-'));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };
const serverRequests = [];
const server = createServer(async (req, res) => {
  serverRequests.push(req.url);
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(dist, '.' + pathname);
    if (!file.startsWith(dist + sep) && file !== dist) throw new Error('path');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    await stat(file);
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    res.setHeader('Access-Control-Allow-Origin', '*');
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch { res.writeHead(404); res.end(); }
});
const live = process.env.STUDIO_AUDIT_LIVE === '1';
const stress = process.env.STUDIO_AUDIT_STRESS === '1';
const diagnosticEditor = process.env.STUDIO_AUDIT_EDITOR;
if (diagnosticEditor && process.env.CI) throw Error('Editor filtering is for local diagnosis only');
if (diagnosticEditor && !studioApps.some(app => app.id === diagnosticEditor)) throw Error('Unknown diagnostic editor');
const screenDir = process.env.STUDIO_AUDIT_SCREENSHOTS;
if (screenDir) await mkdir(screenDir, { recursive:true });
if (!live) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = live ? 'https://everyhub.github.io' : 'http://127.0.0.1:' + server.address().port;
async function readAsset(path) {
  if (!live) return readFile(resolve(dist, '.' + path), 'utf8');
  // Retry only transport failures, never an HTTP error or mismatched bytes.
  for (let attempt = 1; attempt <= 3; attempt++) {
    let response;
    try {
      response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(60000) });
      if (response.ok) return await response.text();
    } catch (error) {
      if (attempt === 3) throw new Error('Live asset transport failure: ' + path + ': ' + (error.cause?.code ?? error.message), { cause: error });
      console.warn('Retry live asset transport: ' + path + ' attempt ' + attempt);
      await new Promise(resolve => setTimeout(resolve, attempt * 500));
      continue;
    }
    throw new Error('Live asset HTTP ' + response.status + ': ' + path);
  }
}
const launchBrowser = () => chromium.launch({ args: ['--enable-unsafe-swiftshader', '--enable-unsafe-webgpu'] });
let browser = await launchBrowser();
const failures = [];
const recordFailure = (app, stage, error) => {
  const message = `${app} ${stage}: ${String(error?.message ?? error)}`;
  failures.push(message);
  console.error('Studio FAIL: ' + message);
};
try {
  if (live) {
    if (process.env.STUDIO_AUDIT_EXPECTED_REVISION) {
      const snapshot = JSON.parse(await readAsset('/news-data.json'));
      assert.equal(snapshot.revision, process.env.STUDIO_AUDIT_EXPECTED_REVISION, 'Live deployment revision differs from expected main SHA');
      console.log('Studio live revision PASS: ' + snapshot.revision);
    }
    for (const path of ['/', '/studio/']) {
      const html = await readAsset(path);
      for (const app of studioApps) assert.ok(html.includes(app.path), path + ': missing studio link ' + app.id);
    }
  }
  for (const app of studioApps.filter(app => !diagnosticEditor || app.id === diagnosticEditor)) {
    // A context does not isolate Chromium's GPU process. Keep the motion-graphics
    // device-loss diagnostic independent of the six preceding GPU workloads.
    if (app.id === 'effectcraft' && !diagnosticEditor) {
      await browser.close();
      browser = await launchBrowser();
      console.log('Studio EffectCraft: fresh Chromium/GPU process (same renderer and acceptance requirements)');
    }
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true, viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    // Diagnostic only: record explicit WebGPU destroy calls, if any, without blocking them.
    if(app.id==='effectcraft'){
      await page.addInitScript(()=>{
        if(!globalThis.GPUDevice?.prototype?.destroy)return;
        const original=GPUDevice.prototype.destroy;
        GPUDevice.prototype.destroy=function(...args){
          console.warn('EffectCraft GPUDevice.destroy trace: '+String(new Error().stack).slice(0,1800));
          return Reflect.apply(original,this,args);
        };
      });
      page.on('console',message=>{if(message.text().startsWith('EffectCraft GPUDevice.destroy trace: '))console.log(message.text());});
    }
    const requests = [], violations = [], runtimeErrors = [], consoleErrors = [], failedRequests = [], finishedRequests = [];
    const prefix = '/studio-runtime/' + app.id + '/' + app.version + '/';
    const manifest = JSON.parse(await readAsset(prefix + 'asset-manifest.json'));
    const editorHTML = await readAsset(prefix + 'editor.html');
    const pinnedScriptVersion = editorHTML.match(/\bconst build = "([a-f0-9]{16,64})";/)?.[1];
    assert.equal(manifest.version, app.version);
    assert.equal(manifest.releaseSha256, app.sha256);
    const requireSource = !live || process.env.STUDIO_AUDIT_REQUIRE_SOURCE === '1';
    if (requireSource || app.id === 'filmcraft') {
      assert.equal(manifest.runtimeSource, 'everyhub-source-build');
    }
    if (requireSource) {
      assert.equal(manifest.localBuild?.id, app.id);
      assert.match(manifest.localBuild?.recipeSha256 ?? '', /^[a-f0-9]{64}$/);
    }
    const allowed = new Set(manifest.assets.map(asset => prefix + asset.file));
    allowed.add(prefix + 'asset-manifest.json'); allowed.add(prefix + 'editor.html');
    await context.route('**/*', async route => {
      const r = route.request(), url = new URL(r.url());
      let fromEditor = false;
      try { fromEditor = r.frame().url().includes(prefix + 'editor.html') || (r.isNavigationRequest() && Boolean(r.frame().parentFrame())); } catch {}
      const pathname = decodeURIComponent(url.pathname);
      const runtimeRequest = pathname.startsWith('/studio-runtime/');
      const editorNavigation = pathname === prefix + 'editor.html' && r.isNavigationRequest();
      const allowedEditorQuery = [...url.searchParams].every(([key,value]) =>
        (key === 'nosw' && value === '') || (key === 'store' && value === 'memory') || (key === 'workers' && value === '0') || (key === 'lang' && value === 'ko') ||
        (app.id === 'effectcraft' && ((key === 'storage' && value === 'memory') || (['noworkers','nogpuworkers'].includes(key) && value === ''))) ||
        (studioWebglEditors.has(app.id) && key === 'webgl' && value === ''));
      // Some original shells append their fixed build ID to dynamic module imports.
      // Accept only the version literal published in this editor document.
      const fixedScriptQuery = r.resourceType() === 'script' && pinnedScriptVersion &&
        [...url.searchParams].length === 1 && url.searchParams.get('v') === pinnedScriptVersion;
      const forbidden = url.origin !== origin || !['GET', 'HEAD'].includes(r.method()) || r.postData() !== null ||
        ((runtimeRequest || fromEditor) && (!allowed.has(pathname) || (url.search && !fixedScriptQuery && !(editorNavigation && allowedEditorQuery))));
      if (forbidden) { violations.push(r.method() + ' ' + url.origin + url.pathname + (url.search ? ' [query present]' : '')); await route.abort(); }
      else await route.continue();
    });
    await context.routeWebSocket(/.*/, socket => { violations.push('WebSocket'); socket.close(); });
    context.on('request', request => requests.push(request.url()));
    context.on('requestfailed', request => failedRequests.push({ url: request.url(), reason: request.failure()?.errorText }));
    page.on('pageerror', error => runtimeErrors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 400)); });
    const transferSamples = [];
    context.on('requestfinished', request => {
      finishedRequests.push(request.url());
      transferSamples.push(request.sizes().then(s => s.responseBodySize, () => null));
    });
    try {
      const pageStart = performance.now();
      const response = await page.goto(origin + '/' + app.path);
      assert.ok(response?.ok(), app.id + ': wrapper HTTP failure');
      const pageMs = Math.round(performance.now() - pageStart);
      assert.ok(!requests.some(url => new URL(url).pathname.startsWith('/studio-runtime/')), app.id + ': editor downloaded before selection');
      const iframe = page.locator('[data-studio-frame]');
      if (await page.locator('[data-studio-cancel]').count()) assert.ok(await page.locator('[data-studio-cancel]').isHidden(), app.id + ': preparation cancel is visible before opening');
      assert.match(await iframe.getAttribute('allow'), /clipboard-read 'none'; clipboard-write 'none'/);
      assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts allow-downloads');
      const legal = page.locator('.studio-legal');
      assert.equal(await legal.getAttribute('open'), null, app.id + ': notice must be collapsed initially');
      assert.equal(await legal.locator('pre').count(), 2, app.id + ': missing full notices');
      await legal.locator('summary').click();
      const normalize = text => text.replace(/\r\n?/g, '\n').replace(/^\n/, '');
      let expectedLicense;
      for (const [index, filename] of ['LICENSE-MIT', 'NOTICE'].entries()) {
        const expected = await readAsset(prefix + filename);
        if (filename === 'LICENSE-MIT') expectedLicense = expected;
        assert.ok(await legal.locator('pre').nth(index).isVisible(), app.id + ': notice not readable inline');
        assert.equal(normalize(await legal.locator('pre').nth(index).textContent()), normalize(expected), app.id + ': notice text changed');
      }
      assert.equal(await legal.locator('a[download]').count(), 0);
      await legal.locator('summary').click();
      assert.equal(await legal.getAttribute('open'), null);
      const korean = ['photocraft', 'pdfcraft', 'vectorcraft', 'filmcraft'].includes(app.id);
      assert.equal(await page.locator('[data-studio-language="ko"]').count(), Number(korean));
      // PR baselines can still be on the old live EffectCraft wrapper.
      const compatibilityAvailable = !!await page.locator('[data-studio-renderer="webgl"]').count();
      if(requireSource || process.env.STUDIO_AUDIT_EXPECTED_REVISION)assert.equal(compatibilityAvailable,studioWebglEditors.has(app.id),app.id+': compatibility control missing');
      const explicitCompatibility = process.env.STUDIO_AUDIT_WEBGL === '1' && compatibilityAvailable;
      const initialKorean = korean && !requireSource && !explicitCompatibility;
      const start = performance.now();
      await (explicitCompatibility ? page.locator('[data-studio-renderer="webgl"]') :
        initialKorean ? page.locator('[data-studio-language="ko"]') : page.locator('[data-studio-open]').first()).click();
      await page.waitForFunction(() => document.querySelector('[data-studio-frame]')?.getAttribute('src'), null, { timeout: 180000 });
      const prepareMs = Math.round(performance.now() - start);
      if (await page.locator('[data-studio-cancel]').count()) assert.ok(await page.locator('[data-studio-cancel]').isHidden(), app.id + ': preparation cancel is visible after opening');
      const frame = iframe.contentFrame();
      await frame.locator('canvas').first().waitFor({ timeout: 180000 });
      const child = page.frames().find(item => item.url().includes(prefix + 'editor.html'));
      assert.ok(child, app.id + ': missing editor frame');
      assert.equal(new URL(child.url()).searchParams.get('lang'), initialKorean ? 'ko' : null);
      const wrapMode = await page.locator('[data-studio-wrap]').getAttribute('data-studio-renderer-mode');
      const wrapReason = await page.locator('[data-studio-wrap]').getAttribute('data-studio-renderer-reason');
      if (!live) assert.ok(wrapMode, app.id + ': renderer decision missing');
      const compatibility = explicitCompatibility || wrapMode === 'webgl2';
      // A PR baseline audits the already-deployed revision, not the candidate UI.
      // Require the new launch markup in local and post-deployment acceptance;
      // also exercise it in a baseline whenever it is already deployed.
      const groupedLaunch = await page.locator('.studio-window-groups').count();
      if (requireSource) assert.equal(groupedLaunch, 1, 'Grouped launch UI missing');
      if (requireSource || groupedLaunch) {
        assert.ok(await page.locator('.studio-window-actions').isHidden(), 'Launch options should not displace an active workspace');
        const visibleFrame = await page.locator('[data-studio-frame]').evaluate(node=>{ const r=node.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
        assert.ok(visibleFrame, 'Active editor must enter the viewport before renderer startup');
      }
      if (wrapMode) {
        assert.ok(compatibilityAvailable ? ['webgl2','webgpu'].includes(wrapMode) : wrapMode === 'default');
        if (explicitCompatibility) assert.equal(wrapReason,'explicit');
        else if (wrapMode === 'webgl2') assert.ok(['unavailable','software','unconfirmed'].includes(wrapReason));
        else assert.equal(wrapReason, wrapMode === 'webgpu' ? 'hardware' : 'native');
      }
      assert.equal(new URL(child.url()).searchParams.has('webgl'), compatibility, app.id + ': unexpected renderer route');
      console.log('Studio renderer: ' + JSON.stringify({ editor: app.id, renderer: compatibility ? 'webgl2-compatibility' : 'default', selection:wrapReason ?? 'legacy' }));
      if (initialKorean) {
        const locale = await child.evaluate(() => ({ language: navigator.language, languages: [...navigator.languages] }));
        assert.equal(locale.language, 'ko-KR', app.id + ': Korean locale was not applied');
        assert.equal(locale.languages[0], 'ko-KR');
      }
      console.log('Studio legal/locale PASS: ' + app.id + ' (full inline notices; locale preference, not visual translation)');
      await child.waitForFunction(() => {
        const nodes = [...document.querySelectorAll('[id$="_loading"], #loading')];
        return nodes.every(node => node.hidden || getComputedStyle(node).display === 'none' || getComputedStyle(node).visibility === 'hidden');
      }, null, { timeout: 180000 });
      if (app.id === 'filmcraft' || app.id === 'effectcraft') {
        await child.waitForFunction(id => !!window[id + 'Load']?.readyMs, app.id, { timeout: 180000 });
      }
      if(app.id==='effectcraft'){
        const info=await child.evaluate(()=>{const x=effectcraft.info();return {backend:x.backend,storage:x.storage?.backend,frameWorkers:x.frameWorkers?.workers,workers:x.workers?.running,workerIdle:x.workers?.idle};});
        console.log('EffectCraft runtime configuration: '+JSON.stringify(info));
        if(requireSource||process.env.STUDIO_AUDIT_EXPECTED_REVISION||compatibilityAvailable){
          const query=new URL(child.url()).searchParams;
          assert.equal(query.get('storage'),'memory');assert.ok(query.has('noworkers')&&query.has('nogpuworkers'));
          assert.ok(!query.has('store')&&!query.has('workers'),'EffectCraft legacy flags used');
          assert.equal(info.storage,'memory','EffectCraft persistence backend mismatch');
          assert.equal(info.frameWorkers,0,'EffectCraft frame workers unexpectedly active');
          assert.match(String(info.backend),compatibility?/^Gl$/i:/^BrowserWebGpu$/i,'EffectCraft actual backend differs from renderer selection');
        }
      }
      if (requireSource && ['vectorcraft', 'filmcraft', 'effectcraft'].includes(app.id)) {
        const commands = await child.evaluate(async id => (await window[id].commands()).map(command => command.id), app.id);
        const blocked = commands.filter(id => /^(?:help\.(?:discord|website|appPage|github|links|reportIssue|issues|checkForUpdates|docs|onlineTutorials|sibling)|app\.checkForUpdates)$/.test(id));
        assert.deepEqual(blocked, [], app.id + ': external commands remain in the command catalog');
        console.log('Studio external command catalog PASS: ' + app.id);
      }
      const readyMs = Math.round(performance.now() - start);
      if (screenDir) await page.screenshot({ path:join(screenDir, app.id+'-startup.png') });
      const wrapper = await page.evaluate(() => ({
        preparedBytes: document.querySelector('[data-studio-wrap]').dataset.studioPreparedBytes ?? null,
        jsHeapBytes: performance.memory?.usedJSHeapSize ?? null
      }));
      if (manifest.assets.every(asset => Number.isSafeInteger(asset.bytes))) {
        assert.equal(Number(wrapper.preparedBytes), manifest.assets.reduce((n,a)=>n+a.bytes,0));
        const guarded = await page.evaluate(() => { const e = new Event('beforeunload', {cancelable:true}); window.dispatchEvent(e); return e.defaultPrevented; });
        assert.ok(guarded, app.id + ': active editor missing work-loss warning');
      }
      const transfer = await Promise.all(transferSamples);
      const sample = { target: live ? 'production' : 'local', editor: app.id, renderer: compatibility ? 'webgl2-compatibility' : 'default', pageMs, prepareMs, readyMs, responseBodyBytes: transfer.every(n => n !== null) ? transfer.reduce((a,b)=>a+b,0) : null, preparedBytes: wrapper.preparedBytes === null ? null : Number(wrapper.preparedBytes), wrapperJsHeapBytes: wrapper.jsHeapBytes };
      console.log('Studio performance: ' + JSON.stringify(sample));
      const budgetFailures = performanceFailures(sample);
      if (budgetFailures.length) recordFailure(app.id, 'CI performance ceiling', budgetFailures.join('; '));
      const isolation = await child.evaluate(() => {
        const denied = fn => { try { fn(); return false; } catch { return true; } };
        return { origin: self.origin === 'null', parent: denied(() => parent.document.body), storage: denied(() => localStorage.setItem('canary', 'private')),
          sessionStorage: denied(() => sessionStorage.setItem('canary', 'private')),
          indexedDB: denied(() => indexedDB.open('studio-canary')),
          xhr: denied(() => new XMLHttpRequest()), socket: denied(() => new WebSocket('wss://external.invalid/')),
          rtc: !window.RTCPeerConnection || denied(() => new RTCPeerConnection()),
          beacon: !navigator.sendBeacon || denied(() => navigator.sendBeacon('https://external.invalid/', 'private')) };
      });
      assert.ok(Object.values(isolation).every(Boolean), app.id + ': isolation failed ' + JSON.stringify(isolation));
      const opfsDenied = await child.evaluate(async () => {
        try { await navigator.storage.getDirectory(); return false; } catch { return true; }
      });
      assert.ok(opfsDenied, app.id + ': OPFS access was granted');
      const externalWindowBlocked = await child.evaluate(() => { try { return window.open('https://external.invalid/') === null; } catch { return true; } });
      assert.ok(externalWindowBlocked, app.id + ': external window escaped');
      if (app.id === 'photocraft' && wrapper.preparedBytes !== null) {
        const prefs = await child.evaluate(() => {
          const k = 'photocraft.preferences';
          const old = localStorage.getItem(k);
          localStorage.setItem(k, '{"theme":"test"}');
          const ok = localStorage.getItem(k) === '{"theme":"test"}';
          if (old === null) localStorage.removeItem(k); else localStorage.setItem(k, old);
          return ok;
        });
        assert.ok(prefs, 'PhotoCraft memory preferences unavailable');
        console.log('PhotoCraft volatile preference adapter PASS');
      }
      // Prove the guard rejects requests while the network is still available.
      const onlineStart = requests.length;
      const online = await child.evaluate(async () => {
        const denied = async fn => { try { await fn(); return false; } catch { return true; } };
        return [
          await denied(() => fetch('https://external.invalid/privacy-canary')),
          await denied(() => fetch(location.href, { method: 'POST', body: 'privacy-canary' })),
          await denied(() => fetch('./unlisted-privacy-canary'))
        ];
      });
      assert.ok(online.every(Boolean), app.id + ': online guard accepted an unauthorized request');
      assert.equal(requests.length, onlineStart, app.id + ': online guard emitted a request');
      if (requireSource) {
        const isCanary = url => url.includes('studio-canary=synthetic');
        const imageProbe = await child.evaluate(async () => {
          const image = new Image();
          const blocked = new Promise(ok => { image.onload = () => ok(false); image.onerror = () => ok(true); });
          const csp = new Promise(ok => {
            document.addEventListener('securitypolicyviolation', event => {
              const origin = new URL(location.href).origin;
              if (event.effectiveDirective === 'img-src' && (event.blockedURI === origin || event.blockedURI.includes('studio-canary=synthetic'))) ok(true);
            }, { signal: AbortSignal.timeout(5000) });
            setTimeout(() => ok(false), 5000);
          });
          image.src = new URL('./LICENSE-MIT?studio-canary=synthetic', location.href).href;
          return { blocked: await blocked, csp: await csp };
        });
        assert.ok(imageProbe.blocked && imageProbe.csp, app.id + ': child image request escaped resource policy');
        // Chromium reports a request event for a CSP-blocked intent. That event is not an HTTP transfer.
        assert.ok(!finishedRequests.some(isCanary), app.id + ': image canary completed an HTTP request');
        assert.ok(!serverRequests.some(isCanary), app.id + ': image canary reached the test server');
        assert.deepEqual(violations, [], app.id + ': image canary reached the network interceptor');
        console.log('Studio same-origin image block PASS: ' + JSON.stringify({
          editor: app.id, attempted: requests.slice(onlineStart).filter(isCanary).length,
          failed: failedRequests.filter(entry => isCanary(entry.url)).map(entry => entry.reason), transferred: 0
        }));
      }
      await context.setOffline(true);
      const before = requests.length;
      const probe = manifest.assets.find(asset => asset.name === 'LICENSE-MIT');
      assert.ok(probe, app.id + ': missing broker probe asset');
      const cached = await child.evaluate(async name => (await (await fetch('./' + name)).text()), probe.name);
      // Compare against the exact public license read and checked before taking the browser offline.
      assert.equal(probe.file, 'LICENSE-MIT', app.id + ': unexpected broker probe path');
      assert.equal(typeof expectedLicense, 'string');
      assert.equal(cached, expectedLicense, app.id + ': offline broker changed asset');
      const result = await child.evaluate(async () => {
        const denied = async fn => { try { await fn(); return false; } catch { return true; } };
        const canary = new File(['everyhub-private-canary'], 'private-canary.txt');
        const bytes = await canary.arrayBuffer();
        const local = new Blob([bytes]);
        const href = URL.createObjectURL(local);
        URL.revokeObjectURL(href);
        return { external: await denied(() => fetch('https://external.invalid/private-canary')),
          post: await denied(() => fetch(location.href, { method: 'POST', body: canary })),
          unknown: await denied(() => fetch('./private-canary.txt')), local: await local.text() === 'everyhub-private-canary' };
      });
      assert.ok(Object.values(result).every(Boolean), app.id + ': offline guard failed');
      // The source-build acceptance gate performs real operations in all editors.
      if (requireSource && !['filmcraft','effectcraft'].includes(app.id)) {
        await verifyStudioFileOperations({ app, page, child, temp, stress });
      } else if (app.id === 'photocraft' && await page.locator('[data-studio-window]').count()) {
        const fixture = join(temp, 'privacy-photo.png');
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', stress ? 'testsrc2=s=2048x1536:r=1' : 'color=c=blue:s=64x48', '-frames:v', '1', '-threads', '1', fixture], { stdio: 'ignore' });
        // Exercise the native egui web UI, not just a synthetic File/Blob conversion.
        await child.locator('canvas').first().focus();
        const chooserPromise = page.waitForEvent('filechooser', { timeout: 15000 });
        await page.keyboard.press('Control+o');
        const chooser = await chooserPromise;
        await chooser.setFiles(fixture);
        // The pinned PhotoCraft web shell reads the file asynchronously and queues it for the next UI frame.
        const downloadPromise = page.waitForEvent('download', { timeout: 30000 });
        const completed = downloadPromise.then(value => ({ value }), error => ({ error }));
        let exported;
        for (let attempt = 0; attempt < 6; attempt++) {
          await child.locator('canvas').first().focus();
          await page.keyboard.press('Control+Shift+s');
          const result = await Promise.race([completed, new Promise(resolve => setTimeout(() => resolve(null), 2000))]);
          if (result?.error) throw result.error;
          if (result?.value) { exported = result.value; break; }
        }
        if (!exported) exported = await downloadPromise;
        assert.match(exported.suggestedFilename(), /^privacy-photo\.(?:psd|png)$/i);
        const bytes = await readFile(await exported.path());
        const psd = bytes.subarray(0, 4).toString() === '8BPS';
        const png = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
        assert.ok(psd || png, 'PhotoCraft export signature invalid');
        assert.equal(psd ? bytes.readUInt32BE(14) : bytes.readUInt32BE(20), stress ? 1536 : 48);
        assert.equal(psd ? bytes.readUInt32BE(18) : bytes.readUInt32BE(16), stress ? 2048 : 64);
        console.log('PhotoCraft actual offline PNG open/save PASS: ' + bytes.length + ' bytes');
      }
      if (app.id === 'effectcraft') {
        const download = page.waitForEvent('download', { timeout: 120000 });
        await child.evaluate(async () => {
          const rate = 8000, n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
          const text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
          text(0, 'RIFF'); v.setUint32(4, b.byteLength - 8, true); text(8, 'WAVE'); text(12, 'fmt ');
          v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
          v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
          v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, n * 2, true);
          await effectcraft.addFile(new File([b], 'privacy-tone.wav', { type: 'audio/wav' }));
          await effectcraft.execute('layer.addItem', { item: 'privacy-tone.wav', time: 0 });
          await effectcraft.execute('layer.newSolid', { name: 'Offline edit', color: '#3366cc', width: 120, height: 80 });
          await effectcraft.execute('file.saveAs', { path: '/privacy.ecproj' });
        });
        const file = await download;
        assert.match(file.suggestedFilename(), /\.ecproj$/i);
        assert.ok((await stat(await file.path())).size > 0);
        console.log('EffectCraft actual offline import/edit/project save PASS');
        // Saving is not sufficient: both the pre-feature live baseline and the
        // candidate must remain usable after subsequent rendered frames.
        const probe=async(fn,label)=>{
          let timer;
          try{return await Promise.race([child.evaluate(fn),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('EffectCraft '+label+' exceeded 20000ms')),20000);})]);}
          finally{clearTimeout(timer);}
        };
        const lost=async()=>assert.equal(await child.locator('#device-lost').count(),0,'EffectCraft GPU device lost after save');
        console.log('EffectCraft sustained editing: post-save frames and inspect');
        await probe(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))),'post-save frames');
        await lost();
        const afterSave=await probe(()=>effectcraft.inspect(),'post-save inspect');
        assert.ok(Array.isArray(afterSave.selectedLayers)&&afterSave.activeComp!=null,'EffectCraft no active composition after save');
        await probe(()=>effectcraft.execute('edit.undo',{}),'post-save undo');
        await probe(()=>effectcraft.execute('edit.redo',{}),'post-save redo');
        await lost();
        const afterRedo=await probe(()=>effectcraft.inspect(),'post-redo inspect');
        assert.ok(Array.isArray(afterRedo.selectedLayers)&&afterRedo.activeComp!=null,'EffectCraft no active composition after redo');
        console.log('EffectCraft sustained editing after save PASS');
      }
      if (app.id === 'filmcraft') {
        const fixture = join(temp, 'privacy.mp4');
        execFileSync('ffmpeg', ['-y','-f','lavfi','-i',stress ? 'testsrc2=s=1280x720:r=24' : 'color=c=blue:s=128x96:r=12','-t',stress ? '2' : '1','-c:v','libx264','-pix_fmt','yuv420p',fixture], { stdio: 'ignore' });
        const bytes = [...await readFile(fixture)];
        await child.evaluate(async bytes => {
          const imported = await filmcraft.importFiles([new File([new Uint8Array(bytes)], 'privacy.mp4', { type: 'video/mp4' })]);
          if (!imported.items?.length) throw new Error('Offline media import failed');
          await filmcraft.execute('file.newSequence', { fromItem: imported.items[0], name: 'Offline edit' });
        }, bytes);
        console.log('FilmCraft actual offline import/sequence PASS');
        // Keep the H.264 requirement: do not count an alternative codec as a passing H.264 test.
        // Probe the independent Motion JPEG encoder as well, to identify a usable local alternative.
        for (const [format, extension, codec] of [['h264', 'mp4', 'h264'], ['mjpeg', 'mov', 'mjpeg']]) {
          try {
            const exportStart = performance.now();
            const path = '/exports/privacy.' + extension;
            const started = await child.evaluate(async ({ format, path, bitrateKbps }) =>
              filmcraft.execute('file.exportMedia', { format, path, bitrateKbps, audio: false }), { format, path, bitrateKbps: stress ? 2500 : 400 });
            const completed = await waitForExportJob(() => child.evaluate(() => filmcraft.execute('jobs.list')), started.job);
            assert.ok(completed?.finished && completed.result && !completed.result.error,
              'FilmCraft export job failed: ' + JSON.stringify(completed));
            assert.ok(completed.result.frames > 0 && completed.result.bytes > 0, 'FilmCraft export report has no media: ' + JSON.stringify(completed.result));
            assert.equal(completed.result.path, started.path, 'Unexpected export output path');
            // Upstream readFile() returns Promise<Uint8Array>, not Uint8Array.
            const exported = await child.evaluate(async path => Array.from(await filmcraft.readFile(path)), completed.result.path);
            assert.equal(exported.length, completed.result.bytes, 'Offline media bytes differ from completed export report');
            const output = join(temp, 'export.' + extension);
            await writeFile(output, Buffer.from(exported));
            const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', output], { encoding: 'utf8' }));
            assert.ok(info.streams.some(stream => stream.codec_type === 'video' && stream.codec_name === codec && stream.width > 0 && stream.height > 0), 'Wrong or unreadable output codec');
            // Decode the entire synthetic output too, rather than trusting container metadata alone.
            execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', output, '-map', '0:v:0', '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60000 });
            const video = info.streams.find(stream => stream.codec_type === 'video');
            assert.ok(Number(video.duration) > 0, 'Exported video has no positive duration');
            if (stress) {
              assert.equal(video.width,1280); assert.equal(video.height,720);
              assert.equal(completed.result.frames,48);
              assert.ok(Math.abs(Number(video.duration)-2)<0.05);
            }
            console.log('FilmCraft actual offline ' + format + ' export PASS: ' + JSON.stringify({ stress, elapsedMs: Math.round(performance.now()-exportStart), bytes: exported.length, frames: completed.result.frames, codec: video.codec_name, width: video.width, height: video.height, duration: video.duration }));
          } catch (error) { recordFailure(app.id, format + ' export', error); }
        }
      }
      // The helper was loaded before offline mode. Test the actual local UI, not an injected command shortcut.
      const hasAssistant = await page.locator('[data-studio-assistant-panel]').count();
      if (!live || process.env.STUDIO_AUDIT_EXPECTED_REVISION) assert.equal(hasAssistant,1,app.id + ': missing assistant markup');
      if (hasAssistant) await verifyStudioAssistant({app,page,child});
      if (screenDir) await page.screenshot({ path:join(screenDir, app.id+'-edited.png') });
      assert.equal(requests.length, before, app.id + ': offline operation sent a request');
      assert.deepEqual(violations, [], app.id + ': unexpected network requests');
      assert.deepEqual(runtimeErrors, [], app.id + ': uncaught application errors');
      console.log('Studio console diagnostics: ' + JSON.stringify({ editor: app.id, errors: consoleErrors }));
      assert.ok(!consoleErrors.some(message => /WebAssembly\.RuntimeError|wasm trap|panicked at|unreachable executed/i.test(message)), app.id + ': WASM runtime error');
      console.log('Studio privacy boundary PASS: ' + app.id + ' (editor frame, sandbox, offline file probe)');
      page.once('dialog', dialog => dialog.accept());
      await page.locator('[data-studio-close]').click();
      assert.equal(await iframe.getAttribute('src'), null, app.id + ': editor not closed');
      assert.ok(await page.locator('[data-studio-wrap]').isHidden());
      if (wrapper.preparedBytes !== null) assert.equal(await page.locator('[data-studio-wrap]').getAttribute('data-studio-prepared-bytes'), '0', app.id + ': retained prepared asset references');
      if (manifest.assets.every(asset => Number.isSafeInteger(asset.bytes))) {
        assert.equal(await page.evaluate(() => { const e = new Event('beforeunload',{cancelable:true}); window.dispatchEvent(e); return e.defaultPrevented; }),false);
        console.log('Studio work-loss warning lifecycle PASS: ' + app.id);
      }
      // Check detached wrapper in a fresh context so work state and window opener are not shared.
      if (await page.locator('[data-studio-window]').count()) {
        await context.setOffline(false);
        const popup = context.waitForEvent('page', { timeout: 15000 });
        const popupLink = explicitCompatibility
          ? page.locator(`[data-studio-window][href*="renderer=webgl"]${korean ? '[href*="lang=ko"]' : ':not([href*="lang=ko"])'}`)
          : korean ? page.locator('[data-studio-window][href*="lang=ko"]:not([href*="renderer"])') : page.locator('[data-studio-window]').first();
        await popupLink.click();
        const detached = await popup;
        try {
          await detached.waitForFunction(() => document.body.classList.contains('studio-detached-active'), null, { timeout: 180000 });
          assert.equal(new URL(detached.url()).pathname, '/' + app.path + 'window/');
          assert.equal(new URL(detached.url()).searchParams.get('open'), '1');
          assert.equal(await detached.locator('body').getAttribute('data-ad-free'), 'true');
          assert.equal(await detached.locator('script[src*="adsbygoogle"], meta[name="google-adsense-account"], [data-ad-slot], [data-ad-client]').count(), 0);
          assert.equal(await detached.evaluate(() => window.opener), null);
          assert.equal(await detached.locator('[data-studio-frame]').getAttribute('sandbox'), 'allow-scripts allow-downloads');
          await detached.locator('[data-studio-frame]').contentFrame().locator('canvas').first().waitFor({ timeout: 180000 });
          if (korean) {
            const koreanFrame=detached.frames().find(f=>f.url().includes('/editor.html'));
            assert.equal(await koreanFrame.evaluate(()=>navigator.language),'ko-KR');
            await koreanFrame.waitForFunction(() => [...document.querySelectorAll('[id$="_loading"], #loading')].every(n=>n.hidden || getComputedStyle(n).display==='none' || getComputedStyle(n).visibility==='hidden'),null,{timeout:180000});
            if (screenDir) await detached.screenshot({ path:join(screenDir, app.id+'-korean.png') });
          }
          await detached.setViewportSize({ width: 900, height: 650 });
          const dimensions = await detached.locator('[data-studio-frame]').boundingBox();
          assert.ok(dimensions?.width > 0 && dimensions.width <= 900 && dimensions.height > 0);
          console.log('Studio detached resize PASS: ' + app.id);
        } finally { await detached.close(); }
      }
      // Test cancellation without measuring the artificial delay as startup time.
      const cancel = page.locator('[data-studio-cancel]');
      if (await cancel.count()) {
        await context.setOffline(false);
        let release;
        const gate = new Promise(resolve => { release = resolve; });
        const hold = async route => { await gate; await route.abort().catch(() => {}); };
        await page.route('**/asset-manifest.json', hold, { times: 1 });
        try {
          const request = page.waitForRequest(url => url.url().endsWith('/asset-manifest.json'), { timeout: 10000 });
          await page.locator('[data-studio-open]').first().click();
          await request;
          assert.ok(await cancel.isVisible(), app.id + ': preparation cancel is not visible during download');
          await cancel.click();
          assert.ok(await cancel.isHidden(), app.id + ': preparation cancel remains visible');
          assert.equal(await iframe.getAttribute('src'), null);
          assert.equal(await page.locator('[data-studio-wrap]').getAttribute('data-studio-prepared-bytes'), '0');
          assert.ok(await page.locator('[data-studio-open]').first().isEnabled());
          console.log('Studio cancel/cleanup PASS: ' + app.id);
        } finally { release(); await page.unroute('**/asset-manifest.json', hold); }
      }
    } catch (error) {
      if (screenDir) await page.screenshot({ path:join(screenDir, app.id+'-failure.png') }).catch(()=>{});
      console.error('Studio failure diagnostics: ' + JSON.stringify({ editor: app.id, violations, runtimeErrors, consoleErrors }));
      console.error('Studio failure stack: ' + String(error?.stack ?? error));
      recordFailure(app.id, 'privacy or functional audit', error);
    }
    finally { await context.close(); }
  }
  if (failures.length) throw new Error('Studio audit failed (' + failures.length + '):\n' + failures.join('\n'));
} finally { await browser.close(); if (!live) await new Promise(resolve => server.close(resolve)); await rm(temp, { recursive: true, force: true }); }
