import { chooseStudioRenderer } from './studio-graphics.mjs';
import { preparedSize, readExactAsset } from './studio-memory.mjs';
const buttons = [...document.querySelectorAll('[data-studio-open]')];
const open = buttons[0];
const windowMode = document.body.hasAttribute('data-ad-free') && /\/window\/$/.test(location.pathname);
const setDisabled = value => buttons.forEach(button => { button.disabled = value; });
const wrap = document.querySelector('[data-studio-wrap]');
const frame = document.querySelector('[data-studio-frame]');
const status = document.querySelector('[data-studio-status]');
const initial = status.textContent;
const cancel = document.querySelector('[data-studio-cancel]');
const showPrepared = bytes => { wrap.dataset.studioPreparedBytes = String(bytes); };
let session = null;
let assistant = null;
const assistantToggle = document.querySelector('[data-studio-assistant-toggle]');
const assistantPanel = document.querySelector('[data-studio-assistant-panel]');
const preventWorkLoss = event => {
  // Warn while an editor is open without inspecting or collecting work data.
  if (session && frame.hasAttribute('src')) { event.preventDefault(); event.returnValue = ''; }
};

const safeName = value => typeof value === 'string' && value.length > 0 &&
  !value.startsWith('/') && !/[\\:?#\x00-\x1f]/.test(value) &&
  value.split('/').every(part => part && part !== '.' && part !== '..');
const localURL = (root, name) => new URL(name.split('/').map(encodeURIComponent).join('/'), root);
const hashHex = bytes => crypto.subtle.digest('SHA-256', bytes).then(hash =>
  Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join(''));
const get = (url, signal) => fetch(url, { method: 'GET', mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal });

function closeSession() {
  assistant?.dispose(); assistant = null;
  if(assistantToggle)assistantToggle.hidden=true;
  window.removeEventListener('beforeunload', preventWorkLoss);
  if (session) {
    const active = session;
    session = null;
    active.abort.abort();
    active.port?.close();
    active.prepared.length = 0;
    active.assets = null;
  }
  showPrepared(0);
  delete wrap.dataset.studioRendererMode;
  delete wrap.dataset.studioRendererReason;
  cancel.hidden = true;
  frame.removeAttribute('src');
  wrap.hidden = true;
  document.body.classList.remove('studio-editor-active', 'studio-detached-active', 'studio-detached');
  setDisabled(false);
}

window.addEventListener('message', event => {
  const active = session;
  if (!active || active.port || !active.assets || event.source !== frame.contentWindow || event.origin !== 'null' ||
      event.data?.type !== 'everyhub-studio-assets-v1' || event.ports.length !== 1) return;
  const port = active.port = event.ports[0];
  port.onmessage = async ({ data }) => {
    if (session !== active || !data || Object.keys(data).length !== 2 ||
        !Number.isSafeInteger(data.id) || !Number.isSafeInteger(data.index) ||
        data.index < 0 || data.index >= active.assets.length) return;
    const { id, index } = data;
    const entry = active.assets[index];
    try {
      const prepared = active.prepared[index];
      if (!prepared) throw new Error('Asset not prepared');
      const bytes = prepared.bytes.slice(0);
      if (session === active) port.postMessage({ id, ok: true, bytes, type: prepared.type }, [bytes]);
    } catch { if (session === active) port.postMessage({ id, ok: false }); }
  };
});

async function openEditor(event) {
  if (session) return;
  const korean = event.currentTarget.dataset.studioLanguage === 'ko' ||
    (windowMode && new URLSearchParams(location.search).get('lang') === 'ko');
  const explicitWebgl = event.currentTarget.dataset.studioRenderer === 'webgl';
  const url = new URL(open.dataset.editor, location.href);
  const root = new URL('.', url);
  if (root.origin !== location.origin || !root.pathname.startsWith('/studio-runtime/')) return;
  const active = session = { root, abort: new AbortController(), port: null, assets: null, prepared: [] };
  setDisabled(true);
  cancel.hidden = false;
  showPrepared(0);
  status.textContent = '검증된 편집기 자원을 준비하는 중입니다.';
  try {
    const renderer = await chooseStudioRenderer({ supportsWebgl: buttons.some(button=>button.dataset.studioRenderer === 'webgl'), explicitWebgl, gpu:navigator.gpu });
    if (session !== active) return;
    wrap.dataset.studioRendererMode = renderer.mode;
    wrap.dataset.studioRendererReason = renderer.reason;
    const compatibility = renderer.mode === 'webgl2';
    const manifest = await get(new URL('asset-manifest.json', root), active.abort.signal);
    if (!manifest.ok) throw new Error('Manifest unavailable');
    const { assets } = await manifest.json();
    if (!Array.isArray(assets) || !assets.length || assets.some(entry => !safeName(entry.name) || !safeName(entry.file) ||
      entry.file !== (entry.gzip ? entry.name + '.gz' : entry.name) || !/^[a-f0-9]{64}$/.test(entry.sha256)) ||
      new Set(assets.map(entry => entry.name)).size !== assets.length) throw new Error('Invalid asset manifest');
    const totalBytes = preparedSize(assets);
    if (session !== active) return;
    // Prepare all fixed assets before the child starts. The broker never performs HTTP requests.
    let next = 0, completed = 0, preparedBytes = 0;
    // Bound concurrent allocation on constrained devices; retain every verified asset for offline work.
    const concurrency = navigator.deviceMemory > 0 && navigator.deviceMemory <= 2 ? 1 : navigator.deviceMemory > 0 && navigator.deviceMemory <= 4 ? 2 : 4;
    await Promise.all(Array.from({ length: Math.min(concurrency, assets.length) }, async () => {
      while (session === active && next < assets.length) {
        const index = next++;
        const entry = assets[index];
        const response = await get(localURL(root, entry.file), active.abort.signal);
        if (!response.ok) throw new Error('Asset unavailable');
        const bytes = await readExactAsset(response, entry.bytes);
        if (await hashHex(bytes) !== entry.sha256) throw new Error('Asset hash mismatch');
        if (session !== active) return;
        active.prepared[index] = { bytes, type: response.headers.get('content-type') };
        preparedBytes += bytes.byteLength;
        showPrepared(preparedBytes);
        status.textContent = '검증된 편집기 자원을 준비하는 중입니다. (' + (++completed) + '/' + assets.length + ')';
      }
    }));
    if (session !== active) return;
    if (preparedBytes !== totalBytes) throw Error('Prepared asset inventory mismatch');
    active.assets = assets;
    // Load the tiny local helper before the isolated editor is opened so it works offline.
    if(assistantToggle&&assistantPanel){
      try{
        const {createAssistant}=await import('./studio-assistant-browser.mjs');
        if(session!==active)return;
        assistant=createAssistant({app:root.pathname.split('/')[2],frame,panel:assistantPanel,toggle:assistantToggle});
        assistantToggle.hidden=false;
      }catch{ if(session!==active)return; assistantToggle.hidden=true; }
    }
    url.searchParams.set('nosw', '');
    url.searchParams.set('store', 'memory');
    url.searchParams.set('workers', '0');
    if (korean) url.searchParams.set('lang', 'ko');
    if (compatibility) url.searchParams.set('webgl', '');
    cancel.hidden = true;
    wrap.hidden = false;
    document.body.classList.add('studio-editor-active');
    if (windowMode) document.body.classList.add('studio-detached', 'studio-detached-active');
    // Put the canvas in view before initializing the renderer.
    wrap.scrollIntoView({block:'start',behavior:'instant'});
    frame.src = url;
    window.addEventListener('beforeunload', preventWorkLoss);
    status.textContent = (compatibility ? 'WebGL2 호환 모드로 ' : '') + '편집기를 불러오는 중입니다. 처음에는 시간이 걸릴 수 있습니다.';
  } catch (error) {
    if (session === active) {
      closeSession();
      status.textContent = error?.message === 'Studio asset budget exceeded'
        ? '편집기 준비 자원이 안전 한도를 초과해 실행을 중단했습니다. 다른 편집기나 기기를 이용해 주세요.'
        : '편집기 자원을 안전하게 불러오지 못했습니다. 다시 시도해 주세요.';
    }
  }
}
for (const button of buttons) button.addEventListener('click', openEditor);
// A new trusted wrapper, not an unsandboxed editor. No opener or shared work state.
for (const link of document.querySelectorAll('[data-studio-window]')) link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const target = new URL(link.href, location.href);
  if (target.origin !== location.origin || !target.pathname.endsWith('/window/')) return;
  // Open a blank same-origin window first so blocked popups can fall back to the native link.
  const popup = window.open('about:blank', '_blank', 'popup,width=1200,height=850,resizable=yes,scrollbars=yes');
  if (!popup) {
    status.textContent = '팝업이 차단되면 새 탭으로 열기 링크를 사용해 주세요.';
    return;
  }
  event.preventDefault();
  popup.opener = null;
  popup.location.replace(target.href);
});
if (windowMode && new URLSearchParams(location.search).get('open') === '1') {
  const korean = new URLSearchParams(location.search).get('lang') === 'ko';
  const compatibility = new URLSearchParams(location.search).get('renderer') === 'webgl';
  (compatibility ? buttons.find(button => button.dataset.studioRenderer === 'webgl') ?? open :
    korean ? buttons.find(button => button.dataset.studioLanguage === 'ko') ?? open : open).click();
}
cancel.addEventListener('click', () => {
  closeSession();
  status.textContent = '편집기 준비를 취소했습니다. 다시 열 수 있습니다.';
});
window.addEventListener('pagehide', () => closeSession());

frame.addEventListener('load', () => {
  if (!session || !frame.hasAttribute('src')) return;
  status.textContent = (wrap.dataset.studioRendererMode === 'webgl2' ? 'WebGL2 호환 모드 · ' : '') + '편집기 초기화가 끝나면 작업을 시작할 수 있습니다. 저장한 뒤 닫아 주세요.';
});

document.querySelector('[data-studio-fullscreen]').addEventListener('click', async () => {
  try { await wrap.requestFullscreen(); }
  catch { status.textContent = '이 브라우저에서 전체 화면 전환을 사용할 수 없습니다.'; }
});

document.querySelector('[data-studio-close]').addEventListener('click', () => {
  if (!confirm('저장하지 않은 작업이 사라집니다. 편집기를 닫을까요?')) return;
  closeSession();
  status.textContent = initial;
  open.focus({preventScroll:true});
  open.scrollIntoView({block:'center',behavior:'instant'});
});
