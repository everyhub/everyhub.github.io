import { newsFeeds, newsRefreshMinutes, newsSections } from './news-config.mjs';
import { escape, layout } from './pages.mjs';
import { brand } from './tool-specs.mjs';

const stamp = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' });
const dayStamp = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' });
const newsIntro = '공식 기술 블로그, AI 연구·제품 발표, 보안 권고와 개발자 커뮤니티의 인기 글을 모았습니다. 출처와 발표일을 확인하고 원문에서 자세한 내용을 읽을 수 있습니다.';
const refreshNote = `원본 피드는 ${newsRefreshMinutes}분마다 확인하는 것을 목표로 합니다. 예약 실행이 지연되거나 누락될 수 있으며, 수집에 실패하면 마지막으로 확보한 목록을 유지합니다.`;
const guides = {
  'news/korea/': '국내 기술 블로그는 실무 문제를 해결한 배경과 적용 규모를 함께 살펴보세요. 자체 환경에 적용할 때는 트래픽, 운영 비용과 팀 경험을 따로 비교하는 것이 좋습니다. 정책 소식은 시행일, 대상과 후속 공고를 확인하세요.',
  'news/world/': '제품 변경 소식에서는 일반 공개, 베타, 미리보기 상태와 사용 중인 버전의 적용 여부를 확인하세요. 엔지니어링 사례는 해결하려는 문제, 도입 비용, 성능 측정 조건과 기존 방식의 차이를 중심으로 읽어 보세요.',
  'news/ai/': '모델 발표를 볼 때는 평가 데이터와 비교 조건, 지원 언어, 입출력 한도와 라이선스를 함께 확인하세요. 실제 서비스를 쓰기 전에는 입력 데이터의 저장·학습 정책, 가격과 배포 환경을 확인하세요. 공개 가중치와 상업적 이용 허용 여부도 별도로 확인해야 합니다.',
  'news/security/': '보안 권고에서 영향받는 제품과 버전, 취약점 식별자(CVE), 패치와 완화 조치를 확인하세요. 자신의 제품 버전과 원문 권고를 대조하는 것이 중요합니다. 목록 갱신이 지연될 수 있으므로 실시간 경보는 해당 기관의 공식 채널을 이용하세요.',
  'news/trending/': '커뮤니티 인기 순위는 당시 토론의 관심도를 보여 줍니다. 기술적 주장은 연결된 원문과 공식 자료를 비교해 확인하세요. 토론에서는 반대 의견, 재현 조건과 정정 댓글도 함께 살펴보세요.',
};

// Independent reading exercises, not summaries of unreviewed news articles.
const editorialCases = {
  'news/korea/': ['기술 도입 사례를 우리 환경에 적용할 수 있는지 판단하기', '가령 기술 블로그에서 응답 시간이 개선됐다는 사례를 읽었다면 평균인지 상위 백분위인지, 부하 조건과 변경 전후 환경이 같은지 기록합니다. 자체 서비스의 동일 지표를 먼저 측정한 뒤 작은 검증 환경에서 재현하세요. 사례의 수치를 그대로 개선 목표로 사용하지 않습니다.'],
  'news/world/': ['제품 업데이트의 적용 범위 확인하기', '가상의 제품 발표에 미리보기 기능과 일반 공개 기능이 함께 있다면 현재 사용하는 버전, 운영체제, 배포 지역, 적용 조건을 각각 대조합니다. 실제 변경 작업에는 공식 릴리스 노트와 이전 버전으로 복원할 방법을 함께 준비하세요.'],
  'news/ai/': ['업무용 AI 모델을 비교하는 작은 검증 계획', '같은 가상의 문서와 질문을 두 모델에 입력하여 사실 정확성, 요구 형식 준수, 처리 시간, 비용을 각각 기록합니다. 정답이 있는 질문과 정답을 모르는 질문을 분리하고 개인정보나 고객 문서는 시험 데이터에 넣지 않습니다. 발표된 평가 점수만으로 업무 성능을 확정하지 않습니다.'],
  'news/security/': ['보안 권고를 자산 목록과 대조하기', '가상의 권고에 제품 A의 특정 버전이 영향을 받는다고 가정합니다. 설치 버전, 노출 여부, 적용 가능한 패치와 임시 완화책을 기록하고 원문에서 해당 조건을 확인합니다. 영향이 없다면 근거를 남기고, 영향이 있다면 변경 승인과 복구 절차를 마련한 뒤 조치하세요.'],
  'news/trending/': ['인기 기술 글의 주장을 검증하기', '벤치마크 결과를 인용한 글은 시험 버전, 하드웨어, 데이터 규모와 비교 대상이 같은지 먼저 살펴봅니다. 인기 순위와 기술적 신뢰도는 구분하고, 동일 조건으로 재현하지 못했다면 결론을 유보합니다.'],
};
function editorialCase(path) {
  const [title, body] = editorialCases[path];
  return `<section class="panel news-guide" data-editorial-news="${path}"><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`;
}

const dateText = item => (item.format === 'msit' ? dayStamp : stamp).format(new Date(item.date));

function cards(root, active) {
  return `<nav class="news-nav" aria-label="뉴스 분야"><a href="${root}news/"${active === 'news/' ? ' aria-current="page"' : ''}>전체</a>${newsSections.map(({ path, name }) =>
    `<a href="${root}${path}"${active === path ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;
}

function sectionItems(section, news) {
  const sources = newsFeeds.filter(({ section: path }) => path === section.path);
  const items = sources.flatMap(({ id, name, featured, format }) => (news[id] ?? []).map(item => ({ ...item, id, name, featured, format })));
  if (section.path !== 'news/trending/') items.sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)) || second.date.localeCompare(first.date));
  const unique = new Map();
  for (const item of items) {
    const original = unique.get(item.url);
    if (original) {
      if (original.id !== item.id && !original.related.some(source => source.id === item.id)) original.related.push({ id: item.id, name: item.name });
    } else unique.set(item.url, { ...item, related: [] });
  }
  return [...unique.values()];
}

function statusPanel(sources, metadata, count) {
  const status = metadata.status ?? {};
  const records = sources.map(source => status[source.id]);
  const ok = records.filter(result => result?.state === 'ok').length;
  const cached = records.filter(result => result?.state === 'cached').length;
  const unavailable = records.filter(result => result?.state === 'unavailable').length;
  const checked = metadata.checkedAt ? `<time datetime="${escape(metadata.checkedAt)}">${escape(stamp.format(new Date(metadata.checkedAt)))}</time> (한국시간)` : '아직 확인 기록 없음';
  return `<section class="panel news-status" aria-label="뉴스 수집 현황">
    <div><span class="eyebrow">마지막 반영된 수집 확인</span><strong data-news-checked>${checked}</strong></div>
    <div><span class="eyebrow">출처 · 뉴스</span><strong>${sources.length}개 · ${count}건</strong></div>
    <div><span class="eyebrow">수집 성공</span><strong>${metadata.checkedAt ? `${ok}개` : '확인 대기'}</strong></div>
    <div><span class="eyebrow">이전 목록 / 미수집</span><strong>${cached} / ${unavailable}개</strong></div>
    <p class="note">${refreshNote}</p></section>`;
}

function sourceList(sources, news, metadata) {
  const states = { ok: '정상 수집', cached: '이전 목록 유지', unavailable: '수집 불가' };
  return `<ul class="news-sources">${sources.map(({ id, name, url }) => {
    const status = metadata.status?.[id];
    const last = status?.lastSuccessAt ? ` · 마지막 성공 ${escape(stamp.format(new Date(status.lastSuccessAt)))} (KST)` : '';
    return `<li><a href="${escape(url)}">${escape(name)} 공식 피드</a><small>${states[status?.state] ?? '확인 대기'} · ${news[id]?.length ?? 0}건${last}</small></li>`;
  }).join('')}</ul>`;
}

function controls(available, trending, count) {
  const filters = available.length > 1 ? `<div class="news-filters" role="group" aria-label="출처 필터">
    <button type="button" data-news-filter="" aria-pressed="true">전체 출처</button>${available.map(({ id, name }) =>
      `<button type="button" data-news-filter="${escape(id)}" aria-pressed="false">${escape(name)}</button>`).join('')}</div>` : '';
  return `<section class="panel news-controls" data-news-controls inert aria-label="뉴스 검색 및 정렬">
    <div class="news-control-grid"><label>뉴스 검색<input type="search" data-news-search placeholder="제목 또는 출처 검색" maxlength="100" autocomplete="off"></label>
    <label>기간<select data-news-period><option value="0">전체 기간</option><option value="1">최근 24시간</option><option value="7">최근 7일</option><option value="30">최근 30일</option></select></label>
    <label>정렬<select data-news-sort><option value="default">${trending ? '인기 순서' : '기본 순서'}</option><option value="newest">최신순</option><option value="oldest">오래된순</option></select></label></div>
    ${filters}<div class="news-result-bar"><span role="status" data-news-count>${count} / ${count}건</span><button type="button" data-news-reset>필터 초기화</button></div><noscript><p class="note">검색 및 정렬은 자바스크립트를 켜면 사용할 수 있습니다. 뉴스 목록은 아래에서 읽을 수 있습니다.</p></noscript></section>`;
}

function topicPage(config, section, news, metadata) {
  const root = '../../';
  const sources = newsFeeds.filter(({ section: path }) => path === section.path);
  const items = sectionItems(section, news);
  const available = sources.filter(({ id }) => items.some(item => item.id === id || item.related.some(source => source.id === id)));
  const list = items.map(item => `<article class="news-entry" data-news-source="${escape(item.id)}" data-news-related="${escape(item.related.map(source => source.id).join(' '))}" data-news-date="${escape(item.date)}">
    <p class="eyebrow">${escape(item.name)} · <time datetime="${escape(item.date)}">${escape(dateText(item))}</time> (한국시간)</p>
    <h2><a href="${escape(item.url)}">${escape(item.title)}</a></h2>
    <p class="news-entry-footer">${item.related.length ? `관련 출처 ${escape(item.related.map(source => source.name).join(', '))} · ` : ''}<a href="${escape(item.url)}" aria-label="${escape(item.title)} 원문 읽기">원문 읽기 ↗</a></p></article>`).join('');
  return layout({
    config, root, path: section.path, title: `${section.name} 소식 | ${brand}`, description: section.description, robots: 'noindex,follow',
    script: items.length ? 'news-browser.mjs' : undefined,
    main: `<p class="eyebrow"><a href="${root}news/">IT·AI 소식</a></p><h1>${section.name} 소식</h1>
    <p class="intro">${section.description}</p>${cards(root, section.path)}
    ${statusPanel(sources, metadata, items.length)}
    ${items.length ? controls(available, section.path === 'news/trending/', items.length) : ''}
    <section class="news-list" data-news-list aria-label="뉴스 목록">${list || '<p class="panel">아직 수집한 글이 없습니다. 아래 출처에서 최신 소식을 직접 확인할 수 있습니다.</p>'}</section>
    <p class="panel" data-news-empty hidden>선택한 조건에 해당하는 뉴스가 없습니다.</p>
    <section class="panel news-guide"><h2>에브리허브 뉴스 읽기 가이드</h2><p>${guides[section.path]}</p></section>
    ${editorialCase(section.path)}
    <section class="panel"><h2>출처 및 수집 상태</h2>${sourceList(sources, news, metadata)}
    ${section.path === 'news/korea/' ? '<p>과학기술정보통신부 보도자료는 <a href="https://www.msit.go.kr/contents/cont.do?sCode=user&amp;mPid=147&amp;mId=161">공공누리 제1유형</a>이 원문에 표시된 글의 제목과 링크만 제공합니다.</p><p><a href="https://techblog.woowahan.com/">우아한형제들 기술블로그 원문</a> · 공식 피드가 수집 서버의 요청을 받지 않아 블로그에서 최신 글을 직접 확인할 수 있습니다.</p>' : ''}</section>`,
  });
}

export function newsPages(config, news = {}, metadata = {}) {
  const root = '../';
  const sections = newsSections.map(section => ({ ...section, items: sectionItems(section, news) }));
  return [
    { path: 'news/', noindex: true, html: layout({
      config, root, path: 'news/', title: `국내외 IT·AI 소식과 핫이슈 | ${brand}`, description: newsIntro, robots: 'noindex,follow',
      main: `<h1>IT·AI 뉴스</h1><p class="intro">${newsIntro}</p>${cards(root, 'news/')}
      ${statusPanel(newsFeeds, metadata, sections.reduce((total, section) => total + section.items.length, 0))}
      <div class="news-dashboard">${sections.map(({ path, name, description, items }) => `<section class="panel news-topic">
        <div class="news-topic-heading"><h2><a href="${root}${path}">${name}</a></h2><a class="dashboard-more" href="${root}${path}">전체 ${items.length}건</a></div>
        <p>${description}</p>
        ${items.length ? `<ul>${(path === 'news/trending/' ? items : [...items].sort((first, second) => second.date.localeCompare(first.date))).slice(0, 4).map(item => `<li><a href="${escape(item.url)}">${escape(item.title)}</a><small>${escape(item.name)} · ${escape(dateText(item))}</small></li>`).join('')}</ul>` : '<p class="note">아직 수집한 글이 없습니다.</p>'}</section>`).join('')}</div>
      <section class="panel news-guide"><h2>에브리허브 뉴스 이용 가이드</h2><p>신제품·연구·정책의 원문을 찾을 때는 해당 분야를 선택해 출처와 기간으로 검색해 보세요. 제품 발표의 기능과 적용 버전, 연구 결과의 실험 조건, 정책 자료의 시행일을 각각 확인하고 관심 있는 소식을 함께 비교할 수 있습니다.</p><p>공식 발표에 포함된 내용과 커뮤니티 의견을 구분하고 보안·AI 관련 판단에는 원문과 최신 문서를 함께 참고하세요.</p></section>
      <section class="panel"><h2>수집 및 편집 기준</h2><p>발행처 공식 RSS·Atom 또는 공식 API의 제목, 링크, 발표 시각을 사용합니다. 동일한 링크는 묶고 기사 본문·사진이나 자동 생성 기사 요약은 게시하지 않습니다. 뉴스 페이지에는 광고를 게재하지 않습니다.</p><p>${refreshNote} 검색어와 필터는 사용 중인 브라우저에서만 처리합니다.</p></section>`,
    }) },
    ...newsSections.map(section => ({ path: section.path, noindex: true, html: topicPage(config, section, news, metadata) })),
  ];
}
