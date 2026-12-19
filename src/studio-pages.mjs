import { escape, layout, faqHTML } from './pages.mjs';
import { studioApps, studioPath } from './studio-config.mjs';

const studioDescription = '사진, PDF, 벡터, 영상, RAW, 출판과 모션 그래픽을 브라우저에서 작업하는 무료 편집 도구 모음입니다.';
const privacy = '작업 파일은 편집기 안에서 처리됩니다. 편집기는 별도의 브라우저 격리 영역에서 실행되므로 자동 저장이나 작업 복구를 기대하지 말고 창을 닫기 전에 파일을 직접 내려받으세요.';
const faq = [
  ['설치가 필요한가요?', '편집기를 열면 해당 프로그램을 처음 불러옵니다. 최신 데스크톱 브라우저와 충분한 메모리를 권장합니다.'],
  ['사진이나 문서를 업로드하나요?', privacy],
  ['누끼 기능도 사용할 수 있나요?', '기존 이미지 배경 제거 도구에서 투명 PNG를 내려받은 뒤 사진·PSD 편집기에 열어 합성할 수 있습니다.'],
];

function card(app) {
  return `<a class="studio-card" href="./${app.id}/"><span class="studio-icon" aria-hidden="true">${app.icon}</span><span><strong>${app.name}</strong><small>${app.original}</small><span>${app.description}</span></span><span aria-hidden="true">→</span></a>`;
}

export function studioPages(config) {
  const hub = layout({
    config, title: '크리에이티브 스튜디오 | 에브리허브', description: studioDescription, path: studioPath, root: '../', localOnly: true, networkless: true,
    faq, main: `<section class="panel studio-hero"><h1>크리에이티브 스튜디오</h1><p>${studioDescription}</p><p class="note">개별 편집기를 열 때만 프로그램을 불러옵니다. ${privacy}</p></section>
      <section class="panel"><h2>작업할 도구 선택</h2><div class="studio-grid">${studioApps.map(card).join('')}</div><p><a href="../tools/background-removal/">AI 이미지 배경 제거(누끼)</a></p></section>
      ${faqHTML(faq)}`,
  });
  return [{ path: studioPath, html: hub }, ...studioApps.map(app => {
    const root = '../../';
    const release = `https://github.com/storytold/${app.id}/releases/tag/v${app.version}`;
    const appFAQ = [['어떤 환경에서 실행되나요?', '초기 알파 버전의 웹 편집기입니다. 최신 데스크톱 브라우저를 권장하며 모바일, 대용량 파일과 일부 고급 기능은 제한될 수 있습니다.'], ['작업을 다시 열 수 있나요?', privacy]];
    return { path: app.path, html: layout({
      config, title: `${app.name} | 크리에이티브 스튜디오`, description: app.description, path: app.path, root, localOnly: true, networkless: true, application: app.name, faq: appFAQ, script: 'studio-browser.mjs',
      main: `<section class="panel studio-hero"><p><a href="../">← 크리에이티브 스튜디오</a></p><h1>${app.name}</h1><p>${app.description}</p>
        <p class="note">오픈소스 ${app.original} v${app.version} · 처음 실행 시 다운로드와 초기화에 시간이 걸릴 수 있습니다.</p>
        <button type="button" data-studio-open data-editor="${root}studio-runtime/${app.id}/${app.version}/editor.html">편집기 열기</button>
        <p class="note" data-studio-status role="status">${privacy}</p>
        <div class="studio-editor-wrap" data-studio-wrap hidden><div class="studio-toolbar"><button type="button" data-studio-fullscreen>전체 화면</button><button type="button" data-studio-close>편집기 닫기</button></div><iframe title="${app.name} 편집기" sandbox="allow-scripts allow-downloads" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen data-studio-frame></iframe></div>
      </section><section class="panel"><h2>사용 방법</h2><ol>${app.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol><p class="note">일부 기능은 브라우저 제한과 배포 버전에 따라 사용할 수 없습니다.</p>
      <p>원본 <a href="${release}">${app.original} 릴리스</a> · <a href="${root}studio-runtime/${app.id}/${app.version}/LICENSE-MIT">MIT 라이선스</a> · <a href="${root}studio-runtime/${app.id}/${app.version}/NOTICE">저작권 및 제3자 고지</a></p></section>${faqHTML(appFAQ)}`,
    }) };
  })];
}
