import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { guardNetwork, studioGuardScript, createPhotoPreferences } from '../src/studio-runtime-guard.mjs';
import { editorDocument } from '../build-studio.mjs';
const root = 'https://example.com/studio-runtime/test/1/';
const assets = [{ name: 'app.wasm', file: 'app.wasm', gzip: false, sha256: '0'.repeat(64) }];
test('editor CSP blocks direct connections; resource broker receives only fixed indices', async () => {
  const seen = [];
  const scope = { fetch, XMLHttpRequest() {}, WebSocket() {}, RTCPeerConnection() {}, navigator: { sendBeacon() {} } };
  guardNetwork(scope, root, assets, async index => {
    seen.push(index); return { bytes: new Uint8Array([1, 2]).buffer, type: 'application/wasm' };
  });
  const response = await scope.fetch(root + 'app.wasm?private=canary');
  assert.equal(response.headers.get('content-type'), 'application/wasm');
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [1, 2]);
  for (const url of ['https://external.invalid/file', root + 'not-listed', root + '../app.wasm']) await assert.rejects(scope.fetch(url));
  await assert.rejects(scope.fetch(root + 'app.wasm', { method: 'POST', body: 'private' }));
  assert.deepEqual(seen, [0]);
  for (const key of ['XMLHttpRequest', 'WebSocket', 'RTCPeerConnection']) assert.throws(() => scope[key]());
  assert.throws(() => scope.navigator.sendBeacon());
  assert.equal(Object.getOwnPropertyDescriptor(scope, 'fetch').writable, false);
  const html = editorDocument('<meta charset="utf-8"><script>void 0</script>', assets);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /worker-src blob:/);
  assert.match(html, /img-src blob: data:/);
  assert.match(html, /font-src blob: data:/);
  assert.doesNotMatch(html, /connect-src 'self'/);
  assert.doesNotThrow(() => new Function(studioGuardScript(assets)));
  const windowsHTML = editorDocument('<meta charset="utf-8">\r\n<script>\r\nvoid 0;\r\n</script>', assets);
  for (const [,script] of windowsHTML.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    assert.doesNotMatch(script, /\r/);
    const hash = createHash('sha256').update(script).digest('base64');
    assert.ok(windowsHTML.includes(`'sha256-${hash}'`));
  }
});

test('PhotoCraft preferences stay in a bounded, isolated memory-only adapter', () => {
  const key = 'photocraft.preferences';
  const first = createPhotoPreferences(), second = createPhotoPreferences();
  assert.equal(first.getItem(key), null);
  first.setItem(key, '{"theme":"dark"}');
  assert.equal(first.getItem(key), '{"theme":"dark"}');
  assert.equal(second.getItem(key), null);
  assert.throws(() => first.setItem('user-document', '{}'), /storage is blocked/);
  assert.throws(() => first.setItem(key, 'not JSON'));
  assert.throws(() => first.setItem(key, JSON.stringify({ text: 'x'.repeat(2 * 1024 * 1024) })), /limit exceeded/);
  first.clear();
  assert.equal(first.getItem(key), null);
});
