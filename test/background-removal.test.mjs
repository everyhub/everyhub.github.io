import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { guidedAlpha, matteRegion, strandAlpha } from '../src/background-removal/mask-quality.mjs';
import { fingerprintAssets } from '../build-assets.mjs';

const root = new URL('../src/background-removal/', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');

test('인물 자동은 한 번의 추론으로 잔머리를 다듬고 저대비 경계와 불투명한 옷을 보호한다', async () => {
  const html = await read('index.html');
  assert.match(html, /name="model" value="portrait" checked/);
  assert.doesNotMatch(html, /id="precise" checked/);
  const samples = [10,10,10,0.5, 110,110,110,0.5];
  assert.ok(strandAlpha(0.05, 60,60,60, samples, 0) > 0.7);
  assert.ok(strandAlpha(0.5, 220,220,220, samples, 0) < 0.1);
  assert.equal(strandAlpha(1, 220,220,220, samples, 0), 1);
  assert.equal(strandAlpha(0.4, 40,40,40, [10,10,10,0.5, 11,11,11,0.5], 0), 0.4);
  const fp32 = await readFile(new URL('models/modnet-fp32.onnx', root));
  assert.equal(createHash('sha256').update(fp32).digest('hex'), '07c308cf0fc7e6e8b2065a12ed7fc07e1de8febb7dc7839d7b7f15dd66584df9');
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
