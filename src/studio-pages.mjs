import { escape, layout, faqHTML } from './pages.mjs';
import { studioApps, studioPath, studioWebglEditors } from './studio-config.mjs';
import { studioGuides } from './studio-guides.mjs';

const studioDescription = '사진, PDF, 벡터, 영상, RAW, 출판과 모션 그래픽을 브라우저에서 작업하는 무료 편집 도구 모음입니다.';
const koreanEditors = new Set(['photocraft', 'pdfcraft', 'vectorcraft', 'filmcraft']);
const privacy = '작업 파일은 격리된 편집기에서 처리됩니다. 직접 클립보드 접근은 차단하며, 초기화 시 검증된 프로그램 자원을 불러옵니다. 편집기는 별도의 브라우저 격리 영역에서 실행되므로 자동 저장이나 작업 복구를 기대하지 말고 창을 닫거나 새로고침하기 전에 파일을 직접 내려받으세요. 열려 있는 편집기의 창 종료 경고는 브라우저가 허용하는 경우에만 표시되며, 강제 종료나 메모리 부족에 따른 작업 손실을 방지할 수는 없습니다.';
const shortPrivacy = '격리된 편집기에서 파일을 처리합니다. 자동 저장·복구에 의존하지 말고 닫기 전에 작업물을 내려받으세요.';
const faq = [
  ['설치가 필요한가요?', '편집기를 열면 해당 프로그램을 처음 불러옵니다. 최신 데스크톱 브라우저와 충분한 메모리를 권장합니다.'],
  ['사진이나 문서를 업로드하나요?', privacy],
  ['누끼 기능도 사용할 수 있나요?', '기존 이미지 배경 제거 도구에서 투명 PNG를 내려받은 뒤 사진·PSD 편집기에 열어 합성할 수 있습니다.'],
];

function practicalGuide(app, root) {
  const guide = studioGuides[app.id];
  return `<section class="panel studio-example" aria-labelledby="studio-example"><h2 id="studio-example">실제 활용 예시: ${escape(guide.title)}</h2>
    <p><strong>준비할 파일:</strong> ${escape(guide.input)}</p><ol>${guide.steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol>
    <p><strong>결과 확인:</strong> ${escape(guide.verify)}</p><p class="note">${escape(guide.limit)}</p>
    <p>함께 사용하기: <a href="${root}${guide.related}">${escape(guide.relatedLabel)}</a></p></section>`;
}

function card(app) {
  return `<a class="studio-card" href="./${app.id}/"><span class="studio-icon" aria-hidden="true">${app.icon}</span><span><strong>${app.name}</strong><small>${app.original}</small><span>${app.description}</span></span><span aria-hidden="true">→</span></a>`;
}

function windowActions(app) {
  const icon = popup => popup
    ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M8 5.5h.01M11 5.5h.01"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 4h7v7M20 4l-9 9M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/></svg>';
  const link = (label, query, popup, group) => `<a class="studio-window-link" href="./window/?open=1${query}" target="_blank" rel="noopener noreferrer"${popup ? ' data-studio-window' : ''} aria-label="${group} · ${label}">${icon(popup)}<span>${label}</span></a>`;
  const row = (name, id, links) => `<div class="studio-window-row" data-window-group="${id}"><span class="studio-window-label">${name}</span><div class="studio-window-pair">${links.join('')}</div></div>`;
  const pair = (name, id, query) => row(name,id,[link('별도 창으로 열기',query,true,name),link('새 탭으로 열기',query,false,name)]);
  const rows = [pair('기본 언어','default','')];
  if (koreanEditors.has(app.id)) rows.push(pair('한국어','ko','&amp;lang=ko'));
  if (studioWebglEditors.has(app.id)) {
    rows.push(pair('그래픽 호환 모드','webgl','&amp;renderer=webgl'));
    if (koreanEditors.has(app.id)) rows.push(pair('한국어 · 그래픽 호환','ko-webgl','&amp;renderer=webgl&amp;lang=ko'));
  }
  return `<section class="studio-window-actions" aria-labelledby="studio-window-heading"><h2 id="studio-window-heading">다른 창에서 작업하기</h2><p class="studio-window-intro">별도 창 또는 새 탭에서 독립적으로 편집기를 실행할 수 있습니다.</p><div class="studio-window-groups">${rows.join('')}</div><p class="studio-window-note">새 작업 창은 광고 없이 실행되며, 현재 작업은 이동하지 않습니다. 팝업이 차단되면 새 탭을 이용하세요.</p></section>`;
}

export function studioPages(config, notices = {}) {
  const hub = layout({
    config, title: '크리에이티브 스튜디오 | 에브리허브', description: studioDescription, path: studioPath, root: '../', localOnly: true, networkless: true,
    faq, main: `<section class="panel studio-hero"><h1>크리에이티브 스튜디오</h1><p>${studioDescription}</p><p class="note">개별 편집기를 열 때만 프로그램을 불러옵니다. ${shortPrivacy}</p></section>
      <section class="panel"><h2>작업할 도구 선택</h2><div class="studio-grid">${studioApps.map(card).join('')}</div><p><a href="../tools/background-removal/">AI 이미지 배경 제거(누끼)</a></p></section>
      ${faqHTML(faq)}`,
  });
  return [{ path: studioPath, html: hub }, ...studioApps.flatMap(app => [false, true].map(detached => {
    const root = detached ? '../../../' : '../../';
    const path = app.path + (detached ? 'window/' : '');
    const release = `https://github.com/storytold/${app.id}/releases/tag/v${app.version}`;
    const legal = notices[app.id];
    const appFAQ = [['어떤 환경에서 실행되나요?', '초기 알파 버전의 웹 편집기입니다. 최신 데스크톱 브라우저를 권장하며 모바일, 대용량 파일과 일부 고급 기능은 제한될 수 있습니다.'], ['작업을 다시 열 수 있나요?', privacy]];
    return { path, ...(detached ? { noindex: true } : {}), html: layout({
      config, title: `${app.name} | 크리에이티브 스튜디오`, description: app.description, path, root, localOnly: true, networkless: false, application: app.name, faq: appFAQ, script: 'studio-browser.mjs', ...(detached ? { robots: 'noindex,nofollow', adFree: true } : {}),
      main: `<section class="panel studio-hero studio-workspace"><div class="studio-launch"><p><a href="${root}studio/">← 크리에이티브 스튜디오</a></p><h1>${app.name}</h1><p>${app.description}</p>
        <p class="studio-version">오픈소스 ${app.original} v${app.version}</p>
        <div class="studio-launch-buttons" role="group" aria-label="현재 페이지에서 편집기 열기"><button type="button" data-studio-open data-editor="${root}studio-runtime/${app.id}/${app.version}/editor.html">편집기 열기</button>${koreanEditors.has(app.id) ? `<button type="button" class="studio-secondary" data-studio-open data-studio-language="ko">한국어로 열기</button>` : ''}${studioWebglEditors.has(app.id) ? `<button type="button" class="studio-compatible" data-studio-open data-studio-renderer="webgl">그래픽 호환 모드 (WebGL2)</button>` : ''}</div>
        <p class="note studio-first-run">처음 실행 시 초기화 시간이 필요합니다. 작업 중 결과를 주기적으로 저장하세요.</p>
        <details class="studio-launch-details"><summary>언어·실행 환경 및 작업 파일 보호 안내</summary>
          <p class="note">대용량 작업 전에는 다른 편집기 창을 닫아 주세요.</p>
          ${koreanEditors.has(app.id) ? `<p class="note">원본의 한국어 UI를 사용하며 글꼴과 번역 범위에 따라 영어가 표시될 수 있습니다.</p>` : `<p class="note">현재 원본은 영어 UI로 제공됩니다. 아래 한국어 사용 방법을 참고하세요.</p>`}
          ${studioWebglEditors.has(app.id) ? `<p class="note">일반 열기는 하드웨어 WebGPU를 확인하고, 지원이 없거나 소프트웨어 어댑터이면 WebGL2 호환 모드를 사용합니다. 그래픽 연결에 문제가 생기면 저장한 뒤 WebGL2 호환 모드로 다시 열어 주세요.</p>` : ''}
          <p class="note">${privacy}</p></details>
        ${detached ? `<p class="note">광고 없는 독립 작업 창입니다. <a href="../">일반 편집기 페이지로 돌아가기</a></p>` : windowActions(app)}</div><button type="button" data-studio-cancel hidden>불러오기 취소</button><p class="note studio-status" data-studio-status role="status" aria-atomic="true">${shortPrivacy}</p>${app.id === 'photocraft' ? `<p class="note studio-prefs-note">환경 설정은 현재 창의 메모리에만 보관됩니다. 창을 닫으면 초기화됩니다.</p>` : ''}
        <div class="studio-editor-wrap" data-studio-wrap data-studio-prepared-bytes="0" hidden><div class="studio-toolbar"><span class="studio-toolbar-title">${app.name} 작업 공간</span><button type="button" data-studio-assistant-toggle aria-expanded="false" aria-controls="studio-assistant-panel" hidden>작업 도우미</button><button type="button" data-studio-fullscreen>전체 화면</button><button type="button" data-studio-close>편집기 닫기</button></div><div class="studio-assistant-anchor"><section class="studio-assistant-panel" id="studio-assistant-panel" data-studio-assistant-panel data-assistant-pending="0" hidden aria-label="로컬 작업 도우미"><h2>로컬 작업 도우미</h2><p class="note">모델·외부 AI 없이 정해진 명령만 분석합니다. 입력은 저장하지 않습니다. ${['photocraft','pdfcraft','designcraft'].includes(app.id)?'이 편집기는 직접 조작 안내만 지원합니다.':'선택 상태 확인은 버튼을 눌렀을 때만 수행합니다.'}</p><label>작업 요청<textarea data-assistant-input maxlength="240" rows="2" placeholder="아래 추천 명령을 선택하거나 입력하세요."></textarea></label><div class="studio-assistant-actions"><button type="button" data-assistant-analyze>분석</button><button type="button" data-assistant-apply disabled>작업 적용</button><button type="button" data-assistant-refresh>선택 상태 확인</button></div><p class="note">추천 명령</p><div class="studio-assistant-examples" data-assistant-examples></div><ol data-assistant-preview></ol><p class="note" role="status" aria-atomic="true" data-assistant-status></p></section></div><iframe title="${app.name} 편집기" sandbox="allow-scripts allow-downloads" allow="fullscreen; clipboard-read 'none'; clipboard-write 'none'; camera 'none'; microphone 'none'; geolocation 'none'" allowfullscreen data-studio-frame></iframe></div>
      </section><section class="panel studio-help"><h2>사용 방법</h2><ol>${app.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol><p class="note">일부 기능은 브라우저 제한과 배포 버전에 따라 사용할 수 없습니다.</p>${app.id === 'filmcraft' ? `<p class="note">FilmCraft는 단일 스레드 웹 환경용으로 수정한 자체 빌드를 사용합니다. 영상 인코딩은 브라우저 내부에서 처리하며 외부 변환 서버를 사용하지 않습니다.</p>` : ''}
      </section>${detached ? '' : practicalGuide(app, root)}${faqHTML(appFAQ)}<details class="studio-legal"><summary>오픈소스 라이선스 및 저작권 고지</summary><p>${app.original} v${app.version} · <a href="${release}" rel="noreferrer">원본 릴리스</a>${app.id === 'filmcraft' ? ` · <a href="${root}studio-runtime/${app.id}/${app.version}/local-build.json">자체 빌드 출처 및 해시</a>` : ''}</p>${legal ? `<h3>MIT 라이선스</h3><pre>${escape(legal.license)}</pre><h3>저작권 및 제3자 고지</h3><pre>${escape(legal.notice)}</pre>` : `<p>빌드 시 원본 LICENSE-MIT 및 NOTICE 전문을 포함합니다.</p>`}</details>`,
    }) };
  }))];
}
