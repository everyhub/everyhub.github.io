/* Runs the segmentation models off the main thread. Only receives pixel tensors; never touches the network except to load its own model files from the same origin. */
const assetBase = new URL('./', self.location.href);
importScripts(new URL('vendor/ort.wasm.min.js', assetBase).href);

ort.env.wasm.wasmPaths = new URL('vendor/', assetBase).href;
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.min(4, self.navigator.hardwareConcurrency || 4)
  : 1;

const MODELS = {
  general: { url: 'models/ormbg.onnx', input: 'pixel_values' },
  fast: { url: 'models/u2netp.onnx', input: 'input.1' },
  portrait: { url: 'models/modnet-fp32.onnx', input: 'input' },
  matte: { url: 'models/vitmatte.onnx', input: 'pixel_values' },
};

const sessions = Object.create(null);
let offline = false;

async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url, { method: 'GET', mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
  if (!res.ok) throw new Error(`모델 파일을 불러오지 못했습니다 (${res.status})`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (total) onProgress(Math.min(1, loaded / total));
  }
  const out = new Uint8Array(loaded);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.length; }
  return out;
}

function getSession(name) {
  if (!Object.hasOwn(MODELS, name)) throw new Error('지원하지 않는 모델입니다.');
  if (!sessions[name]) {
    if (offline) throw new Error('오프라인 준비를 해제하고 필요한 모델을 먼저 받아 주세요.');
    sessions[name] = (async () => {
      const bytes = await fetchWithProgress(new URL(MODELS[name].url, assetBase).href, (value) =>
        postMessage({ type: 'progress', model: name, value }));
      postMessage({ type: 'progress', model: name, value: 1 });
      return ort.InferenceSession.create(bytes, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
    })().catch((err) => { delete sessions[name]; throw err; });
  }
  return sessions[name];
}

self.onmessage = async ({ data: msg }) => {
  const { id, type, model } = msg;
  try {
    if (type === 'offline') {
      offline = msg.enabled === true;
      postMessage({ id, type: 'offline', enabled: offline });
      return;
    }
    if (type === 'load') {
      await getSession(model);
      postMessage({ id, type: 'loaded', model });
      return;
    }
    if (type === 'run') {
      // Pixel-bearing messages are inference only. No fetch or session creation here.
      if (!sessions[model]) throw new Error('모델을 먼저 준비해 주세요.');
      const session = await sessions[model];
      const input = new ort.Tensor('float32', msg.data, [1, msg.channels || 3, msg.height, msg.width]);
      let output;
      try {
        const outputName = session.outputNames[0];
        const results = await session.run({ [MODELS[model].input]: input }, [outputName]);
        output = results[outputName];
        const [, , h, w] = output.dims;
        const alpha = new Float32Array(output.data);
        if (model === 'fast') {
          // Match U²-Net's original saliency-mask postprocessing.
          let low = Infinity, high = -Infinity;
          for (const value of alpha) { low = Math.min(low, value); high = Math.max(high, value); }
          if (high - low > 1e-6) {
            for (let i = 0; i < alpha.length; i++) {
              const value = (alpha[i] - low) / (high - low);
              // Suppress faint background noise without binarizing soft edges.
              alpha[i] = Math.max(0, Math.min(1, (value - 0.015) / 0.97));
            }
          }
        }
        postMessage({ id, type: 'result', alpha, width: w, height: h }, [alpha.buffer]);
      } finally {
        msg.data.fill(0);
        input.dispose?.();
        output?.dispose?.();
      }
    }
  } catch (err) {
    postMessage({ id, type: 'error', message: String(err && err.message || err) });
  }
};
