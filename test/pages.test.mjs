import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { homePage, homeShortcuts, privacyPage, salaries, salaryCalculatorPage, salaryPage } from '../src/pages.mjs';
import { extraPages } from '../src/labor-pages.mjs';
import { informationPages } from '../src/information-pages.mjs';
import { playPages } from '../src/play-pages.mjs';
import { ladderPath, playItems, playTools } from '../src/play-config.mjs';
import { site } from '../site.config.mjs';
import { holidayCalendar } from '../src/information.mjs';
import { brand, toolPath, tools } from '../src/tool-specs.mjs';
import { informationSections, wishTreeSection } from '../src/information.mjs';
import { newsSections } from '../src/news-config.mjs';
import { utilityGroups, utilitySections } from '../src/utility-config.mjs';
import { utilityPages } from '../src/utility-pages.mjs';
import { examplePages, medianPages, navigationGroups } from '../src/navigation.mjs';
import { adminPath, adminTimelinePage, adminProposalsPath, adminProposalsPage } from '../src/admin-pages.mjs';
import { officialValueEvidence } from '../src/official-value-evidence.mjs';
import { adminTimeline, auditEvidenceLabel, auditRequest, hasCompletionEvidence, renderRequirementsAudit, sortAdminTimeline } from '../src/admin-log.mjs';
import { adminProposals, decFifthAfternoonReview, decFifthEveningReview, decFifthMorningReview, decFourthAfternoonReview, decFourthEveningReview, decFourthMorningReview, decSixthAfternoonReview, decSixthEveningReview, decSixthMorningReview, decThirdEveningReview, sortAdminProposals } from '../src/admin-proposals.mjs';

const config = { baseURL: 'https://example.com/salary-calc/' };

test('연봉 구간은 유지하고 대표 계산은 상세 링크 대신 본문에서 설명한다', () => {
  assert.equal(salaries[0], 2_000);
  assert.equal(salaries.at(-1), 20_000);
  assert.equal(salaries.length, 101);
  for (let i = 1; i < salaries.length; i++) {
    assert.equal(salaries[i] - salaries[i - 1], salaries[i] <= 10_000 ? 100 : 500);
  }
  const salaryPage = salaryCalculatorPage(config);
  assert.match(salaryPage, /id="salary-index">계산 방법과 예시/);
  for (const salary of salaries) assert.ok(!salaryPage.includes(`href="../../salary/${salary}/"`));
  assert.match(salaryPage, /"@type":"WebApplication"/);
  assert.doesNotMatch(salaryPage, /pagead2\.googlesyndication/);
});

test('연봉 상세의 공제 내역, 인접 연봉 링크, canonical과 FAQ', () => {
  const page = salaryPage(config, 4_000, salaries.indexOf(4_000));
  assert.match(page, /<h1>연봉 4,000만 원 실수령액<\/h1>/);
  assert.match(page, /name="robots" content="noindex,follow"/);
  assert.match(page, /href="https:\/\/example\.com\/salary-calc\/salary\/4000\/"[^\n]*\n/);
  assert.match(page, /href="\.\.\/\.\.\/salary\/3900\/"/);
  assert.match(page, /href="\.\.\/\.\.\/salary\/4100\/"/);
  assert.match(page, /href="\.\.\/\.\.\/\?salary=4000#calculator"/);
  assert.match(page, /data-amount="localTax"/);
  assert.match(page, /<section[^>]+aria-labelledby="compare">[\s\S]+?<table class="example-amounts">[\s\S]+?<td class="amount">[\d,]+원<\/td>/);
  assert.match(page, /"@type":"FAQPage"/);
});

test('설정한 검색 소유권 태그는 유지하되 기존 광고 설정값으로 광고 스크립트를 실행하지 않는다', () => {
  const configured = {
    ...config, googleVerification: 'google-code', naverVerification: 'naver-code',
    adsenseClient: 'ca-pub-12345', adsenseSlot: '6789',
  };
  const page = salaryPage(configured, 4000, 20);
  assert.match(page, /name="google-site-verification" content="google-code"/);
  assert.match(page, /name="naver-site-verification" content="naver-code"/);
  assert.doesNotMatch(homePage(configured), /adsbygoogle|data-ad-slot/);
  assert.doesNotMatch(page, /adsbygoogle|data-ad-slot/);
  for (const { html } of [...extraPages(configured), ...utilityPages(configured), ...playPages(configured), ...informationPages(configured)]) {
    assert.doesNotMatch(html, /adsbygoogle|data-ad-slot/);
  }
  for (const tool of [salaryCalculatorPage(configured),
    ...extraPages(configured).filter(({ path }) => path.startsWith('tools/')).map(({ html }) => html)]) {
    assert.match(tool, /connect-src 'self'/);
    assert.doesNotMatch(tool, /adsbygoogle|data-ad-slot/);
  }
});

test('광고를 실행하지 않고 사이트 확인 태그를 게시하며 방침 링크는 홈 맨 아래에만 둔다', async () => {
  const account = 'ca-pub-8870302275342469';
  const configured = { ...config, adsenseAccount: site.adsenseAccount };
  assert.equal(site.adsenseAccount, account);
  const seller = await readFile(new URL('../src/ads.txt', import.meta.url), 'utf8');
  assert.equal(seller.trimEnd(), `google.com, ${account.slice(3)}, DIRECT, f08c47fec0942fa0`);
  const home = homePage(configured);
  const policy = privacyPage(configured);
  const otherPages = [policy, salaryCalculatorPage(configured), adminTimelinePage(configured),
    adminProposalsPage(configured), ...extraPages(configured).map(({ html }) => html),
    ...playPages(configured).map(({ html }) => html)];
  for (const html of [home, ...otherPages]) {
    assert.ok(html.includes(`<meta name="google-adsense-account" content="${account}">`));
    assert.doesNotMatch(html, /adsbygoogle|data-ad-slot/);
    assert.match(html, /class="footer-nav"><a href="[^"]*sitemap\/">전체 사이트맵<\/a><\/p>/);
    assert.doesNotMatch(html, /href="[^"]*\/(?:about|contact)\/|개인정보 및 광고/);
  }
  assert.match(home, /<p class="footer-privacy"><a href="\.\/privacy\/">개인정보처리방침<\/a><\/p>\s*<\/div><\/footer>/);
  assert.equal([...home.matchAll(/href="[^"]*\/privacy\/"/g)].length, 1);
  assert.ok(!homeShortcuts().some(({ path }) => path === 'privacy/'));
  for (const html of otherPages) assert.doesNotMatch(html, /<a\b[^>]*href="[^"]*\/privacy\/"/);
  const editor = await readFile(new URL('../src/background-removal/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(editor, /사이트 소개|개인정보 처리방침|오류 제보|>문의</);
});

test('개인정보처리방침은 승인된 세 항목만 표시하며 확인 폼이나 광고를 실행하지 않는다', () => {
  const html = privacyPage({ ...config, adsenseClient: site.adsenseAccount });
  const main = html.match(/<main(?:\\s[^>]*)?>([\s\S]+?)<\/main>/)[1];
  assert.match(main, /<h1>개인정보처리방침<\/h1>/);
  assert.deepEqual([...main.matchAll(/<h2>([^<]+)<\/h2>/g)].map(([, heading]) => heading),
    ['입력값 처리', '광고와 쿠키', '시행일']);
  assert.match(main, /브라우저에서 처리되며 서버로 전송하지 않습니다/);
  assert.match(main, /현재 광고는 게재하지 않습니다\. 광고를 게재하는 경우/);
  assert.match(main, /최근 사용한 도구의 주소/);
  assert.match(main, /GitHub는 보안을 위해 접속 IP 주소를 기록할 수 있습니다/);
  assert.match(main, /href="https:\/\/adssettings\.google\.com\/"/);
  assert.match(main, /href="https:\/\/policies\.google\.com\/technologies\/partner-sites\?hl=ko"/);
  assert.match(main, /<time datetime="\d{4}-\d{2}-\d{2}">/);
  assert.doesNotMatch(main, /<(?:form|button|input)\b/);
  assert.doesNotMatch(html, /adsbygoogle|data-ad-slot/);
});

test('개인 이름 없는 브랜드와 분류 탐색 패널', () => {
  const home = homePage(config);
  assert.ok(home.includes(`<meta property="og:site_name" content="${brand}">`));
  assert.equal(navigationGroups.length, 10);
  for (const { path } of navigationGroups) assert.ok(home.includes(`href="./${path}"`));
  const group = extraPages(config).find(({ path }) => path === 'leave/');
  assert.match(group.html, /href="\.\.\/leave\/" aria-current="page"/);
  assert.match(group.html, /href="\.\.\/tools\/annual-leave\/"/);
  assert.match(group.html, /aria-controls="site-navigation" aria-expanded="false"/);
  assert.match(group.html, /<a class="home-link" href="\.\.\/">홈<\/a>/);
  assert.match(group.html, /class="footer-nav"><a href="\.\.\/sitemap\/">전체 사이트맵<\/a>/);
  assert.match(group.html, /href="\.\.\/sitemap\/"/);
  const sidebar = (html) => html.match(/<nav class="sidebar"[\s\S]+?<\/nav>/)[0];
  assert.doesNotMatch(sidebar(home), /<details open>/);
  assert.deepEqual([...sidebar(group.html).matchAll(/<details open><summary>[\s\S]*?<span>([^<]+)<\/span><\/span><\/summary>/g)].map(([, name]) => name), ['육아·휴가']);
  assert.match(sidebar(group.html), /class="nav-icon"/);
  assert.match(sidebar(group.html), /nav-ancestor/);
  const salary = sidebar(salaryPage(config, 4_000, salaries.indexOf(4_000)));
  assert.match(salary, /<details open><summary>[\s\S]*?<span>급여·세금<\/span>/);
  assert.doesNotMatch(salary, /href="[^"]*salary\/\d+\//);
});

test('브랜드 이미지와 공유 메타는 하위 경로 및 중첩 페이지에서도 작동한다', async () => {
  const configWithSubpath = { ...config, baseURL: 'https://example.com/everyhub/' };
  const detail = salaryCalculatorPage(configWithSubpath);
  const og = 'https://example.com/everyhub/assets/brand/og.png';
  assert.ok(detail.includes(`property="og:image" content="${og}"`));
  assert.ok(detail.includes(`name="twitter:image" content="${og}"`));
  assert.match(detail, /rel="manifest" href="\.\.\/\.\.\/assets\/brand\/site\.webmanifest"/);
  assert.match(detail, /alt=""><span>에브리허브/);
  const home = homePage(configWithSubpath);
  assert.match(home, /class="home-hero-art" src="\.\/assets\/brand\/hero\.svg"[^>]*alt=""/);
  assert.equal([...home.matchAll(/<h2><a href="[^"]+"><svg class="nav-icon"/g)].length, navigationGroups.length);

  const manifestURL = new URL('assets/brand/site.webmanifest', configWithSubpath.baseURL);
  const manifest = JSON.parse(await readFile(new URL('../src/brand/site.webmanifest', import.meta.url), 'utf8'));
  for (const key of ['start_url', 'scope']) assert.equal(new URL(manifest[key], manifestURL).href, configWithSubpath.baseURL);
  assert.deepEqual(manifest.icons.map(({ sizes }) => sizes), ['192x192', '512x512']);
  for (const [filename, width, height] of [32, 180, 192, 512].map((size) => [`icon-${size}.png`, size, size]).concat([['og.png', 1200, 630]])) {
    const png = await readFile(new URL(`../src/brand/${filename}`, import.meta.url));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
  }
});

test('새 브랜드와 한눈에 바로가기, 별도 연봉 계산기 및 기존 홈 앵커', () => {
  const home = homePage(config);
  assert.match(home, /<h1>에브리허브 \(EveryHub\)<\/h1>/);
  assert.match(home, /"@type":"WebSite","name":"에브리허브 \(EveryHub\)"/);
  assert.match(home, /id="shortcuts">한눈에 바로가기/);
  assert.match(home, /class="dashboard-more"[^>]*>전체 →/);
  assert.match(home, /data-dashboard-search/);
  assert.match(home, /data-recent-tools/);
  assert.doesNotMatch(home, /연봉 실수령액 계산기와 공식 계산 기준 보기/);
  assert.doesNotMatch(home, /id="salary-form"/);
  assert.doesNotMatch(home, /id="calculator"/);
  assert.match(home, /data-page-path=""/);
  const buttons = [...home.matchAll(/class="dashboard-links">([\s\S]*?)<\/ul>/g)].map(([, list]) => list).join('')
    + [...home.matchAll(/class="dashboard-more" href="([^"]+)"/g)].map(([, href]) => `href="${href}"`).join('');
  const paths = [...navigationGroups.map(({ path }) => path), ...Object.keys(tools).map(toolPath),
    ...[...informationSections, ...newsSections, ...utilityGroups].map(({ path }) => path),
    'news/', 'info/', 'tools/', 'tools/salary-calculator/'];
  for (const path of paths) assert.ok(buttons.includes(`href="./${path}"`), path);
  const salary = salaryCalculatorPage(config);
  assert.match(salary, /<h1>연봉 실수령액 계산기<\/h1>/);
  assert.match(salary, /"@type":"FAQPage"/);
  assert.doesNotMatch(salary, /href="\.\.\/\.\.\/salary\/4000\/"/);
  assert.ok(salary.includes(`href="${config.baseURL}tools/salary-calculator/"`));
});

test('브라우저 편의 기능 자산과 홈 카드 검색·전체보기', async () => {
  const convenience = await readFile(new URL('../src/convenience-browser.mjs', import.meta.url), 'utf8');
  const home = homePage(config);
  assert.match(home, /assets\/convenience-browser\.mjs/);
  assert.match(convenience, /결과 복사/);
  assert.match(convenience, /입력 초기화/);
  assert.match(convenience, /everyhub:recent-tools/);
  assert.match(convenience, /data-dashboard-search/);
  assert.match(convenience, /field\.valueAsNumber/);
  assert.match(home, /data-dashboard-results hidden>[\s\S]*href="\.\/tools\/pdf-merge\/"/);
  assert.match(salaryCalculatorPage(config), /id="annualSalary" type="number"/);
});

test('놀이 허브는 기존 URL을 보존하고 새 도구를 탐색·검색·사이트맵에 연결', () => {
  const pages = playPages({ ...config, adsenseClient: 'example' });
  const hub = pages.find(({ path }) => path === 'play/').html;
  const home = homePage(config);
  const sitemap = extraPages(config).find(({ path }) => path === 'sitemap/').html;
  const header = home.match(/<header class="site-head">[\s\S]*?<\/header>/)?.[0];
  assert.ok(header, 'common header missing');
  assert.doesNotMatch(header, /play-head-link|href="\.\/play\/"/);
  assert.match(home, /<nav class="sidebar"[\s\S]*?href="\.\/play\/">놀이 전체 보기<\/a>/);
  assert.ok(sitemap.includes('href="../play/"'));
  assert.ok(homeShortcuts().some(item => item.path === 'play/'));
  for (const { path } of playItems) {
    assert.ok(hub.includes(`href="../${path}"`));
    assert.ok(sitemap.includes(`href="../${path}"`));
    const shortcut = homeShortcuts().filter((item) => item.path === path);
    assert.equal(shortcut.length, 1);
    assert.equal(shortcut[0].category, '놀이');
    assert.ok(shortcut[0].keywords.length);
  }
  for (const { path } of playTools) {
    const html = pages.find((item) => item.path === path).html;
    assert.ok(html.includes(`rel="canonical" href="${config.baseURL}${path}"`));
    assert.match(html, /"@type":"WebApplication"/);
    assert.match(html, /connect-src 'none';.*form-action 'none'/);
    assert.doesNotMatch(html, /adsbygoogle|<script[^>]*src="https?:\/\//);
  }
});

test('크리스마스 소원 트리는 검색·사이트맵에서 열리고 외부 전송을 차단한다', () => {
  const { path, name } = wishTreeSection;
  const { html } = informationPages({ ...config, adsenseClient: 'example' }).find(page => page.path === path);
  assert.ok(html.includes(`<h1>${name}</h1>`));
  assert.ok(html.includes(`rel="canonical" href="${config.baseURL}${path}"`));
  assert.match(html, /"@type":"WebApplication".*크리스마스 소원 트리/);
  assert.match(html, /connect-src 'none';.*form-action 'none'/);
  assert.doesNotMatch(html, /<script[^>]*src="https?:\/\//);
  assert.match(html, /<canvas[^>]+aria-hidden="true"/);
  assert.match(html, /내 브라우저에만 저장돼요.*다른 사람에게 보이지 않아요/);
  assert.match(html, /예시 소원 40개/);
  assert.match(html, /내 소원 목록<\/h3><ul data-wish-list>/);
  const infoHub = informationPages(config).find((page) => page.path === 'info/').html;
  assert.ok(!infoHub.match(/<main(?:\\s[^>]*)?>[\s\S]*?<\/main>/)[0].includes(`href="../${path}"`));
  assert.doesNotMatch(homePage(config), /wish-home-link/);
  const shortcut = homeShortcuts().find(item => item.path === path);
  assert.equal(shortcut.category, '놀이');
  assert.deepEqual(shortcut.keywords, ['트리', '크리스마스', '소원', '성탄절']);
  assert.ok(extraPages(config).find(page => page.path === 'sitemap/').html.includes(`href="../${path}"`));
});

test('사다리는 기존 주소를 유지하고 놀이 탐색에서만 표시한다', () => {
  const { html } = playPages(config).find(({ path }) => path === ladderPath);
  const sidebar = html.match(/<nav class="sidebar"[\s\S]+?<\/nav>/)[0];
  assert.match(sidebar, /<details open><summary>[^]*?<span>놀이<\/span>/);
  assert.ok(sidebar.includes(`href="../../${ladderPath}" aria-current="page"`));
  assert.ok(!utilitySections.some(({ path }) => path === ladderPath));
  assert.equal(homeShortcuts().find(({ path }) => path === ladderPath).category, '놀이');
});

test('전입신고 안내는 신고·확정일자·전입 절차를 구분하고 공식 접수처와 연결한다', () => {
  const pages = extraPages(config);
  const guide = pages.find(({ path }) => path === 'housing/move-in-checklist/').html;
  for (const text of ['30일 이내', '14일 이내', '확정일자가 부여된 것으로 봅니다', 'www.gov.kr', 'www.iros.go.kr', 'rtms.molit.go.kr']) {
    assert.ok(guide.includes(text), text);
  }
  for (const path of ['housing/', 'sitemap/', toolPath('tenancy-renewal-report')]) {
    assert.match(pages.find((page) => page.path === path).html, /href="[^"]*housing\/move-in-checklist\/"/);
  }
});

test('관리 추천은 승인된 두 건의 완료와 거절된 한 건의 종료를 구분한다', () => {
  const statuses = Object.fromEntries(adminProposals.map(({ id, status }) => [id, status]));
  assert.equal(statuses['photo-location-metadata'], '완료');
  assert.equal(statuses['move-in-checklist'], '완료');
  assert.equal(statuses['continued-health-insurance'], '거절');
});

test('11월 25일 추천의 상태와 범위는 해당 이슈에 연결된다', () => {
  const proposals = adminProposalsPage(config);
  for (const [id, number] of [
    ['csv-json-converter', 4], ['civil-service-fertility-leave', 5], ['rare-disease-support-checklist', 6],
  ]) {
    const card = proposals.match(new RegExp(`id="proposal-${id}"[^]*?</article>`))?.[0];
    assert.ok(card, id);
    assert.ok(card.includes(`${number === 4 ? '완료' : '제외'} · <time datetime="2026-11-25T09:16+09:00"`), id);
    assert.ok(card.includes(`href="https://github.com/everyhub/everyhub.github.io/issues/${number}"`), id);
    assert.ok(card.includes(`/${id}/`), id);
  }
  const converter = adminTimeline.find(({ id }) => id === 'csv-json-converter');
  assert.equal(converter.status, '완료');
  assert.equal(converter.items.length, 6);
  assert.ok(converter.items.every(hasCompletionEvidence));
});

test('새 선정 기준에서 추가하지 않은 후보는 해당 근거와 함께 남는다', () => {
  const html = adminProposalsPage(config);
  for (const [id, number, status] of [
    ['smishing-checklist', 7, '거절'], ['http-status-codes', 8, '보류'], ['unicode-normalize', 9, '거절'],
    ['supermoon-viewing', 10, '보류'], ['digital-tourism-card', 11, '보류'], ['uuid-v4', 12, '보류'],
  ]) {
    const proposal = adminProposals.find((entry) => entry.id === id);
    const card = html.match(new RegExp(`id="proposal-${id}"[^]*?</article>`))?.[0];
    assert.ok(card?.includes(`${status} · <time`), id);
    assert.ok(card.includes(`href="https://github.com/everyhub/everyhub.github.io/issues/${number}"`), id);
    assert.ok(proposal.decision && card.includes(proposal.decision), id);
  }
  assert.match(adminProposalsPage(config, adminProposals, decFourthEveningReview), /최근 점검: 증여세 계산기 선정·구현/);
  const latest = adminProposalsPage(config, adminProposals, decThirdEveningReview).match(/id="latest-feature-review"[^]*?<\/section>/)?.[0];
  assert.match(latest, /이전 12월 3일 14:13 KST: 한국 2026-11-02~12-02[^]*?HTTP 429[^]*?너무 좁음[^]*?처음 100개만 표시/);
  assert.match(latest, /19:13 KST<\/time> · 한국 2026-11-03~12-03[^]*?HTTP 429[^]*?너무 좁음[^]*?시작일·종료일을 포함한 기간/);
  assert.match(latest, /href="https:\/\/everyhub\.github\.io\/tools\/workdays\/"/);
  assert.match(latest, /20:12 KST 수동 보완은 뉴스 Chromium 감사와 Pages 배포에 성공했습니다\.[^]*?수동 실행은 예약 성공으로 세지 않습니다\./);
  assert.match(latest, /href="https:\/\/github\.com\/everyhub\/everyhub\.github\.io\/actions\/runs\/47093639547"/);
  assert.match(latest, /09:13 KST: 네이버 데이터랩 2026-11-01~12-02[^]*?전역일 계산기[^]*?접근 불가[^]*?100일째[^]*?앞선 12월 2일 19:13 KST 점검: 한국 2026-11-02~12-01[^]*?30년은 360개월/);
  assert.match(html, /id="proposal-military-discharge-date"[^]*?보류[^]*?병무청·국방부 원문 접근 불가/);
  assert.match(latest, /hashKey=N_933ff0341606d2d072cee3df8ed01e98/);
  assert.match(latest, /19:44 KST 기준 최근 성공 뉴스 예약[^]*?19:45 KST 수동 보완[^]*?기사 112건·피드 실패 0건/);
  assert.match(latest, /actions\/runs\/46864320110/);
  assert.match(latest, /14:13 KST 점검: 한국 2026-11-02~12-01[^]*?전각 숫자·쉼표·하이픈/);
  assert.match(html, /id="proposal-ev-manufacturing-tax-credit"[^]*?너무 좁음: 특정 제조 기업 대상/);
  assert.match(latest, /09:13 KST 점검에서[^]*?평균 32\.4[^]*?2025 한국인 영양소 섭취기준[^]*?HTTP 429/);
  assert.match(latest, /href="https:\/\/everyhub\.github\.io\/tools\/energy-requirement\/"/);
  assert.match(latest, /actions\/runs\/46780165380">기초대사량 계산기 · 필수 5개 브라우저 감사와 Pages 배포 성공/);
  const energyAudit = renderRequirementsAudit(adminTimeline.filter(({ id }) => id === 'daily-feature-review-2026-12-02-morning'));
  assert.match(energyAudit, /46781807872/);
  assert.match(energyAudit, /접근 불가/);
  const bmr = html.match(/id="proposal-bmr-calorie"[^]*?<\/article>/)?.[0];
  assert.match(bmr, /선정·구현 · <time[^]*?N_ea0b6315eebcd79dda52ac697acbfc25[^]*?list_no=1488446[^]*?만 19세 이상/);
  assert.match(bmr, /href="https:\/\/everyhub\.github\.io\/tools\/energy-requirement\/"/);
  assert.match(latest, /23:40 KST 점검에서는[^]*?00:12 KST에/);
  const dsr = html.match(/id="proposal-stress-dsr-calculator"[^]*?<\/article>/)?.[0];
  assert.equal((html.match(/id="proposal-stress-dsr(?:-calculator)?"/g) ?? []).length, 1);
  assert.match(dsr, /선정·구현 · <time[^]*?N_dcfb8d1cf3b568a0544262c646a8a53e[^]*?0\.75%p[^]*?보류했습니다/);
  assert.match(dsr, /href="https:\/\/everyhub\.github\.io\/tools\/stress-dsr\/"/);
  assert.match(latest, /수동 실행은 예약 성공으로 세지 않습니다/);
  const dsrAudit = renderRequirementsAudit(adminTimeline.filter(({ id }) => id === 'daily-feature-review-2026-12-01-retry'));
  assert.match(dsrAudit, /46682165351/);
  assert.match(dsrAudit, /46684127166/);
  assert.match(dsrAudit, /46684786360/);
  assert.match(latest, /후속 00:54 KST 예약 빌드·배포 성공/);
  assert.match(latest, /hashKey=N_ea0b6315eebcd79dda52ac697acbfc25/);
  assert.match(latest, /HTTP 429/);
  assert.match(latest, /href="https:\/\/www\.fsc\.go\.kr\/no010101\/84617"/);
  assert.match(latest, /actions\/runs\/46104737729">뉴스 · 11월 28일 예약 빌드 로그/);
  assert.match(html, /id="proposal-national-rd-data-checklist"[^]*?너무 좁음:/);
  assert.match(latest, /너무 좁음/);
  assert.match(latest, /11월 28일 점검도 추가 없음/);
  assert.match(latest, /5개 브라우저 감사 통과/);
  assert.match(latest, /피드 실패 0건/);
  assert.match(html, /id="proposal-jeonse-fraud-minimum-guarantee"[^]*?너무 좁음: 지원 요건을 충족하는 전세사기 피해 상황에 한정됩니다/);
  assert.match(latest, /기본공급약관 별표 1.*601\.3원\/kWh/);
  assert.match(latest, /Adobe·iLovePDF·PDF24/);
  assert.match(latest, /actions\/runs\/46676367277">고압 슈퍼유저 단가 601\.3원\/kWh · Pages 배포 및 운영 확인/);
  const rateReview = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-01-evening');
  assert.equal(rateReview.status, '부분');
  assert.ok(hasCompletionEvidence(rateReview.items.find(({ requirement }) => requirement === '고압 슈퍼유저 단가 정정 배포·운영 확인')));
  assert.match(latest, /href="https:\/\/everyhub\.github\.io\/tools\/electricity-bill\/">전기요금 계산기/);
  assert.match(latest, /actions\/runs\/46538530869">뉴스 · 최근 성공 예약/);
  assert.match(latest, /actions\/runs\/46629771518">뉴스 · 수동 보완 성공/);
  const elec = html.match(/id="proposal-electricity-bill"[^]*?<\/article>/)?.[0];
  assert.match(elec, /완료 · <time/);
  assert.match(elec, /href="https:\/\/everyhub\.github\.io\/tools\/electricity-bill\/"/);
  const decLaws = html.match(/id="proposal-december-2026-industry-laws"[^]*?<\/article>/)?.[0];
  assert.match(decLaws, /제외 · <time/);
  assert.match(decLaws, /너무 좁음/);
  assert.match(html, /<time datetime="2026-11-29T09:15\+09:00">/);
  const timer = html.match(/id="proposal-timer-stopwatch"[^]*?<\/article>/)?.[0];
  assert.match(timer, /완료 · <time/);
  assert.match(timer, /5개 브라우저 프로필 감사를 통과한 뒤 배포했습니다/);
  assert.match(timer, /href="https:\/\/github\.com\/everyhub\/everyhub\.github\.io\/tree\/devin\/timer-stopwatch"/);
  assert.match(timer, /hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f/);
  assert.match(timer, /href="https:\/\/everyhub\.github\.io\/tools\/timer-stopwatch\/"/);
  const modoo = html.match(/id="proposal-modoo-card-youth-refund"[^]*?<\/article>/)?.[0];
  assert.match(modoo, /보류 · <time/);
  const tax = html.match(/id="proposal-year-end-tax-calculator"[^]*?<\/article>/)?.[0];
  assert.match(tax, /보류 · <time/);
  const leave = html.match(/id="proposal-fertility-treatment-paid-leave"[^]*?<\/article>/)?.[0];
  assert.match(leave, /제외 · <time/);
  assert.match(leave, /너무 좁음/);
});

test('출산전후휴가급여 계산기는 최신 2026년 상한 고시와 유효기간을 표시한다', () => {
  const { html } = extraPages(config).find(({ path }) => path === 'tools/maternity-leave-pay/');
  assert.match(html, /2026년 11월 27일부터 12월 31일까지 적용/);
  assert.match(html, /bbs_seq=20261100886/);
  assert.match(html, /단태아는 6,600,000\s?원, 미숙아는 7,333,330\s?원, 다태아는 8,800,000\s?원/);
  assert.doesNotMatch(html, /2027년 상한액 개정안은 행정예고 단계/);
});

test('PDF 페이지 추출은 입력란에 연결된 범위 예를 표시한다', () => {
  const { html } = utilityPages(config).find(({ path }) => path === 'tools/pdf-split/');
  assert.match(html, /<input name="pages"[^>]*placeholder="1, 3-5" aria-describedby="pdf-page-range-help"/);
  assert.match(html, /id="pdf-page-range-help"[^>]*>[^<]*1, 3-5를 입력하면 1, 3, 4, 5쪽을 추출합니다/);
  assert.match(html, /전각 숫자와 구분 기호\(예: １，３－５\)도 입력할 수 있습니다/);
  assert.match(html, /id="pdf-page-range-help"[^>]*>[^<]*문서에 인쇄된 번호가 아니라 PDF 파일의 첫 장을 1로 셉니다\.[^<]*같은 쪽을 여러 번 입력해도 처음 지정한 위치에 한 번만 들어갑니다\./);
});
test('주거 사례 제목과 도입문은 금액과 원 단위를 함께 줄바꿈한다', () => {
  const pages = extraPages(config);
  const brokerage = pages.find(({ path }) => path === 'housing/jeonse-brokerage-3eok/').html;
  const renewal = pages.find(({ path }) => path === 'housing/renewal-5-percent/').html;
  assert.match(brokerage, /<h1>서울 전세 3억&nbsp;원과 월세 중개보수<\/h1>/);
  assert.match(brokerage, /보증금 3,000만&nbsp;원·월세 100만&nbsp;원/);
  assert.match(renewal, /60만&nbsp;원의 갱신 5% 계산/);
});

test('홈 레거시 연봉 링크와 연결되지 않은 작업 타임라인 페이지', async () => {
  const browser = await readFile(new URL('../src/navigation-browser.mjs', import.meta.url), 'utf8');
  const admin = adminTimelinePage(config);
  assert.match(browser, /dataset\.pagePath === ''/);
  assert.match(browser, /new URL\('tools\/salary-calculator\//);
  assert.match(browser, /target\.search = location\.search/);
  assert.match(admin, /name="robots" content="noindex,nofollow"/);
  assert.match(admin, /작업 요청 타임라인/);
  assert.match(admin, /<strong>미확인<\/strong>/);
  assert.match(admin, /<strong>실패<\/strong>/);
  assert.match(admin, /class="admin-cell-label" aria-hidden="true">반영 내용<\/span>/);
  assert.match(admin, /src\/admin-log\.mjs/);
  assert.equal(navigationGroups.some(({ path }) => path === adminPath), false);
});

test('관리 페이지는 수치마다 적용 기간과 원문 근거를 표시한다', () => {
  const html = adminTimelinePage(config);
  const panel = html.match(/<section class="panel" id="official-value-evidence">(.*?)<\/section>/s)[1];
  for (const entries of Object.values(officialValueEvidence)) for (const { label, url, applies, excerpt } of entries) {
    assert.equal(new URL(url).protocol, 'https:');
    assert.ok(label.trim() && applies.trim() && excerpt.trim());
    assert.ok(panel.includes(label));
    assert.ok(panel.includes(applies));
    assert.ok(panel.includes(excerpt.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')));
    assert.ok(panel.includes(url.replaceAll('&', '&amp;')));
  }
});

test('타임라인은 진행 중인 항목 먼저, 각 그룹에서는 최신순으로 표시한다', () => {
  const items = [
    { id: 'older-done', time: '2026-11-24 22:00', status: '완료' },
    { id: 'older-active', time: '2026-11-24 20:00', status: '진행중' },
    { id: 'new-done', time: '2026-11-25 00:00', status: '완료' },
    { id: 'new-active', time: '2026-11-24 23:00', status: '진행 중' },
    { id: 'same-minute-added-later', time: '2026-11-25 00:00', status: '보류' },
  ];
  const original = [...items];
  assert.deepEqual(sortAdminTimeline(items).map(({ id }) => id),
    ['new-active', 'older-active', 'same-minute-added-later', 'new-done', 'older-done']);
  assert.deepEqual(items, original);
});

test('관리 요청과 Markdown 감사 내보내기는 같은 순서·상태·근거를 보여 준다', () => {
  const rows = sortAdminTimeline(adminTimeline);
  const html = adminTimelinePage(config);
  const markdown = renderRequirementsAudit();
  const body = html.match(/class="admin-timeline"[^]*?<tbody[^>]*>([^]*?)<\/tbody>/)[1];
  assert.deepEqual([...body.matchAll(/<tr role="row" id="([^"]+)"[^>]*>/g)].map(([, id]) => id),
    rows.map(({ id }) => id));
  assert.equal(new Set(rows.map(({ id }) => id)).size, rows.length);
  assert.equal(markdown.match(/^\| \d{4}-/gm).length, rows.length);
  for (const { id, time, request, status, links } of rows) {
    assert.match(body.split(`id="${id}"`)[1].split('</tr>')[0], new RegExp(`<strong>${status}</strong>`));
    assert.ok(markdown.includes(`| ${time} | ${request} |`));
    for (const url of links) assert.ok(markdown.includes(`(<${url}>)`));
  }
  for (const { status, items } of rows) {
    assert.ok(items.length);
    assert.equal(status === '완료', items.every(hasCompletionEvidence));
    for (const item of items) {
      assert.ok(item.evidence ?? item.reason);
      assert.ok(markdown.includes(item.requirement));
      assert.match(html, new RegExp(`data-audit-status="${item.status}"`));
    }
  }
});

test('12월 3일 저녁 뉴스 수동 보완은 감사·배포 성공을 예약 성공과 구분한다', () => {
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-03-evening');
  assert.match(row.reason, /20:12 KST 수동 보완은 뉴스 Chromium 감사와 Pages 배포에 성공했습니다\.[^]*?수동 실행은 예약 성공으로 세지 않습니다\./);
  const item = row.items.find(({ requirement }) => requirement === '20:12 KST 수동 뉴스 보완');
  assert.ok(hasCompletionEvidence(item));
  assert.deepEqual(item.links, ['https://github.com/everyhub/everyhub.github.io/actions/runs/47093639547']);
});

test('12월 4일 추천과 타임라인은 추가 없음과 좁은 후보, 접근 불가 근거를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFourthMorningReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-04 09:13 KST[^]*?HTTP 429[^]*?원본 집계를 확보하지 못했습니다/);
  assert.match(html, /id="proposal-chemical-facility-check"[^]*?156792288[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-04-morning');
  assert.notEqual(row.status, '완료');
  assert.ok(row.items.some(({ status, links }) => status === '접근 불가' && links.includes('https://datalab.naver.com/keyword/trendSearch.naver')));
});

test('12월 4일 오후 추천은 추가 없음과 제조 AI 후보 제외를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFourthAfternoonReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-04 14:13 KST[^]*?HTTP 429[^]*?원본 집계를 확보하지 못했습니다/);
  assert.match(html, /id="proposal-manufacturing-ai-training-check"[^]*?148977121[^]*?너무 좁음/);
});

test('12월 4일 저녁 추천은 증여세 계산기 선정·구현과 데이터랩·법령 근거를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFourthEveningReview);
  assert.match(html, /최근 점검: 증여세 계산기 선정·구현[^]*?2026-12-04 19:13 KST[^]*?N_a7b73d83ebd32e65830b2bad85fdce99/);
  assert.match(html, /id="proposal-gift-tax"[^]*?45\.20[^]*?선정·구현/);
});

test('12월 5일 추천과 타임라인은 추가 없음과 기존 증여세 도구 개선을 기록한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFifthMorningReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-05 09:13 KST[^]*?HTTP 429[^]*?7730/);
  const card = html.match(/id="proposal-rural-basic-income-pilot-check"[^]*?<\/article>/)?.[0];
  assert.match(card, /148977281[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-05-morning');
  assert.match(renderRequirementsAudit([row]), /추가 없음[^]*?신고세액공제/);
});

test('12월 5일 오후 추천은 퇴직소득세 계산기 선정·구현과 데이터랩·법령 근거를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFifthAfternoonReview);
  assert.match(html, /최근 점검: 퇴직소득세 계산기 선정·구현[^]*?2026-12-05 14:13 KST[^]*?N_094f892233a167ebad8899296d635c0a/);
  assert.match(html, /id="proposal-retirement-income-tax"[^]*?23\.73[^]*?선정·구현/);
  assert.match(html, /id="proposal-export-company-support-check"[^]*?148977262[^]*?너무 좁음/);
});

test('12월 5일 저녁 추천은 추가 없음과 좁은 후보의 제외 근거를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decFifthEveningReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-05 19:13 KST[^]*?HTTP 429/);
  assert.match(html, /id="proposal-immigration-administration-innovation"[^]*?156792401[^]*?너무 좁음/);
});

test('12월 6일 오전 추천은 PDF 수요 미확인과 어획 쿼터 후보 제외를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decSixthMorningReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-06 09:13 KST[^]*?HTTP 429[^]*?원본 집계를 확보하지 못했습니다/);
  assert.match(html, /08:58 KST 성공 예약이 직전 30분 밖이어서 09:53 KST 수동 보완[^]*?수동 실행은 예약 성공으로 세지 않습니다/);
  assert.match(html, /actions\/runs\/47590175146">수동 뉴스 보완/);
  assert.match(html, /id="proposal-tuna-catch-quota"[^]*?156792434[^]*?너무 좁음/);
  assert.match(html, /id="proposal-pdf-rotate"[^]*?보류 · <time[^]*?공식 표준 원문은 접근 불가/);
});

test('전기요금 계산기는 당월 사용량 입력 예시를 사용량 필드에 연결한다', () => {
  const { html } = utilityPages(config).find(({ path }) => path === 'tools/electricity-bill/');
  assert.match(html, /<input name="usage"[^>]*aria-describedby="electricity-usage-help"/);
  assert.match(html, /id="electricity-usage-help">청구서의 당월 사용량[^<]*250kWh&nbsp;→&nbsp;250[^<]*계량기 누적값은 넣지 마세요/);
  assert.match(html, /<\/output><\/form><\/section>\s*<section class="panel" aria-labelledby="calculation-guide">[\s\S]*?<\/section>\s*<section class="panel"><h2>공식 자료<\/h2><p class="note">한국전력공사 주택용 전력 요금표/);
});

test('12월 6일 오후 추천은 추가 없음과 덕적도 시범운영 제외를 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decSixthAfternoonReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-06 14:13 KST[^]*?HTTP 429/);
  assert.match(html, /id="proposal-deokjeokdo-water-pilot"[^]*?156792441[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-06-afternoon');
  assert.match(renderRequirementsAudit([row]), /추가 없음[^]*?덕적도[^]*?접근 불가/);
  assert.equal(row.status, '부분');
  assert.match(html, /운영 반영을 확인했습니다[^]*?수동 보완[^]*?47614817258/);
  assert.match(renderRequirementsAudit([row]), /47614018655[^]*?47585227382[^]*?47614817258[^]*?접근 불가/);
});

test('추천과 감사는 12월 6일 저녁 점검의 제외 사유와 운영·뉴스 확인을 표시한다', () => {
  const html = adminProposalsPage(config, adminProposals, decSixthEveningReview);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-06 19:13 KST[^]*?HTTP 429[^]*?301→notfound\.html[^]*?접근 불가/);
  assert.match(html, /id="proposal-university-ai-access-support"[^]*?156792435[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-06-evening');
  assert.equal(row.status, '완료');
  const audit = renderRequirementsAudit([row]);
  assert.match(audit, /접근 불가/);
  assert.match(audit, /1356610/);
  assert.match(audit, /\/info\/tax-calendar\//);
  assert.match(audit, /\*\*완료\*\* — 자동차세 입력·결과 안내의 운영 반영/);
  assert.match(audit, /\/tools\/car-tax\//);
  assert.match(audit, /\*\*완료\*\* — 필수 검사와 1차 Pages 배포/);
  assert.match(audit, /47639208085/);
  assert.match(audit, /\*\*완료\*\* — 배포 후 뉴스 예약 확인/);
  assert.match(audit, /47622181022/);
  assert.match(audit, /\*\*완료\*\* — 수동 뉴스 보완과 운영 반영/);
  assert.match(audit, /changed=true/);
  assert.match(audit, /47640305388/);
  assert.match(html, /운영 반영을 확인했습니다[^]*?수동 실행은 예약 성공으로 세지 않습니다[^]*?47639208085[^]*?47640305388/);
});

test('최신 추천은 12월 7일 후보 제외, PDF 안내 개선과 뉴스 보완을 표시한다', () => {
  const html = adminProposalsPage(config);
  assert.match(html, /최근 점검: 추가 없음[^]*?2026-12-07 09:13 KST[^]*?HTTP 429[^]*?접근 불가[^]*?중복 페이지/);
  assert.match(html, /id="proposal-winter-grain-seed-supply"[^]*?156792477[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-12-07-morning');
  assert.match(renderRequirementsAudit([row]), /최근 국내 도구 검색 수요 집계[^]*?156792477[^]*?PDF 페이지 추출 안내의 배포 및 운영 검증/);
  assert.equal(row.status, '부분');
  assert.match(html, /수동 실행은 예약 성공으로 세지 않습니다[^]*?47722814956[^]*?47712973376[^]*?47723876341/);
  assert.match(renderRequirementsAudit([row]), /수동 뉴스 보완 및 운영 확인[^]*?47723876341[^]*?\*\*접근 불가\*\* — 예약·수동 뉴스 원본 빌드 로그/);
});

test('디데이 계산기는 날짜 선택 안내를 입력란보다 먼저 보여 준다', () => {
  const { html } = utilityPages(config).find(({ path }) => path === 'tools/date-difference/');
  assert.match(html, /기준일은 오늘로 시작[^<]*예정일을[^<]*시작일을 선택하세요\.<\/p>\s*<div class="form-grid"><label>기준일/);
});

test('자동차세 계산기는 연간 보유 가정과 일할계산 미반영을 입력 단계에 안내한다', () => {
  const { html } = utilityPages(config).find(({ path }) => path === 'tools/car-tax/');
  assert.match(html, /id="car-tax-scope">차량을 1년 내내 보유한다고 가정한 연간 비교액입니다\.[^<]*신규등록·소유권 이전·말소등록에 따른 일할계산\(지방세법 제130조·시행령 제126조\)은 반영하지 않습니다\./);
  assert.match(html, /href="https:\/\/www\.law\.go\.kr\/법령\/지방세법\/제130조"/);
  assert.match(html, /href="https:\/\/www\.law\.go\.kr\/법령\/지방세법시행령\/제126조"/);
});

test('퇴직소득세 계산기의 1년 미만 기간 선택에 근속연수 입력 예시를 연결한다', () => {
  const html = extraPages(config).find(({ path }) => path === 'tools/retirement-income-tax/').html;
  assert.match(html, /id="field-partialYear" aria-describedby="field-partialYear-hint"[^]*?id="field-partialYear-hint"[^>]*>예: 3년 1개월[^]*?3을 입력하고[^]*?소득세법 제48조에 따라 4년/);
});

test('증여세 계산기의 신고세액공제에 국세청 기한 안내를 연결한다', () => {
  const html = extraPages(config).find(({ path }) => path === 'tools/gift-tax/').html;
  assert.match(html, /id="field-onTimeFiling" aria-describedby="field-onTimeFiling-hint"[^]*?id="field-onTimeFiling-hint"[^>]*>증여일이 속한 달의 말일부터 3개월[^]*?토요일·공휴일·근로자의 날/);
  assert.match(html, /cntntsId=7730/);
});

test('11월 28일 후속 검증은 추가 없음, 브라우저 감사 및 뉴스 예약 로그를 기록한다', () => {
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-11-28-morning');
  assert.equal(row.status, '완료');
  assert.ok(row.items.every(hasCompletionEvidence));
  assert.match(renderRequirementsAudit([row]), /추가 없음[^]*?5개 브라우저[^]*?기사 112건·피드 실패 0건/);
});

test('11월 28일 저녁 후속 검증은 운영 자동차세와 해당 예약 실행의 근거를 표시한다', () => {
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-11-28-evening');
  assert.equal(row.status, '완료');
  assert.ok(row.items.every(hasCompletionEvidence));
  assert.match(renderRequirementsAudit([row]), /추가 없음[^]*?복사 차단[^]*?기사 112건·피드 실패 0건/);
  assert.match(adminProposalsPage(config, adminProposals, decFourthEveningReview), /11월 28일 점검도 추가 없음[^]*?공무직·기간제 임금 실태조사[^]*?href="[^"]+\/46104737729"/);
});

test('11월 29일 자동 점검은 전체 감사 미완료와 기능 미배포를 기록한다', () => {
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-11-29-morning');
  assert.equal(row.status, '미확인');
  assert.match(row.reason, /전체 감사 미완료로 기능을 배포하지 않았습니다/);
  assert.deepEqual(row.links, [
    'https://github.com/everyhub/everyhub.github.io/tree/devin/timer-stopwatch',
    'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f',
  ]);
});

test('11월 29일 오후 후속 검증은 추가 없음과 확인한 뉴스 로그를 표시한다', () => {
  const proposals = adminProposalsPage(config);
  const qr = proposals.match(/id="proposal-qr-reader"[^]*?<\/article>/)?.[0];
  const shift = proposals.match(/id="proposal-shift-roster"[^]*?<\/article>/)?.[0];
  assert.match(qr, /보류 · <time[^]*?HTTP 429[^]*?추가 없음/);
  assert.match(shift, /제외 · <time[^]*?너무 좁음/);
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-11-29-afternoon');
  assert.equal(row.status, '완료');
  assert.ok(row.items.every(hasCompletionEvidence));
  assert.match(renderRequirementsAudit([row]), /기사 112건·피드 실패 0건/);
});

test('타이머 재검수는 전체 감사와 운영 확인까지 미확인으로 남는다', () => {
  const row = adminTimeline.find(({ id }) => id === 'daily-feature-review-2026-11-29-evening');
  assert.equal(row.status, '미확인');
  assert.match(row.reason, /전체 브라우저 감사와 배포·운영 반영은 미확인/);
  assert.ok(row.items.some(({ status, links }) => status === '완료' && links.some((url) => url.endsWith('/46251133030'))));
});

test('공유 트리는 대기로 표시하고 상위 요청은 완료하지 않는다', () => {
  const parent = adminTimeline.find(({ id }) => id === 'christmas-wish-tree');
  const shared = adminTimeline.find(({ id }) => id === 'shared-wish-tree');
  assert.equal(parent.status, '부분');
  assert.equal(shared.status, '대기');
  assert.equal(shared.reason, '사용자 결정: A 먼저, B는 나중에');
  assert.deepEqual(parent.items.filter(({ status }) => status === '대기'), shared.items);
  assert.match(adminTimelinePage(config), /data-timeline-filter="대기"/);
});

test('추천 예약 등록과 추가 슬롯의 첫 실행은 별도로 추적한다', () => {
  const rows = new Map(adminTimeline.map((entry) => [entry.id, entry]));
  assert.equal(rows.get('daily-choice').status, '완료');
  assert.equal(rows.get('site-proposal-news-review').status, '완료');
  const review = rows.get('remaining-work-review');
  assert.equal(review.status, '진행중');
  assert.deepEqual(review.items.filter(({ status }) => status === '진행중').map(({ requirement }) => requirement),
    ['첫 14:13 KST 실행 확인', '첫 19:13 KST 실행 확인']);
  assert.equal(rows.get('news-cadence').status, '부분');
});

test('관리 근거는 원본 링크를 유지하면서 짧은 이름을 표시한다', () => {
  const cases = [
    ['https://github.com/everyhub/everyhub.github.io/blob/main/README.md#checklist', 'GitHub 문서'],
    ['https://github.com/everyhub/everyhub.github.io/actions/runs/45533656953', 'Actions #45533656953'],
    ['https://everyhub.github.io/tools/salary-calculator/#salary-index', '운영 근거'],
    ['https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9', 'Devin 근거'],
  ];
  for (const [url, label] of cases) assert.equal(auditEvidenceLabel(url), label);
  const [url, label] = cases[1];
  assert.ok(adminTimelinePage(config).includes(`href="${url}" title="${url}">${label}</a>`));
  assert.ok(renderRequirementsAudit().includes(`[${label}](<${url}>)`));
});

test('운영 검사의 설명·근거가 빠지거나 세부 항목이 남아 있으면 완료로 표시하지 않는다', () => {
  const entry = { id: 'test', request: '예시', status: '완료', links: [] };
  const done = { status: '완료', requirement: '확인', evidence: '운영 폼 검사', links: ['https://example.com/'] };
  assert.equal(auditRequest(entry, [done]).status, '완료');
  assert.equal(auditRequest(entry, [done, { ...done, status: '실패', reason: '필수 감사 실패' }]).status, '실패');
  assert.match(adminTimelinePage(config), /data-timeline-filter="실패"/);
  for (const incomplete of [[], [{ ...done, evidence: '' }], [{ ...done, links: [] }],
    [{ ...done, status: '부분', reason: '한 경계만 확인' }], [done, { ...done, status: '미확인', reason: '운영 증거 없음' }]]) {
    assert.notEqual(auditRequest(entry, incomplete).status, '완료');
  }
});

test('추천 탭은 진행 중인 작업과 선정 결과를 표시하고 이슈는 과거 기록으로만 링크한다', () => {
  const template = {
    title: '예시', what: '안내 페이지', why: { text: '공식 신청 안내', sources: [] },
    officialSources: [], scope: '안내 1페이지', risks: '신청 대행 제외',
    issueUrl: 'https://github.com/everyhub/everyhub.github.io/issues/9',
  };
  const entries = [
    { ...template, id: 'done', createdAt: '2026-11-25 02:00', status: '완료' },
    { ...template, id: 'older', createdAt: '2026-11-24 20:00', status: '제안', issueUrl: 'https://github.com/everyhub/everyhub.github.io/issues/10' },
    { ...template, id: 'active', createdAt: '2026-11-25 00:00', status: '진행중' },
    { ...template, id: 'newer', createdAt: '2026-11-24 23:00', status: '제안', issueUrl: 'https://github.com/other/repo/issues/1' },
    { ...template, id: 'deferred', createdAt: '2026-11-25 01:00', status: '보류', decision: '최근 검색 수요 미확인' },
  ];
  assert.deepEqual(sortAdminProposals(entries).map(({ id }) => id),
    ['active', 'deferred', 'newer', 'older', 'done']);
  const html = adminProposalsPage(config, entries, {
    reviewedAt: '2026-11-25 02:00', outcome: '추가 없음', reason: '충족하는 후보 없음',
  });
  assert.deepEqual([...html.matchAll(/id="proposal-([^"]+)"/g)].map(([, id]) => id),
    ['active', 'deferred', 'newer', 'older', 'done']);
  assert.match(adminTimelinePage(config), new RegExp(`href="../${adminProposalsPath}">추천</a>`));
  assert.match(html, /name="robots" content="noindex,nofollow"/);
  assert.match(html, /추천<\/a>/);
  assert.match(html, /무엇을 추가하나요\?[^]*왜 필요하나요\?[^]*공식 자료[^]*작업 범위·예상 페이지[^]*위험·제외 조건/);
  assert.match(html, /href="https:\/\/github\.com\/everyhub\/everyhub\.github\.io\/issues\/10">이전 GitHub 기록/);
  assert.match(html, /최근 점검: 추가 없음/);
  assert.match(html, /한 번에 최대 1건/);
  assert.match(html, /최근 검색 수요 미확인/);
  assert.doesNotMatch(html, /승인 검토|승인<\/strong> 라벨/);
  assert.doesNotMatch(html, /github\.com\/other\/repo/);
  assert.match(adminProposalsPage(config, []), /등록된 제안이 없습니다/);
});

test('각 도구의 공식 출처, 캐노니컬·FAQ·계산기 구조화 데이터', () => {
  const pages = extraPages(config);
  assert.equal(pages.length, 84);
  assert.equal(new Set(pages.map(({ path }) => path)).size, pages.length);
  for (const [id, tool] of Object.entries(tools)) {
    const path = toolPath(id);
    const { html } = pages.find((page) => page.path === path);
    assert.ok(html.includes(`href="${config.baseURL}${path}"`));
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /"@type":"WebApplication"/);
    assert.match(html, /2026-11-24/);
    for (const { name, url } of tool.sources) {
      assert.ok(html.includes(name));
      assert.match(new URL(url).hostname, /(?:^|\.)(?:(?:law|moel|work24|minimumwage|mohw|lawmaking|korea|nts|molit|seoul|goheung|hf)\.go\.kr|(?:nhis|nps|bok|lh|khug)\.or\.kr|(?:i-sh|sgic|applyhome)\.co\.kr|korea\.kr)$/);
    }
  }
});

test('HTML 사이트맵과 계산기에서 숫자별 상세 링크를 제외하되 주소를 유지한다', () => {
  const pages = extraPages(config);
  const sitemap = pages.find(({ path }) => path === 'sitemap/').html;
  assert.equal((sitemap.match(/class="sitemap-card"/g) ?? []).length, navigationGroups.length);
  for (const salary of salaries) assert.ok(!sitemap.includes(`href="../salary/${salary}/"`));
  for (const { id, path } of [...examplePages, ...medianPages]) {
    assert.ok(!sitemap.includes(`href="../${path}"`));
    const calculator = pages.find((page) => page.path === toolPath(id)).html;
    assert.match(calculator, /id="examples">계산 방법과 예시/);
    assert.ok(!calculator.includes(`href="../../${path}"`));
    const detail = pages.find((page) => page.path === path);
    assert.ok(detail.noindex);
    assert.match(detail.html, /name="robots" content="noindex,follow"/);
    assert.ok(detail.html.includes(`rel="canonical" href="${config.baseURL}${path}"`));
  }
  assert.match(sitemap, /href="\.\.\/news\/ai\/"/);
  assert.match(sitemap, /href="\.\.\/tools\/image-pdf\/"/);
  assert.match(sitemap, /href="\.\.\/tools\/salary-calculator\/"/);
  assert.match(sitemap, /href="\.\.\/info\/holidays\/2027\/"/);
  const median = pages.find(({ path }) => path === 'median-income/2027/4/').html;
  assert.match(median, /6,929,885원/);
  assert.match(median, /href="\.\.\/\.\.\/\.\.\/median-income\/2026\/4\/"/);
  assert.match(median, /"@type":"FAQPage"/);
});

test('대표 계산기 10곳에서 입력 아래에 공식 계산 예시의 중간값과 결과를 표시한다', () => {
  const pages = [...extraPages(config), ...utilityPages(config),
    { path: toolPath('salary-calculator'), html: salaryCalculatorPage(config) }];
  const expected = {
    'salary-calculator': ['2,800,000원', '334,560원', '2,665,440원'],
    'wage-converter': ['209시간', '2,156,880원', '1,076,229원'],
    'severance-pay': ['97,826원', '100,000원', '6,000,000원'],
    'median-income': ['6,494,738원', '2,078,316원', '2,217,563원'],
    'minimum-wage': ['10,320원', '2,156,880원', '2,236,300원'],
    'overtime-pay': ['24,000원', '12,000원', '6,000원', '42,000원'],
    'retirement-income-tax': ['4,000,000원', '78,000,000원', '28,400,000원', '1,100,000원'],
    'rent-conversion': ['연 4.5%', '75,000원', '375,000원'],
    'car-tax': ['224,000원', '218,400원', '283,920원'],
    'electricity-bill': ['34,730원', '39,830원', '44,880원'],
  };
  for (const [id, values] of Object.entries(expected)) {
    const { html } = pages.find(({ path }) => path === toolPath(id));
    const guide = html.match(/<section class="panel" aria-labelledby="(?:calculation-guide|examples|salary-index)">[\s\S]*?<\/section>/);
    assert.ok(guide, id);
    assert.ok(html.indexOf('<form') < guide.index, id);
    for (const value of values) assert.ok(guide[0].includes(`<strong>${value}</strong>`), `${id}: ${value}`);
    assert.match(guide[0], /입력 전 확인할 점/);
    assert.match(html.slice(guide.index), /<h2[^>]*>공식 (자료|계산 기준)/);
    assert.doesNotMatch(html, /name="robots" content="noindex/);
  }
});

test('기존 도구는 입력 아래에 실제 활용 예시 또는 공식 계산 풀이를 표시한다', () => {
  const pages = utilityPages(config).filter(({ html }) => html.includes('data-utility=') || html.includes('utility-editor'));
  for (const { path, html } of pages) {
    const guide = html.indexOf('사용 예시와 확인할 점');
    const calculation = html.indexOf('계산 방법과 예시');
    const form = html.indexOf(html.includes('utility-editor') ? 'utility-editor' : 'data-utility=');
    assert.ok(guide > form || calculation > form, path);
  }
  const split = pages.find(({ path }) => path === 'tools/split-bill/').html;
  assert.match(split, /16,166원/);
  const color = pages.find(({ path }) => path === 'tools/color-converter/').html;
  assert.match(color, /#33AA77와 rgb\(51, 170, 119\)/);
});

test('정부 지원금 일정에 접수 날짜와 개별 공식 공고를 표시', () => {
  const pages = informationPages(config);
  const html = pages.find(({ path }) => path === 'info/support-calendar/').html;
  assert.match(html, /datetime="2026-12-01"[\s\S]*https:\/\/www\.nts\.go\.kr\//);
  assert.match(html, /datetime="2026-06-15"[\s\S]*datetime="2026-12-31"[\s\S]*https:\/\/www\.bokjiro\.go\.kr\//);
  assert.match(html, /접수 일정은 신청처에서 확인[\s\S]*https:\/\/www\.law\.go\.kr\/[\s\S]*https:\/\/www\.work24\.go\.kr\//);
  assert.match(pages.find(({ path }) => path === 'info/').html, /href="\.\.\/info\/support-calendar\/"/);
});

test('월력요항 및 개정 법령에 따른 공휴일과 주 5일제 연휴를 생성', () => {
  const previous = holidayCalendar(2026);
  const next = holidayCalendar(2027);
  assert.equal(previous.daysOff, 120);
  assert.equal(next.daysOff, 119);
  assert.equal(next.blocks.length, 10);
  assert.ok(previous.holidays.some(({ date, name }) => date === '2026-07-17' && name === '제헌절'));
  assert.ok(next.holidays.some(({ date, name }) => date === '2027-07-19' && name === '대체공휴일(제헌절)'));
  const pages = informationPages(config);
  assert.equal(pages.length, 7);
  for (const { path, html } of pages) {
    assert.ok(html.includes(`href="${config.baseURL}${path}"`));
    if (path !== wishTreeSection.path) assert.match(html, /"@type":"CollectionPage"/);
  }
  const holiday = (year) => pages.find(({ path }) => path === `info/holidays/${year}/`).html;
  for (const year of [2026, 2027]) {
    const html = holiday(year);
    assert.equal([...html.matchAll(/class="calendar-month"/g)].length, 12);
    assert.equal([...html.matchAll(/<time datetime="\d{4}-\d{2}-\d{2}">\d+<\/time>|<time datetime="\d{4}-\d{2}-\d{2}" title="/g)].length, 365);
    assert.match(html, new RegExp(`href="\\.\\.\\/\\.\\.\\/\\.\\.\\/info/holidays/${year}/" aria-current="page"`));
    assert.match(html, /href="#holiday-list"/);
  }
  assert.match(holiday(2026), /<td class="long-break substitute"><time datetime="2026-05-25"/);
  assert.match(holiday(2027), /<time datetime="2027-07-19" title="대체공휴일\(제헌절\)"/);
  const tax = pages.find(({ path }) => path === 'info/tax-calendar/').html;
  assert.match(tax, /국세청 · 2027년 세무일정/);
  assert.match(tax, /class="tax-timeline"[\s\S]*<h3>1월<\/h3>[\s\S]*<h3>5월<\/h3>[\s\S]*<h3>7월<\/h3>/);
  const bulkSchedule = tax.match(/<section class="panel" aria-labelledby="year-end-bulk-schedule">[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(bulkSchedule, /2026년 귀속 연말정산 간소화자료 일괄제공 서비스 일정/);
  assert.match(bulkSchedule, /법정 신고·납부 기한이 아니라 간소화자료 일괄제공 서비스 이용 일정/);
  assert.match(bulkSchedule, /회사 명단 등록:<\/strong> 2027년 1월 14일까지/);
  assert.match(bulkSchedule, /근로자 동의\(확인\):<\/strong> 2026년 12월 1일 ~ 2027년 1월 19일/);
  assert.match(bulkSchedule, /국세청 자료 제공:<\/strong> 2027년 1월 20일 ~ 22일/);
  assert.match(bulkSchedule, /href="https:\/\/www\.nts\.go\.kr\/nts\/na\/ntt\/selectNttInfo\.do\?mi=2201&amp;bbsId=1028&amp;nttSn=1356610"/);
  const yearly = pages.find(({ path }) => path === 'info/yearly-rates/').html;
  assert.match(yearly, /2,236,300원/);
  assert.match(yearly, /13\.90%/);
  assert.match(yearly, /class="rate-comparison"[\s\S]*<th scope="row">국민연금/);
});

test('예시 페이지는 2026년 시급 12,000원과 연봉 4,000만원 표를 제공', () => {
  const pages = extraPages(config);
  const hourly = pages.find(({ path }) => path === 'hourly/12000/').html;
  const severance = pages.find(({ path }) => path === 'severance/4000/').html;
  assert.match(hourly, /2,508,000원/);
  assert.match(hourly, /주 20시간·주휴 포함/);
  assert.match(severance, /href="\.\.\/\.\.\/salary\/4000\/"/);
  assert.match(severance, /5년 재직/);
});


test('common page provides a keyboard skip link and focusable main landmark', () => {
  const html = homePage(config);
  assert.match(html, /class="skip-link" href="#main-content">본문 바로가기<\/a>/);
  assert.match(html, /<main id="main-content" tabindex="-1">/);
  assert.ok(html.indexOf('class="skip-link"') < html.indexOf('class="site-head"'));
});
