import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { guidedAlpha, matteRegion, portraitSize, primaryPortrait, reconnectStrands, strandAlpha } from '../src/background-removal/mask-quality.mjs';
import { fingerprintAssets } from '../build-assets.mjs';

const root = new URL('../src/background-removal/', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');

test('인물 자동은 한 번의 추론으로 잔머리를 다듬고 저대비 경계와 불투명한 옷을 보호한다', async () => {
  const html = await read('index.html');
  assert.match(html, /name="model" value="portrait" checked/);
  assert.match(html, /id="solo" checked/);
  assert.doesNotMatch(html, /id="precise" checked/);
  const samples = [10,10,10,0.5, 110,110,110,0.5];
  assert.ok(strandAlpha(0.05, 60,60,60, samples, 0) > 0.7);
  assert.equal(strandAlpha(0, 60,60,60, samples, 0), 0);
  assert.ok(strandAlpha(0.5, 220,220,220, samples, 0) < 0.1);
  assert.equal(strandAlpha(1, 220,220,220, samples, 0), 1);
  assert.equal(strandAlpha(0.4, 40,40,40, [10,10,10,0.5, 11,11,11,0.5], 0), 0.4);
  const fp32 = await readFile(new URL('models/modnet-fp32.onnx', root));
  assert.equal(createHash('sha256').update(fp32).digest('hex'), '07c308cf0fc7e6e8b2065a12ed7fc07e1de8febb7dc7839d7b7f15dd66584df9');
});

test('세로·가로 16:9 사진의 짧은 변을 유지하고 긴 파노라마의 추론 크기를 제한한다', () => {
  assert.deepEqual(portraitSize(1080, 1920), [512, 896]);
  assert.deepEqual(portraitSize(1920, 1080), [896, 512]);
  assert.deepEqual(portraitSize(8000, 1000), [1024, 128]);
});

test('가는 대각선과 반투명 경계를 보존하고 낮은 신뢰도로 연결된 다른 인물은 제외한다', () => {
  const w = 24, h = 16, alpha = new Float32Array(w * h);
  for (let y = 5; y < 14; y++) {
    alpha.fill(1, y * w + 8, y * w + 14);
    alpha.fill(1, y * w + 20, y * w + 23);
  }
  alpha[0] = alpha[1] = 1;
  alpha[4 * w + 7] = alpha[3 * w + 6] = 0.8;
  alpha.fill(0.1, 9 * w + 14, 9 * w + 20);
  const original = alpha.slice();
  const mask = primaryPortrait(alpha, w, h);
  assert.deepEqual(alpha, original);
  assert.equal(mask[3 * w + 6], alpha[3 * w + 6]);
  assert.equal(mask[9 * w + 14], alpha[9 * w + 14]);
  for (const i of [0, 1, 9 * w + 19, 9 * w + 20]) assert.equal(mask[i], 0);
});

test('같은 크기라면 가운데 인물을 선택하고 양쪽 테두리는 서로 연결하지 않는다', () => {
  const a = new Float32Array(100);
  for (const i of [0, 1, 10, 11, 44, 45, 54, 55]) a[i] = 1;
  const center = primaryPortrait(a, 10, 10);
  assert.equal(center[0], 0);
  assert.equal(center[44], 1);
  a.fill(0);
  a[49] = a[50] = a[51] = a[60] = 1;
  const edge = primaryPortrait(a, 10, 10);
  assert.equal(edge[49], 0);
  assert.equal(edge[50], 1);
  a.fill(0.2);
  assert.deepEqual(primaryPortrait(a, 10, 10), a);
});

test('밝은 결이 있는 가는 전경은 양쪽의 불투명한 부분을 따라 복원한다', () => {
  const w = 48, n = w * w, origin = 24 * w + 24;
  for (const step of [1, w, w - 1, w + 1]) {
    const alpha = new Float32Array(n), colors = new Uint8ClampedArray(n * 4);
    for (let t = -7; t <= 7; t++) alpha[origin + t * step] = Math.abs(t) <= 2 ? 0.44 : 1;
    const copy = alpha.slice();
    const floor = reconnectStrands(alpha, colors, w, w);
    assert.ok(floor[origin] > 0.95);
    assert.deepEqual(alpha, copy);
    assert.ok(floor.every((value, i) => value >= 0 && value <= 1 && (alpha[i] || !value)));
    alpha[origin - step] = 0;
    assert.equal(reconnectStrands(alpha, colors, w, w)[origin], 0);
  }
});

test('하이라이트를 보존하되 색이 다른 빈틈과 고립된 점은 채우지 않는다', () => {
  const w = 40, i = 20 * w + 20;
  const alpha = new Float32Array(w * w), pixels = new Uint8ClampedArray(4 * w * w);
  alpha[i] = 0.5;
  assert.equal(reconnectStrands(alpha, pixels, w, w)[i], 0);
  alpha.fill(1);
  alpha[i] = 0.5;
  pixels.fill(55, i * 4, i * 4 + 3);
  assert.ok(reconnectStrands(alpha, pixels, w, w)[i] > 0.9);
  pixels.fill(254, i * 4, i * 4 + 3);
  assert.equal(reconnectStrands(alpha, pixels, w, w)[i], 0);
  alpha[i] = 0.8;
  assert.ok(reconnectStrands(alpha, pixels, w, w)[i] > 0.9);
  alpha.fill(0.5);
  assert.ok(reconnectStrands(alpha, pixels, w, w).every(v => v === 0));
});

test('정밀 보정은 경계가 있을 때만 실행하고 작은 피사체 주변에 여백을 둔다', () => {
  const trimap = new Float32Array(512 * 512);
  assert.equal(matteRegion(trimap, 512, 512), null);
  trimap[256 * 512 + 256] = 1;
  assert.equal(matteRegion(trimap, 512, 512), null);
  trimap[255 * 512 + 256] = 0.5;
  assert.deepEqual(matteRegion(trimap, 512, 512), { x: 192, y: 192, width: 128, height: 128 });
  trimap[0] = 0.5;
  trimap[trimap.length - 1] = 1;
  assert.deepEqual(matteRegion(trimap, 512, 512), { x: 0, y: 0, width: 512, height: 512 });
});

test('원본 색이 구분되는 경계를 살리고 균일한 곳의 반투명도는 보존한다', () => {
  const guide = new Uint8ClampedArray([0,0,0,255, 255,255,255,255, 0,0,0,255, 255,255,255,255]);
  const sample = (color, mask = [0,1,0,1]) => guidedAlpha(mask, guide, 0,1,2,3, 0.5,0.5, color,color,color);
  assert.ok(sample(255) > 0.8);
  assert.ok(sample(0) < 0.2);
  assert.equal(sample(255, [0.35,0.35,0.35,0.35]), 0.35);
  guide.fill(0);
  assert.equal(sample(0), 0.5);
});

test('누끼의 이미지 처리 경로는 저장소·공유 API를 쓰지 않고 모델은 고정된 파일만 받는다', async () => {
  const [app, worker, helper, html] = await Promise.all(['app.js','worker.js','mask-quality.mjs','index.html'].map(read));
  assert.doesNotMatch(app + worker + helper, /navigator\.(?:share|sendBeacon)|indexedDB|localStorage|sessionStorage|WebSocket|XMLHttpRequest|trainingSession/i);
  assert.doesNotMatch(app + helper, /\bfetch\s*\(/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /img-src blob: data:/);
  assert.match(worker, /method: 'GET', mode: 'same-origin', credentials: 'omit', redirect: 'error'/);
  assert.equal(worker.match(/\bfetch\s*\(/g)?.length, 1);
  assert.doesNotMatch(worker.slice(worker.indexOf("if (type === 'run')")), /getSession\(|fetch\(/);
  assert.deepEqual([...worker.matchAll(/url: '([^']+)'/g)].map(m => m[1]).sort(),
    ['models/modnet-fp32.onnx', 'models/ormbg.onnx', 'models/u2netp.onnx', 'models/vitmatte.onnx']);
  const fast = await readFile(new URL('models/u2netp.onnx',root));
  assert.equal(createHash('sha256').update(fast).digest('hex'), '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8');
});

test('누끼 편집기가 배포된 보정 모듈과 워커의 버전을 따른다', async () => {
  const files = new Map();
  for (const name of ['app.js','worker.js','mask-quality.mjs']) files.set('assets/background-removal/' + name, await read(name));
  const app = fingerprintAssets(files, 'https://example.com/').contents.get('assets/background-removal/app.js');
  assert.match(app, /worker\.js\?v=[0-9a-f]{16}/);
  assert.match(app, /mask-quality\.mjs\?v=[0-9a-f]{16}/);
});
