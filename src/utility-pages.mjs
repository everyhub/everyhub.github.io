import { workflowHTML } from './editorial-workflows.mjs';
import { calculationGuideHTML, escape, faqHTML, layout, sourcesHTML } from './pages.mjs';
import { brand } from './tool-specs.mjs';
import { utilityGroups, utilitySections } from './utility-config.mjs';
import { dateInput, extraUtilityForms } from './utility-forms.mjs';
import { maxArea } from './utility.mjs';
import { utilityUsage } from './utility-usage.mjs';

const root = '../../';
const toolIntro = '글쓰기, 이미지·PDF, 날짜·시간, 생활 계산과 개발 도구를 브라우저에서 바로 사용하세요. 파일과 입력값은 서버로 보내지 않습니다.';
const forms = {
  'photo-location': {
    faq: [
      ['사진을 업로드하나요?', '아니요. 페이지를 연 뒤 사진 확인과 사본 저장은 기기에서만 진행됩니다. 원본 파일은 변경하지 않습니다.'],
      ['사본에는 무엇이 남나요?', '사진에 보이는 모습은 그대로 남습니다. 촬영 장소를 짐작할 수 있는 건물이나 주소는 직접 가려야 합니다. 사본은 JPG로 다시 인코딩하므로 용량이나 화질이 달라질 수 있습니다.'],
    ],
    html: `<label>JPG 사진<input type="file" name="file" accept="image/jpeg,.jpg,.jpeg" required></label>
    <p class="note">30MB 이하의 JPG만 지원합니다. 좌표는 EXIF에서만 읽습니다. 저장용 사본은 GPS뿐 아니라 원본 EXIF·XMP 등 메타데이터를 제외하고, 회전 방향은 이미지에 반영합니다.</p>
    <button type="submit">위치정보 확인</button> <a class="button utility-download" hidden>위치정보 없는 사본 저장</a>`,
  },
  'background-removal': {
    faq: [
      ['사진을 서버에 보내거나 AI 학습에 사용하나요?', '아니요. 원본, 파일명, 결과를 서버로 보내지 않습니다. 이미 학습된 모델로 이 기기의 브라우저에서 배경을 구분하며 사진을 학습에 사용하지 않습니다. PNG 저장을 누르면 결과가 기기에 내려받아집니다.'],
      ['인터넷을 끊고 작업할 수 있나요?', '원하는 모드와 정밀 보정 여부를 선택하고 오프라인 준비를 누르세요. 준비 완료가 표시되면 인터넷을 끊고 이 탭에서 사진을 열어 저장할 수 있습니다. 머리카락 도구에는 정밀 보정 모델이 필요합니다. 새로고침하면 다시 준비해야 합니다.'],
      ['단체 사진에서 여러 사람을 남기려면 어떻게 하나요?', '인물 자동에서 ‘중심 인물만’을 해제하세요. 기본 설정은 화면 중앙에 가깝고 크게 보이는 인물을 우선합니다. 사람끼리 겹치거나 맞닿으면 함께 남을 수 있습니다.'],
      ['머리카락이나 털이 잘렸다면 어떻게 하나요?', '머리카락이 배경과 비슷한 색이거나 사진이 흐리면 일부가 빠질 수 있습니다. 추가 정밀 보정을 켜서 비교해 보세요. 직접 수정에서 머리카락 도구로 원하는 곳에 선을 그은 뒤 선택한 곳 보기를 눌러도 됩니다.'],
      ['처음 실행이 오래 걸리는 이유는 무엇인가요?', '인물 자동은 약 26MB의 인물 모델과 실행 파일을 받습니다. 같은 탭에서 다음 사진을 열면 준비한 모델을 재사용합니다. 추가 정밀 보정은 별도 모델 약 27MB가 필요합니다. 단순한 배경의 사물은 약 4.6MB인 빠른 일반을 써 보세요.'],
    ],
    html: `<section class="panel"><p>인물 사진을 열면 중심 인물을 찾고 잔머리와 옷의 윤곽을 다듬습니다. 여러 사람을 남기려면 ‘중심 인물만’을 해제하세요. 사물이나 동물은 일반, 배경이 단순한 사물은 빠른 일반을 선택하세요. 사진을 외부로 보내거나 AI 학습에 사용하지 않습니다.</p>
    <p><a href="${root}assets/background-removal/">편집기만 크게 열기</a> · <a href="${root}assets/background-removal/vendor/SOURCES.txt">모델 및 라이선스</a></p>
    <iframe class="utility-editor" title="이미지 배경 제거 편집기" src="${root}assets/background-removal/"></iframe></section>`,
  },
  'image-resize': {
    faq: [['사진을 확대할 수 있나요?', '이 도구는 비율을 유지한 채 긴 변을 지정한 길이 이하로 줄입니다. 작은 사진은 확대하지 않습니다.'],
      ['투명 배경을 보존하나요?', 'PNG와 WebP는 투명 배경을 유지합니다. JPG로 저장하면 투명 부분은 흰색으로 바뀝니다.']],
    html: `<div class="form-grid">
      <label>이미지 파일<input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,image/heic,image/heif,.heic,.heif" required></label>
      <label>긴 변의 최대 길이(px)<input name="bound" type="number" min="1" max="4096" value="1600" required></label>
      <label>저장 형식<select name="format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
      <label>JPG·WebP 품질(%)<input name="quality" type="number" min="1" max="100" value="85" required></label>
    </div><p class="note">50MB 이하의 정지 이미지를 사용하세요. HEIC·HEIF(HEVC) 파일을 JPG로 바꿀 수 있습니다. 애니메이션은 한 프레임만 저장하며, PNG에는 품질 설정이 적용되지 않습니다. <a href="${root}assets/utility-vendor/SOURCES.md">디코더 및 라이선스</a></p>
    <button type="submit">이미지 변환</button> <a class="button utility-download" hidden>이미지 저장</a>`,
  },
  'character-count': {
    sources: [
      { name: 'Bluesky · 게시글 공식 규격', url: 'https://github.com/bluesky-social/bsky/blob/main/lexicons/app/bsky/feed/post.json' },
      { name: 'X · 일반 게시글 글자 수 계산 규칙', url: 'https://docs.x.com/fundamentals/counting-characters' },
    ],
    faq: [['이모지는 어떻게 세나요?', '기본 글자 수에서는 가족 이모지처럼 여러 문자가 합쳐져 보이는 이모지도 한 글자로 셉니다. X의 가중 글자 수는 별도로 표시합니다.'],
      ['바이트는 무엇을 기준으로 세나요?', '입력 전체를 UTF-8로 인코딩한 크기입니다. 공백과 줄바꿈도 포함하며 다른 인코딩을 쓰는 서비스와는 다를 수 있습니다.'],
      ['글자 수 제한을 어떻게 확인하나요?', '게시글 유형을 선택하거나 지원처에서 정한 글자 수를 직접 입력하세요. 직접 입력한 목표에는 공백을 포함합니다.']],
    html: '<label>텍스트<textarea name="text" rows="7" placeholder="여기에 글을 입력하거나 붙여 넣으세요."></textarea></label><div class="form-grid"><label>목표 글자 수<select name="preset"><option value="">사용하지 않음</option><optgroup label="자기소개서 분량 예시"><option>500</option><option>1000</option><option>1500</option></optgroup><optgroup label="SNS 게시글"><option value="bluesky">Bluesky · 300자 / 3,000바이트</option><option value="x">X 일반 게시글 · 가중 280자</option></optgroup><option value="custom">직접 입력</option></select></label><label>직접 입력 (자)<input type="number" name="target" min="1" max="1000000" disabled></label></div><p class="note">자기소개서 제한은 지원처마다 다릅니다. Bluesky는 글자 수와 바이트를 모두 제한합니다. X는 한글·이모지에 가중치 2, 링크에 길이와 관계없이 23을 적용합니다. 직접 입력은 공백 포함 글자 수를 기준으로 합니다.</p>',
  },
  age: {
    faq: [['만 나이는 언제 한 살 늘어나나요?', '태어난 날에는 0세이고, 생일마다 한 살씩 늘어납니다. 이 계산기에서는 2월 29일에 태어난 사람의 경우 윤년이 아닌 해에는 3월 1일에 한 살을 더합니다.'],
      ['모든 나이 제한에 만 나이를 적용하나요?', '민법과 행정기본법의 일반 원칙입니다. 개별 법령에 별도 기준이 있으면 해당 법령이 우선합니다.']],
    sources: [
      { name: '국가법령정보센터 · 민법 제158조 (나이의 계산과 표시)', url: 'https://www.law.go.kr/법령/민법/제158조', effective: '2023-06-28' },
      { name: '국가법령정보센터 · 민법 제160조 (역에 의한 계산)', url: 'https://www.law.go.kr/법령/민법/제160조' },
      { name: '국가법령정보센터 · 행정기본법 제7조의2', url: 'https://www.law.go.kr/법령/행정기본법/제7조의2', effective: '2023-06-28' },
    ],
    html: `<div class="form-grid">${dateInput('birth', '생년월일')}${dateInput('reference', '기준일')}</div><button type="submit">만 나이 계산</button>`,
  },
  'date-difference': {
    faq: [['디데이는 어떻게 표시하나요?', '기준일과 목표일이 같으면 D-day, 목표일이 남았으면 D-숫자, 지났으면 D+숫자로 표시합니다.'],
      ['사귄 날이나 태어난 날부터 며칠째인지도 알 수 있나요?', '목표일이 지났으면 목표일을 1일째로 센 날수도 함께 보여 줍니다. 예를 들어 오늘이 D+99이면 100일째입니다. 두 날짜의 요일도 함께 표시합니다.'],
      ['시차나 영업일도 반영하나요?', '시간대·시각을 제외한 달력 날짜 차이입니다. 주말과 공휴일도 날짜 차이에 포함합니다.']],
    html: `<p class="note">기준일은 오늘로 시작하며 원하는 날짜로 바꿀 수 있습니다. 남은 날을 보려면 목표일에 예정일을, 지난 날을 보려면 시작일을 선택하세요.</p>
    <div class="form-grid">${dateInput('reference', '기준일')}${dateInput('target', '목표일')}</div><button type="submit">날짜 차이 계산</button>`,
  },
  'area-converter': {
    faq: [['1평은 몇 제곱미터인가요?', '1평은 400/121㎡, 약 3.3058㎡입니다. 계산에는 반올림하지 않은 비율을 사용합니다.'],
      ['전용면적과 공급면적을 바꾸나요?', '아니요. 같은 면적의 단위만 바꾸므로 공용면적을 더하거나 빼지 않습니다. 법정계량단위는 제곱미터입니다.']],
    sources: [{ name: '대한민국 정책브리핑 · 평의 환산과 법정계량단위', url: 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=148628433' }],
    html: `<div class="form-grid"><label>면적<input name="area" type="number" min="0" max="${maxArea}" step="any" value="84" required></label><label>입력 단위<select name="unit"><option value="m2">제곱미터(㎡)</option><option value="pyeong">평</option></select></label></div><button type="submit">면적 환산</button>`,
  },
};

export function utilityPages(config) {
  const cards = (items, prefix) => `<div class="sitemap-grid">${items.map(({ name, path, description }) =>
    `<article class="sitemap-card"><h2><a href="${prefix}${path}">${name}</a></h2><p>${description}</p></article>`).join('')}</div>`;
  const hub = layout({
    config, root: '../', path: 'tools/', title: `글쓰기·사진 편집·생활 도구 | ${brand}`, description: toolIntro, localOnly: true,
    main: `<h1>도구</h1><p class="intro">${toolIntro}</p>${cards(utilityGroups, '../')}`,
  });
  const groups = utilityGroups.map(({ name, path, description }) => ({ path, html: layout({
    config, root, path, title: `${name.endsWith('도구') ? name : `${name} 도구`} 모음 | ${brand}`, description, localOnly: true,
    main: `<p class="eyebrow"><a href="${root}tools/">도구</a></p><h1>${name}</h1><p class="intro">${description}</p>
    ${cards(utilitySections.filter(({ group }) => group === name), root)}
    ${workflowHTML(path.split('/')[1], root)}`,
  }) }));
  return [{ path: 'tools/', html: hub }, ...groups, ...utilitySections.map(({ name, path, description, group }) => {
    const id = path.split('/')[1];
    const { html, faq, sources, sourceNote } = forms[id] ?? extraUtilityForms[id];
    const embedded = id === 'background-removal';
    const tableConverter = id === 'csv-json-converter';
    const timeTool = id === 'timer-stopwatch';
    const parent = utilityGroups.find((item) => item.name === group);
    const main = `<p class="eyebrow"><a href="${root}tools/">도구</a> · <a href="${root}${parent.path}">${group}</a></p><h1>${name}</h1><p class="intro">${description}</p>
    ${embedded ? html : `<section class="panel"><form data-utility="${id}"${timeTool ? ' data-custom-reset novalidate' : ''}>${html}
      ${timeTool ? '' : `
      ${tableConverter || id === 'photo-location' ? '' : '<p class="error utility-error" role="alert"></p>'}
      <output class="utility-result"${tableConverter ? ' data-copy-exact aria-live="off"' : ' aria-live="polite"'}></output>`}</form></section>`}
    ${calculationGuideHTML(id)}
    ${utilityUsage[id] ? `<section class="panel"><h2>사용 예시와 확인할 점</h2>${utilityUsage[id].map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}</section>` : ''}
    ${sources ? `<section class="panel"><h2>공식 자료</h2>${sourceNote ? `<p class="note">${sourceNote}</p>` : ''}${sourcesHTML(sources)}</section>` : ''}
    ${faqHTML(faq)}`;
    return { path, html: layout({
      config, root, path, description, title: `${name} | ${brand}`, application: name, faq, localOnly: true, networkless: timeTool || id === 'stress-dsr' || id === 'energy-requirement',
      script: embedded ? undefined : id === 'photo-location' ? 'photo-location-browser.mjs'
        : tableConverter ? 'csv-json-browser.mjs' : 'utility-browser.mjs', main,
    }) };
  })];
}
