import { analyticsCSP, eligibleAnalyticsPage } from './analytics-policy.mjs';
import { calculate, defaults, limits } from './calculator.mjs';
import { breakdown, salaryName, won } from './display.mjs';
import { rates, sources } from './rates.mjs';
import { verifiedOn } from './labor-rates.mjs';
import { brand, shortcutKeywords } from './tool-specs.mjs';
import { categoryIcon, navigationGroups, salaryCalculatorPath, siteTree } from './navigation.mjs';
import { utilitySections } from './utility-config.mjs';
import { playPath, playTools } from './play-config.mjs';
import { studioPath } from './studio-config.mjs';
import { calculationGuides } from './calculation-guides.mjs';

const { year } = rates;
const taxFree = won(defaults.monthlyTaxFree);
export const salaries = [
  ...Array.from({ length: 81 }, (_, i) => 2_000 + i * 100),
  ...Array.from({ length: 20 }, (_, i) => 10_500 + i * 500),
];

export const salaryPath = (salary) => `salary/${salary}/`;
const label = (salary) => `연봉 ${salaryName(salary)}`;
const pageLink = (salary, root = './') => `<a href="${root}${salaryPath(salary)}">${salaryName(salary)}</a>`;
const estimate = (salary, inputs) => calculate({ annualSalary: salary * 10_000, ...inputs });
const modeled = new Map(salaries.map((salary) => [salary, estimate(salary)]));
const assumptions = `퇴직금과 별도 상여금은 제외했습니다. 월 비과세 식대는 ${taxFree}, 공제 대상은 본인만으로 가정했습니다.`;
const brandAssets = 'assets/brand/';
const shareImageAlt = '에브리허브 — 계산기, 생활 도구, IT 소식';
const disclaimer = '매달 급여를 받는 국내 직장가입자를 기준으로 한 추정치입니다. 회사가 신고한 기준소득월액·보수월액, 공제·감면, 상여금 및 연말정산에 따라 실제 금액은 달라질 수 있습니다.';

export function escape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function cell(amounts, key, period) {
  return `<td data-period="${period}" data-amount="${key}">${won(amounts[period][key])}</td>`;
}

function deductionTable(amounts, interactive = false) {
  const row = ([key, name]) =>
    `<tr><th scope="row">${name}</th>${cell(amounts, key, 'monthly')}${cell(amounts, key, 'annual')}</tr>`;
  return `<table${interactive ? ' id="calculation-table"' : ''}>
    <caption>월평균 및 연간 금액 (단위: 원)</caption>
    <thead><tr><th scope="col">항목</th><th scope="col">월평균</th><th scope="col">연간</th></tr></thead>
    <tbody>${breakdown.slice(0, -1).map(row).join('')}</tbody>
    <tfoot>${row(breakdown.at(-1))}</tfoot>
  </table>`;
}

function highlight({ monthly, annual }, interactive = false) {
  return `<div class="net">
    <div>월평균 실수령액${interactive ? `<output id="calc-status" form="salary-form" for="annualSalary monthlyTaxFree dependents children">${won(monthly.net)}</output>` : `<strong>${won(monthly.net)}</strong>`}</div>
    <div>연간 실수령액<strong${interactive ? ' id="annual-net"' : ''}>${won(annual.net)}</strong></div>
  </div>`;
}

export function faqHTML(faq) {
  return `<section class="panel" aria-labelledby="faq"><h2 id="faq">자주 묻는 질문</h2>
  ${faq.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}
  </section>`;
}

export function sourcesHTML(references) {
  return `<ul class="foot-list">${references.map(({ name, url, effective }) =>
    `<li><a href="${escape(url)}">${escape(name)}</a>${effective ? ` <small>(적용 <time datetime="${effective}">${effective}</time>)</small>` : ''}</li>`).join('')}</ul>`;
}

export function calculationGuideHTML(id, anchor = 'calculation-guide') {
  const guide = calculationGuides[id]?.();
  if (!guide) return '';
  return `<section class="panel" aria-labelledby="${anchor}"><h2 id="${anchor}">계산 방법과 예시</h2>
    <p class="note">${escape(guide.basis)}</p>
    <h3>입력 조건</h3><p>${escape(guide.input)}</p>
    <ol>${guide.steps.map(([label, value]) => `<li>${escape(label)}: <strong>${escape(value)}</strong></li>`).join('')}</ol>
    <h3>입력 전 확인할 점</h3><p>${escape(guide.check)}</p>
  </section>`;
}

function footer(payroll, root, home, analytics = false) {
  const percent = ({ numerator, denominator }) => (100 * numerator / denominator).toLocaleString('ko-KR');
  const contributionLimits = rates.pension.periods.map(({ from, min, max }, i) => {
    const until = (rates.pension.periods[i + 1]?.from ?? 13) - 1;
    return `${from}~${until}월 ${won(min)}~${won(max)}`;
  }).join(', ');
  const creditChange = rates.incomeTax.childCredits.at(-1).from;
  return `<footer class="site-foot"><div class="wrap">
    <p class="footer-nav"><a href="${root}sitemap/">전체 사이트맵</a></p>
    <p>공식 자료 확인일 <time datetime="${verifiedOn}">${verifiedOn}</time> · 개인별 결과는 참고용입니다.</p>
    ${payroll ? `<p>${disclaimer}</p>
    <details id="sources"><summary>${year}년 연봉 실수령액 공식 계산 기준</summary>
      <p>근로자 부담 요율은 국민연금 ${percent(rates.pension)}%, 건강보험 ${percent(rates.health)}%, 장기요양보험은 건강보험료의 ${percent(rates.care)}%, 고용보험 ${percent(rates.employment)}%입니다. 국민연금 기준소득월액은 ${contributionLimits}입니다. 월 원천징수 소득세는 간이세액표 100% 기준입니다.${creditChange > 1 ? ` ${creditChange}월부터 변경된 자녀 공제를 적용합니다.` : ''} 지방소득세는 소득세의 ${percent(rates.localTax)}%입니다.</p>
      <p>월평균은 연간 예상 금액을 12로 나눠 원 단위로 반올림한 값입니다. 적용 시기별 제도 변경과 반올림 때문에 실제 월별 금액과 일치하지 않을 수 있습니다.</p>
      ${sourcesHTML(sources.map(([name, url, effective]) => ({ name, url, effective })))}
    </details>` : ''}
    ${analytics ? `<div class="footer-analytics"><span data-analytics-status role="status">방문 통계 수집: 수집 안 함</span> <button type="button" data-analytics-consent aria-expanded="false" aria-controls="analytics-banner" disabled>변경</button></div><aside id="analytics-banner" class="analytics-banner" data-analytics-banner aria-label="선택적 방문 통계 수집" hidden><p>더 나은 서비스를 위해 방문 통계 수집을 허용해 주세요. <small>(도구 선택 통계 포함, 입력값과 파일은 수집하지 않습니다. Google Analytics 쿠키 사용)</small></p><div class="analytics-actions"><button type="button" data-analytics-deny>거부</button><button type="button" data-analytics-allow>허용</button></div></aside>` : ''}
    ${home ? `<p class="footer-privacy"><a href="${root}privacy/">개인정보처리방침</a></p>` : ''}
  </div></footer>`;
}

export const adsenseVerificationMeta = ({ adsenseAccount }) => adsenseAccount
  ? `<meta name="google-adsense-account" content="${escape(adsenseAccount)}">` : '';

export function layout({ config, title, description, path, root, main, faq, calculator = false, application, script, payroll = false, localOnly = false, networkless = false, robots = '', adFree = false }) {
  const privatePage = localOnly || path.startsWith('tools/');
  const analytics = eligibleAnalyticsPage({ path, baseURL: config.baseURL, privatePage, calculator, application, adFree, networkless });
  const canonical = new URL(path, config.baseURL).href;
  const shareImage = escape(new URL(brandAssets + 'og.png', config.baseURL).href);
  const graph = [];
  if (calculator || application) graph.push({
    '@type': 'WebApplication', name: application ?? '연봉 실수령액 계산기', url: canonical,
    description, applicationCategory: localOnly ? 'UtilitiesApplication' : 'FinanceApplication', operatingSystem: 'Any', inLanguage: 'ko-KR',
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' },
  });
  if (faq?.length) graph.push({
    '@type': 'FAQPage',
    mainEntity: faq.map(([question, answer]) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  });
  if (path === '') graph.push({ '@type': 'WebSite', name: brand, alternateName: ['에브리허브', 'EveryHub'], url: canonical, inLanguage: 'ko-KR' });
  if (!graph.length) graph.push({ '@type': 'CollectionPage', name: title, description, url: canonical, inLanguage: 'ko-KR' });
  const verification = [
    ['google-site-verification', config.googleVerification], ['naver-site-verification', config.naverVerification],
  ].filter(([, value]) => value).map(([name, value]) => `<meta name="${name}" content="${escape(value)}">`).join('\n');
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  ${privatePage ? `<meta http-equiv="Content-Security-Policy" content="default-src 'self';${path === 'tools/image-resize/' ? " script-src 'self' 'wasm-unsafe-eval';" : ''}${path === 'tools/background-removal/' ? " frame-src 'self' blob:;" : ''} connect-src ${networkless || ['tools/background-removal/', 'tools/photo-location/', 'tools/csv-json-converter/', 'tools/deposit-interest/', 'tools/loan-interest/', 'tools/car-tax/', 'tools/electricity-bill/'].includes(path) ? "'none'" : "'self'"}; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'none'">` : `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; ${analytics ? analyticsCSP : "connect-src 'none'; img-src 'self' blob: data:;"} object-src 'none'; base-uri 'none'; form-action 'none'">`}
  <meta name="referrer" content="no-referrer">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${robots ? `<meta name="robots" content="${escape(robots)}">` : ''}
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${escape(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="${brand}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:image" content="${shareImage}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${shareImageAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${shareImage}">
  <meta name="twitter:image:alt" content="${shareImageAlt}">
  <meta name="theme-color" content="#07674f">
  <link rel="icon" href="${root}${brandAssets}icon-32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="${root}${brandAssets}mark.svg" sizes="any" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}${brandAssets}icon-180.png" sizes="180x180">
  <link rel="manifest" href="${root}${brandAssets}site.webmanifest">
  ${verification}
  ${adFree ? '' : adsenseVerificationMeta(config)}
  <link rel="stylesheet" href="${root}assets/style.css">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
  <script type="module" src="${root}assets/navigation-browser.mjs"></script>
  ${analytics ? `<script type="module" src="${root}assets/analytics-browser.mjs"></script>` : ''}
  ${script || calculator ? `<script type="module" src="${root}assets/${script ?? 'browser.mjs'}"></script>` : ''}
  ${robots !== 'noindex,nofollow' ? `<script type="module" src="${root}assets/convenience-browser.mjs"></script>` : ''}
</head>
<body data-page-path="${path}"${adFree ? ' data-ad-free="true"' : ''}${(application || calculator) && path.startsWith('tools/') ? ' data-recent-tool' : ''}>
  <a class="skip-link" href="#main-content">본문 바로가기</a>
  <header class="site-head"><div class="wrap"><a class="brand" href="${root}" aria-label="${brand}">
    <img src="${root}${brandAssets}mark.svg" width="28" height="28" alt=""><span>에브리허브 <span class="brand-latin">(EveryHub)</span></span></a>
    <button type="button" class="nav-toggle" aria-controls="site-navigation" aria-expanded="false">전체 메뉴</button>
    <a class="studio-head-link" href="${root}studio/"${path === 'studio/' ? ' aria-current="page"' : path.startsWith('studio/') ? ' aria-current="location"' : ''} aria-label="크리에이티브 스튜디오"><span class="studio-head-full">크리에이티브 </span>스튜디오</a>
    <a class="home-link" href="${root}">홈</a></div></header>
  <div class="page-grid wrap">
    <noscript><a class="mobile-nojs-nav" href="${root}sitemap/">전체 메뉴(사이트맵)</a></noscript>
    <nav class="sidebar" id="site-navigation" aria-label="사이트 탐색"><p class="sidebar-title">분야별 찾아보기</p>${siteTree(root, path)}</nav>
    <main id="main-content" tabindex="-1">${main}</main>
  </div>
  ${footer(payroll, root, path === '', analytics)}
</body>
</html>`;
}

function salaryForm() {
  const amounts = calculate(defaults);
  return `<section class="panel" aria-labelledby="calculator"><h2 id="calculator">내 연봉 계산하기</h2>
        <form id="salary-form">
          <div class="form-grid">
            <label>세전 연봉 (만 원)<input id="annualSalary" type="number" inputmode="numeric" required min="1000" max="${limits.annualSalary / 10_000}" value="${defaults.annualSalary / 10_000}"></label>
            <label>월 비과세액 (만 원)<input id="monthlyTaxFree" type="number" inputmode="numeric" required min="0" max="${Math.floor(limits.annualSalary / 120_000)}" value="${defaults.monthlyTaxFree / 10_000}"><small>연봉에 포함된 비과세 식대 등</small></label>
            <label>부양가족 수 (명, 본인 제외)<input id="dependents" type="number" inputmode="numeric" required min="0" max="${limits.dependents}" value="0"></label>
            <label>만 8~20세 공제 대상 자녀 수 (명)<input id="children" type="number" inputmode="numeric" required min="0" max="${limits.dependents}" value="0"><small>부양가족 수에 포함한 자녀만 입력</small></label>
          </div>
          <p><button type="submit">실수령액 계산</button></p><p id="calc-error" class="error" role="alert"></p>
          <noscript><p>기본 예시만 표시됩니다. 입력에 따른 계산은 자바스크립트가 필요합니다.</p></noscript>
        </form>
        ${highlight(amounts, true)}
        ${deductionTable(amounts, true)}
      </section>`;
}

function dashboard() {
  const section = (title, hub, links, hubName = `${title} 전체 보기`) => `
    <section class="panel dashboard-card" data-dashboard-card><div class="dashboard-card-head"><h2><a href="./${hub}">${categoryIcon(hub)}${title}</a></h2>
      <a class="dashboard-more" href="./${hub}" aria-label="${hubName}">전체 →</a></div>
      <ul class="dashboard-links">${links.map(({ path, name }) =>
        `<li><a href="./${path}">${name}</a></li>`).join('')}</ul></section>`;
  return navigationGroups.map(({ name, path, items }) => section(name, path, items)).join('');
}

export function homeShortcuts() {
  const groupItems = ({ name: category, items }) => items.map((item) => ({ ...item, category }));
  // Keep existing utility shortcuts ahead of newly added studio editors on equally ranked queries.
  const ordered = [...navigationGroups.filter(({ path }) => path !== 'tools/' && path !== studioPath).flatMap(groupItems),
    ...utilitySections.map(({ group: category, ...item }) => ({ ...item, category })),
    ...navigationGroups.filter(({ path }) => path === 'tools/').flatMap(groupItems),
    ...navigationGroups.filter(({ path }) => path === studioPath).flatMap(groupItems),
    ...navigationGroups.map(({ name, path }) => ({ name, path, category: name }))];
  return ordered.filter(({ path }, index) => ordered.findIndex((item) => item.path === path) === index)
    .map(({ path, name: title, category }) => ({
      path, title, category, keywords: playTools.find((item) => item.path === path)?.keywords ??
        (path === playPath ? ['놀이', '게임', '재미'] : shortcutKeywords[path.split('/')[1]] ?? []),
    }));
}

export function homePage(config) {
  const results = homeShortcuts().map(({ path, title, category, keywords }) =>
    `<li data-search-keywords="${escape(JSON.stringify(keywords))}"><a href="./${path}"><span class="shortcut-badge">${escape(category)}</span><span data-search-title>${escape(title)}</span><span class="shortcut-keyword" hidden></span></a></li>`).join('');
  return layout({
    config, title: `${brand} | 계산기·생활 도구·IT 소식`,
    description: '급여·근로·주거 계산기, 사진·문서 도구, 생활 정보와 국내외 IT·AI 소식을 한곳에서 찾아보세요.',
    path: '', root: './',
    main: `<div class="home-hero"><div class="home-hero-copy"><h1>${brand}</h1>
      <p class="intro">월급, 주거 비용, 휴가와 생활비를 계산하고 사진·문서를 편집할 수 있습니다. 계산에 사용한 공식 기준과 적용 범위를 확인하고, 필요한 기능을&nbsp;바로 사용하세요.</p></div>
      <img class="home-hero-art" src="./${brandAssets}hero.svg" width="600" height="270" alt=""></div>
      <section aria-labelledby="shortcuts"><div class="dashboard-title"><h2 id="shortcuts">한눈에 바로가기</h2>
        <label class="dashboard-search" hidden>바로가기 검색<input id="shortcut-search" type="search" data-dashboard-search aria-controls="shortcut-results" aria-describedby="shortcut-search-help" placeholder="예: 나이, 집, PDF, ㅇㅂ" autocomplete="off" maxlength="80">
          <small id="shortcut-search-help">관련 단어·초성 검색 · / 키로 검색 열기</small></label></div>
        <p class="dashboard-empty" data-dashboard-count role="status"></p>
        <div class="dashboard-empty" data-dashboard-empty hidden>이런 검색어는 어떠세요?
          <button type="button" data-shortcut-query="나이">나이</button>
          <button type="button" data-shortcut-query="집">집</button>
          <button type="button" data-shortcut-query="월급">월급</button>
          <button type="button" data-shortcut-query="PDF">PDF</button></div>
        <ul id="shortcut-results" class="dashboard-links dashboard-results" data-dashboard-results hidden>${results}</ul>${dashboard()}</section>
      <section class="panel recent-tools" data-recent-tools hidden><h2>최근 본 도구</h2><ul class="tag-list"></ul></section>
      <section class="panel"><h2>상황에 맞는 도구 고르기</h2>
        <ul>
          <li>월급을 확인하려면 <a href="./tools/salary-calculator/">연봉 실수령액</a>으로 세전 금액과 공제액을 비교하고, 계약 시간은 <a href="./tools/minimum-wage/">최저임금</a>에서 확인하세요.</li>
          <li>이사를 준비한다면 <a href="./housing/">주거 계산기</a>에서 보증금과 월세, 대출 부담을 비교한 뒤 계약 조건에 해당하는 공식 제도를 확인하세요.</li>
          <li>신청 서류를 제출한다면 <a href="./tools/image-pdf/">사진·PDF 도구</a>로 크기와 페이지를 편집하고 저장한 파일을 열어 제출 조건에 맞는지 확인하세요.</li>
        </ul>
        <p>계산 결과는 화면에서 입력한 조건에 따른 예상값입니다. 공식 자료와 적용 날짜가 있는 도구는 본문에 출처를 표시합니다. 사진, PDF와 계산기에 입력한 내용은 브라우저에서 처리됩니다.</p>
      </section>`,
  });
}

export function privacyPage(config) {
  return layout({
    config, title: '개인정보처리방침 | 에브리허브',
    description: '에브리허브의 브라우저 내 입력값 처리와 광고 쿠키 사용에 관한 안내입니다.',
    path: 'privacy/', root: '../', localOnly: true,
    main: `<article class="panel"><h1>개인정보처리방침</h1>
      <section><h2>입력값 처리</h2>
        <p>계산기와 놀이에 입력한 내용, 사진과 PDF 파일은 브라우저에서 처리되며 서버로 전송하지 않습니다. 크리에이티브 스튜디오의 편집기는 브라우저의 저장소와 분리된 영역에서 실행됩니다. 편집 내용은 사용자가 직접 내려받아 보관할 수 있습니다. 소원 트리, 최근 사용한 도구의 주소와 일부 비민감 설정은 이 브라우저에만 저장되며, 사이트의 브라우저 데이터를 지우면 삭제됩니다. 저장한 파일은 기기에서 직접 관리할 수 있습니다.</p>
        <p>에브리허브는 GitHub Pages에 게시됩니다. GitHub는 보안을 위해 접속 IP 주소를 기록할 수 있습니다. 자세한 내용은 <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">GitHub Pages의 데이터 수집 안내</a> 및 <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub 개인정보처리방침</a>에서 확인하세요.</p>
      </section>
      <section><h2>광고와 쿠키</h2>
        <p><strong>선택적 방문 통계:</strong> 홈·분류·뉴스 등 일부 일반 페이지에서 방문 통계 수집을 허용한 경우 Google Analytics 4를 사용합니다. 방문 페이지, 방문·기기 환경, 유입 경로와 도구 선택 이벤트가 통계에 사용되며 Google의 분석용 쿠키가 저장될 수 있습니다. 광고 개인화 및 Google 신호 데이터는 사용하지 않도록 태그를 구성합니다. 파일·편집기·계산 도구 페이지에는 분석 태그를 삽입하지 않으며, 계산 입력값과 파일명·내용은 맞춤 이벤트로 전송하지 않습니다. 페이지 하단에서 언제든 수집을 끌 수 있습니다. 수집을 끄면 이후 방문부터 태그를 불러오지 않습니다. 이미 수집된 기록이 삭제되는 것은 아닙니다.</p>

        <p>현재 광고는 게재하지 않습니다. 광고를 게재하는 경우 Google과 광고 파트너는 브라우저에서 쿠키를 읽거나 설정하고 웹 비콘, IP 주소 등의 정보를 이용할 수 있으며, 이 사이트나 다른 사이트의 이전 방문 기록을 바탕으로 광고를 표시할 수 있습니다.</p>
        <p>맞춤 광고는 <a href="https://adssettings.google.com/">Google 광고 설정</a>에서 끌 수 있습니다. <a href="https://policies.google.com/technologies/partner-sites?hl=ko">Google의 데이터 사용 안내</a></p>
      </section>
      <section><h2>시행일</h2>
        <p><time datetime="2026-12-06">2026년 12월 6일</time>부터 적용하며, 게시된 안내의 마지막 개정일은 <time datetime="2026-12-22">2026년 12월 22일</time>입니다. 내용이 바뀌면 이 페이지에 알립니다.</p>
      </section>
    </article>`,
  });
}

export function salaryCalculatorPage(config) {
  const root = '../../';
  const faq = [
    [`${year}년 연봉 실수령액은 어떻게 계산하나요?`, '세전 연봉에서 국민연금, 건강보험·장기요양보험, 고용보험, 근로소득세와 지방소득세를 뺍니다. 월평균은 연간 예상 실수령액을 12개월로 나눈 값입니다.'],
    ['식대를 연봉에 더해야 하나요?', `입력한 연봉에 이미 포함된 비과세 식대만 월 비과세액에 적으세요. 기본값은 월 ${taxFree}이며, 비과세 식대가 없다면 0을 입력하세요.`],
    ['부양가족과 자녀 수는 어떻게 입력하나요?', '본인은 자동으로 포함됩니다. 부양가족 수에는 기본공제 대상인 배우자와 가족만 입력하세요. 그중 만 8~20세 공제 대상 자녀의 수를 별도로 입력하세요.'],
  ];
  return layout({
    config, title: `${year}년 연봉 실수령액 계산기 | ${brand}`,
    description: `${year}년 세전 연봉에서 보험료·소득세를 뺀 월평균 실수령액과 연간 실수령액을 계산하세요.`,
    path: salaryCalculatorPath, root, calculator: true, payroll: true, faq,
    main: `<p class="eyebrow">${year}년 기준 · 공식 자료 확인 <time datetime="${verifiedOn}">${verifiedOn}</time></p><h1>연봉 실수령액 계산기</h1>
      <p class="intro">세전 연봉과 비과세액을 입력하면 보험료와 세금을 뺀 월평균 실수령액을 확인할 수 있습니다.</p>
      ${salaryForm()}
      <p class="note">실수령액은 ${year}년 기준입니다. 발표된 2027년 요율은 <a href="${root}tools/insurance-rates/">직장인 보험료 비교</a>에서 확인하세요. 보험료 상·하한 등이 확정되면 실수령액 계산에도 반영합니다.</p>
      ${calculationGuideHTML('salary-calculator', 'salary-index')}
      <section class="panel"><h2>공식 자료</h2>${sourcesHTML(sources.map(([name, url, effective]) => ({ name, url, effective })))}</section>
      ${faqHTML(faq)}`,
  });
}

export function salaryPage(config, salary, index) {
  const root = '../../';
  const name = label(salary);
  const amounts = modeled.get(salary);
  const { monthly, annual } = amounts;
  const noMeal = estimate(salary, { monthlyTaxFree: 0 });
  const family = estimate(salary, { dependents: 2, children: 1 });
  const takeHomeRate = (100 * annual.net / annual.gross).toFixed(1);
  const neighbors = salaries.slice(Math.max(0, index - 1), index + 2);
  const other = salaries[index + 1] ?? salaries[index - 1];
  const difference = Math.abs(modeled.get(other).monthly.net - monthly.net);
  const faq = [
    [`${name}이면 한 달에 얼마를 받나요?`, `${year}년 기준 월평균 ${won(monthly.net)}, 연간 ${won(annual.net)}으로 예상됩니다. ${assumptions}`],
    [`${name}에 비과세 식대가 없다면 월급이 얼마나 달라지나요?`, `같은 세전 연봉에서 비과세액을 0원으로 두면 월평균 ${won(noMeal.monthly.net)}으로, 기본 조건보다 ${won(monthly.net - noMeal.monthly.net)} 적습니다.`],
    [`${salaryName(other)}이면 월 실수령액은 얼마나 달라지나요?`, `같은 비과세·부양가족 조건에서 ${label(other)}의 월평균 실수령액은 ${won(modeled.get(other).monthly.net)}입니다. 월 차이는 ${won(difference)}입니다.`],
  ];
  const title = `${year} ${name} 실수령액 | 월 ${won(monthly.net)} 예상`;
  return layout({
    config, title,
    description: `${year}년 ${name}의 예상 실수령액은 월평균 ${won(monthly.net)}, 연간 ${won(annual.net)}입니다. 보험료·세금 공제 내역과 인접 연봉의 월 실수령액을 비교하세요.`,
    path: salaryPath(salary), root, faq, payroll: true, robots: 'noindex,follow',
    main: `<p class="eyebrow">${year}년 연봉별 급여</p><h1>${name} 실수령액</h1>
      <p class="intro">세전 월평균 ${won(monthly.gross)}에서 월평균 ${won(monthly.deductions)}을 뗍니다. 세전 연봉 대비 실수령액은 약 <span class="amount">${takeHomeRate}%입니다.</span></p>
      ${highlight(amounts)}
      <p class="note">${assumptions}</p>
      <p><a class="button" href="${root}?salary=${salary}#calculator">이 연봉으로 직접 계산</a></p>
      <section class="panel" aria-labelledby="deductions"><h2 id="deductions">${name} 보험료와 세금</h2>${deductionTable(amounts)}</section>
      <section class="panel" aria-labelledby="compare"><h2 id="compare">가까운 연봉과 비교</h2>
        <table class="example-amounts"><caption>동일한 조건의 월평균 실수령액 비교 (단위: 원)</caption>
          <thead><tr><th scope="col">세전 연봉</th><th scope="col">월평균</th><th scope="col">현재 대비</th></tr></thead>
          <tbody>${neighbors.map((neighbor) => {
            const net = modeled.get(neighbor).monthly.net;
            const delta = net - monthly.net;
            return `<tr><th scope="row" class="amount">${neighbor === salary ? `<strong>${salaryName(neighbor)}</strong>` : pageLink(neighbor, root)}</th><td class="amount">${won(net)}</td><td class="amount">${delta ? `${delta > 0 ? '+' : '−'}${won(Math.abs(delta))}` : '—'}</td></tr>`;
          }).join('')}</tbody>
        </table><p><a href="${root}${salaryCalculatorPath}#salary-index">계산 방법과 예시 보기</a></p>
      </section>
      <section class="panel" aria-labelledby="scenario"><h2 id="scenario">부양가족이 있다면?</h2>
        <p>공제 대상 배우자와 만 8~20세 자녀 1명을 추가하면 월평균 실수령액은 ${won(family.monthly.net)}입니다. 본인만 공제받는 경우와 월평균 ${won(family.monthly.net - monthly.net)} 차이가 납니다.</p>
      </section>
      ${faqHTML(faq)}`,
  });
}
