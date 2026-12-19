const open = document.querySelector('[data-studio-open]');
const wrap = document.querySelector('[data-studio-wrap]');
const frame = document.querySelector('[data-studio-frame]');
const status = document.querySelector('[data-studio-status]');
const initial = status.textContent;

open.addEventListener('click', () => {
  const url = new URL(open.dataset.editor, location.href);
  url.searchParams.set('nosw', '');
  url.searchParams.set('store', 'memory');
  url.searchParams.set('workers', '0');
  frame.src = url;
  wrap.hidden = false;
  open.disabled = true;
  status.textContent = '편집기를 불러오는 중입니다. 처음에는 시간이 걸릴 수 있습니다.';
});

frame.addEventListener('load', () => {
  if (!open.disabled) return;
  status.textContent = '편집기에서 프로그램 초기화가 끝나면 작업을 시작할 수 있습니다. 저장한 뒤 닫아 주세요.';
});

document.querySelector('[data-studio-fullscreen]').addEventListener('click', async () => {
  try { await wrap.requestFullscreen(); }
  catch { status.textContent = '이 브라우저에서 전체 화면 전환을 사용할 수 없습니다.'; }
});

document.querySelector('[data-studio-close]').addEventListener('click', () => {
  if (!confirm('저장하지 않은 작업이 사라집니다. 편집기를 닫을까요?')) return;
  frame.removeAttribute('src');
  wrap.hidden = true;
  open.disabled = false;
  status.textContent = initial;
});
