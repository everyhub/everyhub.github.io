import { assistantBridgeScript } from './studio-assistant-bridge.mjs';
// Serialized into the editor and dedicated blob workers before upstream code runs.
export function assetClient(port) {
  let next = 0;
  const pending = new Map();
  port.onmessage = ({ data }) => {
    const p = pending.get(data?.id);
    if (!p) return;
    pending.delete(data.id);
    clearTimeout(p.timer);
    if (data.ok && data.bytes instanceof ArrayBuffer) p.resolve(data);
    else p.reject(new TypeError('Local studio asset unavailable'));
  };
  return index => new Promise((resolve, reject) => {
    const id = ++next;
    const timer = setTimeout(() => { pending.delete(id); reject(new TypeError('Studio asset timeout')); }, 120000);
    pending.set(id, { resolve, reject, timer });
    port.postMessage({ id, index });
  });
}

export function guardNetwork(scope, root, assets, ask, resolutionBase = root) {
  const indexes = new Map(assets.map((entry, i) => [entry.name, i]));
  const base = new URL(root);
  const blocked = () => { throw new DOMException('Studio network access is blocked', 'SecurityError'); };
  const lock = (object, key, value) => {
    if (object && key in object) Object.defineProperty(object, key, { value, configurable: false, writable: false });
  };
  const localFetch = async (input, init = {}) => {
    const request = input instanceof Request ? input : null;
    if (String(init.method ?? request?.method ?? 'GET').toUpperCase() !== 'GET' || init.body != null || request?.body != null) blocked();
    const signal = init.signal ?? request?.signal;
    if (signal?.aborted) throw signal.reason;
    const url = new URL(request?.url ?? String(input), resolutionBase);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || url.username || url.password) blocked();
    const name = decodeURIComponent(url.pathname.slice(base.pathname.length));
    if (name === 'fonts/manifest.txt' && !indexes.has(name)) return new Response('');
    const index = indexes.get(name);
    if (index === undefined) blocked();
    const { bytes, type } = await ask(index);
    if (signal?.aborted) throw signal.reason;
    const entry = assets[index];
    const stream = entry.gzip ? new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')) : bytes;
    return new Response(stream, { headers: { 'Content-Type': entry.gzip || name.endsWith('.wasm') ? 'application/wasm' : type || 'application/octet-stream' } });
  };
  lock(scope, 'fetch', localFetch);
  for (const key of ['XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'RTCPeerConnection', 'webkitRTCPeerConnection', 'SharedWorker']) lock(scope, key, blocked);
  lock(scope.navigator, 'sendBeacon', blocked);
  return { lock, blocked, indexes, base };
}

// A narrowly scoped compatibility adapter, never actual persistent storage.
// PhotoCraft's web shell expects Storage.getItem/setItem for this exact preference key.
export function createPhotoPreferences() {
  let value = null;
  const key = 'photocraft.preferences';
  const check = name => {
    if (String(name) !== key) throw new DOMException('Studio persistent storage is blocked', 'SecurityError');
  };
  return Object.freeze({
    getItem(name) { check(name); return value; },
    setItem(name, text) {
      check(name);
      const data = String(text);
      if (data.length > 2 * 1024 * 1024) throw new DOMException('Studio preference limit exceeded', 'QuotaExceededError');
      // Reject invalid preference payloads; no network, browser database or host bridge.
      const parsed = JSON.parse(data);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new TypeError('Invalid PhotoCraft preferences');
      value = data;
    },
    removeItem(name) { check(name); value = null; },
    clear() { value = null; },
    key(index) { return Number(index) === 0 && value !== null ? key : null; },
    get length() { return value === null ? 0 : 1; },
  });
}

export function installEditorGuard(assets, clientSource, guardSource) {
  if (window.top === window.self || self.origin !== 'null') { location.replace('../../../studio/'); return; }
  const base = new URL('.', location.href);
  if (/\/studio-runtime\/photocraft\/[^/]+\/$/.test(base.pathname)) {
    Object.defineProperty(window, 'localStorage', { value: createPhotoPreferences(), configurable: false, writable: false });
  }
  if (new URLSearchParams(location.search).get('lang') === 'ko') {
    // Only the iframe's locale preference changes; never send text to a translation service.
    Object.defineProperty(navigator, 'language', { value: 'ko-KR', configurable: true });
    Object.defineProperty(navigator, 'languages', { value: Object.freeze(['ko-KR', 'ko', 'en']), configurable: true });
  }
  const channel = new MessageChannel();
  const ask = assetClient(channel.port1);
  parent.postMessage({ type: 'everyhub-studio-assets-v1' }, base.origin, [channel.port2]);
  const { lock, blocked, indexes } = guardNetwork(window, base.href, assets, ask);
  // Upstream help/community link handlers may call open; return null without navigating.
  lock(window, 'open', () => null);
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a[href]');
    if (!a) return;
    const url = new URL(a.href, base);
    if (!['blob:', 'data:'].includes(url.protocol) && (url.origin !== base.origin || url.pathname !== location.pathname || url.search !== location.search)) event.preventDefault();
  }, true);
  const NativeWorker = window.Worker;
  if (!NativeWorker) return;
  lock(window, 'Worker', class extends NativeWorker {
    constructor(script, options) {
      const url = new URL(script, base);
      const name = decodeURIComponent(url.pathname.slice(base.pathname.length));
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || !indexes.has(name) ||
          !/\.(?:m?js)$/.test(name) || options?.type !== 'module') blocked();
      url.search = ''; url.hash = '';
      const workerChannel = new MessageChannel();
      const bootstrapCode = [
        'const assetClient = ' + clientSource + ';',
        'const guardNetwork = ' + guardSource + ';',
        'const init = await new Promise(resolve => self.addEventListener("message", e => { e.stopImmediatePropagation(); resolve(e.ports[0]); }, {once:true}));',
        'const ask = assetClient(init);',
        'const { lock, blocked } = guardNetwork(self, ' + JSON.stringify(base.href) + ', ' + JSON.stringify(assets) + ', ask, ' + JSON.stringify(new URL('.', url).href) + ');',
        'lock(self, "Worker", blocked);',
        'lock(self, "importScripts", blocked);',
        'await import(' + JSON.stringify(url.href) + ');',
        'init.postMessage({ready:true});'
      ].join('\n');
      const bootstrap = URL.createObjectURL(new Blob([bootstrapCode], { type: 'text/javascript' }));
      try { super(bootstrap, options); } catch (error) { URL.revokeObjectURL(bootstrap); throw error; }
      const send = super.postMessage.bind(this);
      const pending = [];
      let ready = false;
      const finish = () => { URL.revokeObjectURL(bootstrap); workerChannel.port1.close(); };
      this.addEventListener('error', finish, { once: true });
      workerChannel.port1.onmessage = async ({ data }) => {
        if (data?.ready) {
          ready = true;
          URL.revokeObjectURL(bootstrap);
          for (const args of pending.splice(0)) send(...args);
          return;
        }
        if (!Number.isSafeInteger(data?.id) || !Number.isSafeInteger(data?.index) || data.index < 0 || data.index >= assets.length) return;
        try {
          const result = await ask(data.index);
          workerChannel.port1.postMessage({ id: data.id, ok: true, bytes: result.bytes, type: result.type }, [result.bytes]);
        } catch { workerChannel.port1.postMessage({ id: data.id, ok: false }); }
      };
      this.postMessage = (...args) => { if (ready) send(...args); else pending.push(args); };
      send(null, [workerChannel.port2]);
      const terminate = super.terminate.bind(this);
      this.terminate = () => { finish(); terminate(); };
    }
  });
}

export function studioGuardScript(assets) {
  // HTML parsing normalizes CRLF to LF before checking inline script CSP hashes.
  // Generate the same source bytes on Windows and Linux, including worker code.
  const source = fn => fn.toString().replace(/\r\n?/g, '\n');
  return 'const createPhotoPreferences = ' + source(createPhotoPreferences) + ';\nconst assetClient = ' + source(assetClient) + ';\nconst guardNetwork = ' + source(guardNetwork) +
    ';\n(' + source(installEditorGuard) + ')(' + JSON.stringify(assets) + ', ' +
    JSON.stringify(source(assetClient)) + ', ' + JSON.stringify(source(guardNetwork)) + ');' + assistantBridgeScript();
}
