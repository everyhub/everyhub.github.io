import { informationSources as calendar } from './information.mjs';
import { dateRange } from './utility.mjs';
import { worldTimeRange } from './utility-extra.mjs';
import { lunarSolarRange, lunarSources } from './lunar-calendar.mjs';
import { maxTableBytes } from './csv-json.mjs';

const source = (name, url) => ({ name, url });
const area = (name, label, attributes = '') => `<label>${label}<textarea name="${name}" rows="5" ${attributes}></textarea></label>`;
const input = (name, label, attributes, suffix = '') => `<label>${label}<input name="${name}" ${attributes}>${suffix}</label>`;
const select = (name, label, options) => `<label>${label}<select name="${name}">${options.map(([value, text, selected]) => `<option value="${value}"${selected ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`;
const grid = (...parts) => `<div class="form-grid">${parts.join('')}</div>`;
const check = (name, label) => input(name, label, 'type="checkbox"');
const button = (name) => `<button type="submit">${name}</button>`;
const download = '<a class="button utility-download" hidden>결과 파일 저장</a>';
const form = (html, question, answer, sources, sourceNote) => ({ html, faq: [[question, answer]], sources, sourceNote });
const text = () => area('text', '입력 텍스트', 'maxlength="100000"');
export const dateInput = (name, label, [min, max] = dateRange, value = '') =>
  input(name, label, `type="date" min="${min}" max="${max}" value="${value}" required`);
const num = (name, label, value, min = '0', step = 'any', max = '1000000000000', describedBy) => {
  const isMoney = /\((?:만 ?원|원(?:\/(?:시간|일|월))?)[,)]/.test(label);
  const amount = Math.abs(Number(value)) >= 1000 ? new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 20 }).format(Number(value)) : '';
  return input(name, label, `type="number" value="${value}" min="${min}" max="${max}" step="${step}" required${describedBy ? ` aria-describedby="${describedBy}"` : ''}`, isMoney ? `<span class="money-display money-display-reserved" aria-hidden="true">${amount}</span>` : '');
};
const pdf = (multiple = '') => input('file', 'PDF 파일', `type="file" accept="application/pdf,.pdf" required ${multiple}`);
const pdfCaveat = '<p class="note">암호화된 파일은 지원하지 않습니다. 새 PDF에는 원본의 책갈피, 전자서명, 일부 양식이 보존되지 않을 수 있습니다.</p>';

export const extraUtilityForms = {
  'timer-stopwatch': form(
    `<section class="time-tool" aria-labelledby="timer-heading">
      <h2 id="timer-heading">타이머</h2>
      <fieldset class="time-setting">
        <legend>시간 설정</legend>
        <div class="time-inputs">${num('hours', '시', 0, 0, 1, 99)}${num('minutes', '분', 0, 0, 1, 59)}${num('seconds', '초', 0, 0, 1, 59)}</div>
        <div class="time-actions" role="group" aria-label="빠른 시간 설정">${[1, 3, 5, 10, 25].map((minutes) =>
          `<button type="button" data-timer-preset="${minutes}">${minutes}분</button>`).join('')}</div>
      </fieldset>
      <p class="error utility-error" role="alert"></p>
      <p class="time-reading"><span>남은 시간</span> <span data-timer-display>00:00:00</span></p>
      <div class="time-actions" role="group" aria-labelledby="timer-heading">
        <button type="submit" data-timer-toggle>시작</button>
        <button type="button" data-timer-reset>초기화</button>
      </div>
      <p class="time-notice" role="status" data-timer-status></p>
    </section>
    <section class="time-tool" aria-labelledby="stopwatch-heading">
      <h2 id="stopwatch-heading">스톱워치</h2>
      <p class="time-reading"><span>경과 시간</span> <span data-stopwatch-display>00:00:00.00</span></p>
      <div class="time-actions" role="group" aria-labelledby="stopwatch-heading">
        <button type="button" data-stopwatch-toggle>시작</button>
        <button type="button" data-stopwatch-lap disabled>랩 기록</button>
        <button type="button" data-stopwatch-reset>초기화</button>
        <button type="button" data-stopwatch-copy disabled>랩 복사</button>
      </div>
      <p class="time-notice" role="status" data-stopwatch-status></p>
      <table class="time-laps" hidden>
        <caption>랩 기록</caption>
        <thead><tr><th scope="col">회차</th><th scope="col">구간 시간</th><th scope="col">누적 시간</th></tr></thead>
        <tbody></tbody>
      </table>
    </section>`,
    '타이머가 끝나면 항상 알림음이 나나요?',
    '브라우저 자동재생 정책에 따라 시작 버튼을 누른 뒤에만 알림음을 재생할 수 있습니다. 브라우저나 기기 설정에 따라 소리가 나지 않을 수 있으며, 기기가 절전 상태이면 종료 안내와 소리가 늦어질 수 있습니다. 정확한 시각을 보장하는 알람 대신 사용하지 마세요.',
    [
      source('W3C · High Resolution Time', 'https://www.w3.org/TR/hr-time-3/'),
      source('W3C · Web Audio API', 'https://www.w3.org/TR/webaudio/'),
    ]),
  'text-cleanup': form(
    text() + grid(check('spaces', '앞뒤·연속 공백 정리'), check('blank', '빈 줄 제거'), check('unique', '중복 줄 제거'),
      select('casing', '대소문자', [['none', '유지'], ['upper', '대문자'], ['lower', '소문자']])) + button('텍스트 정리'),
    '중복 줄은 어떤 순서로 남나요?', '공백과 대소문자를 선택한 방식대로 정리한 뒤, 같은 줄이 여러 개면 처음 나온 줄만 남깁니다.'),
  'text-compare': form(
    grid(area('first', '원본', 'maxlength="50000"'), area('second', '비교할 내용', 'maxlength="50000"')) + button('줄 비교'),
    '중간에 줄을 삽입하면 어떻게 표시하나요?', '같은 줄 번호에 있는 내용끼리 비교합니다. 중간에 줄을 넣으면 뒤의 줄 번호가 모두 달라질 수 있습니다. 다른 줄 중 처음 100개를 표시합니다.'),
  'pdf-merge': form(
    pdf('multiple') + '<p class="note">PDF를 두 개 이상 선택하세요. 아래 목록의 위에서부터 합칩니다. 순서를 바꾸려면 파일을 다시 선택하세요.</p><p class="note" role="status" data-pdf-file-count>선택한 PDF: 0개</p><ol class="utility-file-list"></ol>' + pdfCaveat + button('PDF 합치기') + download,
    '합치기 순서는 어떻게 정하나요?', '파일을 고르면 화면에 표시되는 목록 위에서부터 페이지를 가져옵니다. PDF를 두 개 이상 선택하세요.'),
  'pdf-split': form(
    pdf() + input('pages', '페이지 또는 범위', 'placeholder="1, 3-5" aria-describedby="pdf-page-range-help" required maxlength="1000"') +
      '<p class="note" id="pdf-page-range-help">문서에 인쇄된 번호가 아니라 PDF 파일의 첫 장을 1로 셉니다. 쉼표로 페이지를, 하이픈(-)으로 범위를 지정합니다. 예: 1, 3-5를 입력하면 1, 3, 4, 5쪽을 추출합니다. 같은 쪽을 여러 번 입력해도 처음 지정한 위치에 한 번만 들어갑니다. 전각 숫자와 구분 기호(예: １，３－５)도 입력할 수 있습니다.</p>' +
      pdfCaveat + button('선택한 페이지 추출') + download,
    'PDF를 페이지별로 한 번에 나누나요?', '아닙니다. 선택한 페이지를 입력 순서대로 모아 새 PDF 하나에 저장합니다. 페이지 번호는 1부터 셉니다.'),
  'images-to-pdf': form(
    input('file', 'JPG 또는 PNG 파일', 'type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple required') +
      '<p class="note">선택된 파일 순서대로 이미지 한 장을 A4 한 쪽에 넣습니다.</p><ol class="utility-file-list"></ol>' + button('PDF 만들기') + download,
    '사진 비율이 달라지나요?', '아닙니다. 사진의 가로세로 비율을 유지하고 페이지 가운데에 놓습니다.'),
  'passport-photo': form(
    input('file', '사진 파일', 'type="file" accept="image/jpeg,image/png,image/webp" required') +
      select('format', '사진 용도', [['passport', '여권 · 413 × 531px'], ['custom', '증명사진 · 요구 크기 직접 입력']]) +
      `<fieldset data-custom-photo hidden disabled>${grid(num('width', '가로 (px)', 300, 1, 1, 2000),
        num('height', '세로 (px)', 400, 1, 1, 2000))}</fieldset>` +
      '<p class="note">되도록 앞을 바라보는 흰 배경 사진을 사용하세요. 머리 길이, 배경, 촬영일 등은 자동 판정하지 않습니다.</p>' +
      grid(input('x', '좌우 위치', 'type="range" min="0" max="100" value="50"'), input('y', '상하 위치', 'type="range" min="0" max="100" value="50"'),
        input('zoom', '확대 배율', 'type="range" min="1" max="4" step="0.01" value="1"')) +
      '<canvas class="utility-preview passport-preview" width="413" height="531" role="img" aria-label="사진 자르기 미리보기" hidden></canvas>' +
      button('JPG 만들기') + download,
    '자른 사진이 여권 심사를 통과하나요?', '외교부 권장 온라인 픽셀 크기로만 자릅니다. 인화 크기는 3.5cm × 4.5cm, 머리 길이는 3.2~3.6cm입니다. 표정, 배경, 촬영일 등은 제출 전 외교부 안내와 직접 비교하세요.',
    [source('외교부 여권안내 · 여권사진 규격', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=32'),
      source('외교부 여권안내 · 온라인 사진 파일 기준', 'https://www.passport.go.kr/home/kor/onlinePhotoVerify/index.do?menuPos=33')]),
  workdays: form(
    grid(...[['start', '시작일'], ['end', '종료일']].map(([key, name]) =>
      dateInput(key, name, ['2026-01-01', '2027-12-31'], key === 'start' ? '2026-01-01' : '2026-01-31'))) + button('근무일수 계산'),
    '어떤 날을 빼나요?', '시작일과 종료일을 포함하며 토·일요일과 한국 공휴일 달력의 평일 휴일을 뺍니다. 토·일요일과 공휴일이 겹치면 한 번만 뺍니다. 사업장별 휴일과 근무 일정은 다를 수 있습니다.',
    [calendar.calendar2026, calendar.calendar2027, calendar.holidayLaw]),
  'world-time': form(
    grid(dateInput('reference', '서울 날짜', worldTimeRange), input('time', '서울 시각', 'type="time" value="12:00" required')) + button('현지 시각 보기'),
    '서머타임을 반영하나요?', '브라우저가 제공하는 IANA 시간대 데이터의 날짜별 시차와 서머타임을 반영합니다. 현지 날짜가 서울과 다르면 전날 또는 다음 날로 표시합니다. 출발 시각인 서울은 UTC+9를 적용하는 1989년 이후 날짜를 지원합니다.',
    [source('IANA · Time Zone Database', 'https://www.iana.org/time-zones')]),
  'lunar-calendar': form(
    select('mode', '변환 방향', [['solar', '양력 → 음력'], ['lunar', '음력 → 양력']]) +
      `<fieldset data-calendar="solar">${dateInput('solar', '양력 날짜', lunarSolarRange, lunarSolarRange[0])}</fieldset>` +
      `<fieldset data-calendar="lunar" hidden disabled>${grid(num('year', '음력 연도', 2028, 2026, 1, 2028),
        num('month', '월', 5, 1, 1, 12), num('day', '일', 1, 1, 1, 30), check('leap', '윤달'))}</fieldset>` +
      button('변환'),
    '지원 범위는 어디까지인가요?', '음력 2026~2028년(양력 2026-02-17~2029-02-12)입니다. 한국천문연구원의 월초 자료를 사용하고 날짜를 외부로 보내지 않습니다.',
    [...lunarSources, source('한국천문연구원 · 음양력 변환', 'https://astro.kasi.re.kr/kor/life/pageView/8')]),
  'deposit-interest': form(
    grid(
      select('product', '상품 유형', [['deposit', '정기예금 (목돈 예치)'], ['savings', '정기적금 (매월 납입)']]),
      num('amount', '<span data-amount-label>예치 원금 (원)</span>', 10000000, 1, 1, 1000000000000),
      num('months', '기간 (개월)', 12, 1, 1, 600),
      num('rate', '연 이자율 (%)', 3.5, 0, 'any', 100),
      select('compounding', '이자 방식', [['simple', '단리'], ['monthly', '월복리']]),
      select('taxType', '과세 구분', [
        ['normal', '일반과세 (15.4%)'],
        ['tax-free', '비과세 (0%)'],
        ['coop-14', '조합등예탁금 비과세·농특세 (1.4%)'],
        ['coop-5', '조합등예탁금 2026년 신규 저율과세 (5%)'],
      ]),
    ) +
    '<p class="note">월 단위 표준 산식과 10원 미만 세액 절사 기준입니다. 은행별 일할 계산·우대금리·한도 요건에 따라 실제 수령액과 다를 수 있습니다.</p>' +
    button('이자 계산'),
    '일반과세 15.4%와 조합등예탁금 저율과세는 어떻게 다른가요?',
    '일반과세는 소득세 14%와 개인지방소득세 1.4%(소득세의 10%)를 합한 15.4%입니다. 비과세종합저축은 0%이며, 조합등예탁금은 2025년 이전 가입분이나 2026~2028년 소득 요건 충족 시 농어촌특별세 1.4%가, 2026년 일반 신규 가입분은 5%(지방소득세 미부과)가 적용됩니다.',
    [
      source('국가법령정보센터 · 소득세법 제129조 (이자소득 14%)', 'https://www.law.go.kr/법령/소득세법/제129조'),
      source('국가법령정보센터 · 지방세법 제103조의13 (개인지방소득세 10%)', 'https://www.law.go.kr/법령/지방세법/제103조의13'),
      source('국가법령정보센터 · 조세특례제한법 제88조의2 (비과세종합저축)', 'https://www.law.go.kr/법령/조세특례제한법/제88조의2'),
      source('국가법령정보센터 · 조세특례제한법 제89조의3 (조합등예탁금 저율과세)', 'https://www.law.go.kr/법령/조세특례제한법/제89조의3'),
      source('국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)', 'https://www.law.go.kr/법령/국고금관리법/제47조'),
    ]),
  'loan-interest': form(
    grid(
      num('principal', '대출 원금 (원)', 100000000, 1, 1, 1000000000000),
      num('months', '대출 기간 (개월)', 120, 1, 1, 600),
      num('rate', '연 이자율 (%)', 4.5, 0, 'any', 100),
      select('method', '상환 방식', [
        ['equal-payment', '원리금균등분할상환'],
        ['equal-principal', '원금균등분할상환'],
        ['bullet', '만기일시상환'],
      ]),
      num('graceMonths', '거치 기간 (개월)', 0, 0, 1, 599),
    ) +
    '<p class="note">월 단위 표준 상환 산식(원 단위 반올림) 기준입니다. 은행별 일할 계산·변동금리·중도상환수수료는 반영하지 않으며, 법정 최고이자율은 연 20%입니다.</p>' +
    button('대출 이자 계산'),
    '원리금균등·원금균등·만기일시상환은 어떻게 다른가요?',
    '원리금균등은 상환 기간 동안 매월 원금과 이자 합계가 거의 일정합니다. 원금균등은 매월 같은 원금을 갚아 초기 부담이 크지만 총이자가 가장 적습니다. 만기일시상환은 매월 이자만 내고 만기에 원금을 한 번에 갚아 총이자가 가장 큽니다.',
    [
      source('국가법령정보센터 · 이자제한법 제2조 (이자의 최고한도)', 'https://www.law.go.kr/법령/이자제한법/제2조'),
      source('국가법령정보센터 · 이자제한법 최고이자율 규정 (연 20%)', 'https://www.law.go.kr/법령/이자제한법제2조제1항의최고이자율에관한규정'),
      source('국가법령정보센터 · 금융소비자보호법 제19조 (설명의무)', 'https://www.law.go.kr/법령/금융소비자보호에관한법률/제19조'),
      source('한국주택금융공사 · 주택담보대출 상환방식 안내', 'https://www.hf.go.kr/ko/sub01/sub01_01_01.do'),
    ]),
  'stress-dsr': form(
    '<p class="note">2026년 7월 1일~12월 31일, DSR 적용 대상인 신규 은행권 변동금리 주택담보대출의 원리금균등·비거치 상환만 비교합니다. 경과 규정, DSR 예외, 혼합·주기형, 비은행권 및 다른 신규 대출은 계산하지 않습니다.</p>' +
    grid(
      num('income', '인정 연 소득 (원)', 60000000, 1, 1),
      num('existingAnnual', '기존 대출의 DSR 산정용 연간 원리금 합계 (원)', 0, 0, 1),
      num('principal', '신규 주택담보대출 원금 (원)', 300000000, 1, 1),
      num('months', '상환 기간 (개월, 예: 30년은 360개월)', 360, 12, 1, 600),
      num('rate', '적용 연 금리 (%)', 4, 0, 'any', 20),
      select('region', '담보 주택의 지역', [
        ['capital-or-regulated', '수도권 또는 규제지역'],
        ['other', '비수도권이면서 비규제지역'],
      ]),
    ) +
    '<p class="note">기존 대출은 금융회사에서 산정한 연간 원리금 합계를 입력하세요. 계산은 월 균등 납입액의 12배를 기준으로 하며, 은행 심사 결과나 대출 가능 금액을 보여 주지 않습니다.</p>' +
    button('DSR 비교'),
    '스트레스 금리가 실제로 내는 이자를 올리나요?',
    '아니요. 금리가 올라도 빚을 갚을 여력이 있는지 보기 위해 DSR을 산정할 때만 더합니다. DSR은 연 소득에서 모든 대출의 연간 원리금이 차지하는 비율입니다.',
    [
      source('금융위원회 · 3단계 스트레스 DSR 변경 시행 예고 원문', 'https://better.fsc.go.kr/fsc_new/status/adminMap/PrvntcDetail.do?muNo=144&postNo=5349&stNo=11'),
      source('금융위원회 · 주택시장 안정화 대책 후속 가계부채 점검', 'https://www.fsc.go.kr/no010101/85432'),
      source('은행연합회 · 2026년 하반기 스트레스 DSR 운영방안 (표 1·2)', 'https://m.kfb.or.kr/news/info_news_view.php?idx=1989'),
      source('한국주택금융공사 · 주택담보대출 상환방식 안내', 'https://www.hf.go.kr/ko/sub01/sub01_01_01.do'),
    ]),
  'car-tax': form(
    grid(
      select('vehicleType', '차량 유형', [
        ['engine', '내연기관·하이브리드 승용차'],
        ['electric', '전기·태양열·알코올 승용차'],
      ]),
      select('usage', '용도 구분', [
        ['private', '비영업용 (자가용)'],
        ['commercial', '영업용 (택시·렌터카 등)'],
      ]),
      num('displacement', '배기량 (cc)', 1998, 1, 1, 20000),
      num('regYear', '최초 등록 연도', 2024, 1980, 1, 2027),
      select('regHalf', '최초 등록 시기', [
        ['first', '상반기 (1~6월)'],
        ['second', '하반기 (7~12월)'],
      ]),
      select('taxYear', '과세 연도', [
        ['2026', '2026년'],
        ['2027', '2027년'],
      ]),
      select('prepayment', '납부 방식', [
        ['none', '정기 납부 (6월·12월)'],
        ['jan', '1월 연납 (1/16~1/31)'],
        ['mar', '3월 연납 (3/16~3/31)'],
        ['jun', '6월 연납 (6/16~6/30)'],
        ['sep', '9월 연납 (9/16~9/30)'],
      ]),
    ) +
    '<p class="note" id="car-tax-scope">차량을 1년 내내 보유한다고 가정한 연간 비교액입니다. 당해 연도 신규등록·소유권 이전·말소등록에 따른 일할계산(지방세법 제130조·시행령 제126조)은 반영하지 않습니다.</p>' +
    '<p class="note">2026년 현행 지방세법·시행령 표준세율과 연납 공제율(5%, 10원 미만 절사) 기준입니다. 비영업용 승용차는 자동차세 본세의 30%가 지방교육세로 부과되며, 영업용·전기차는 차령 경감이 적용되지 않습니다.</p>' +
    button('자동차세 계산'),
    '자동차세 차령 경감과 연납 공제는 어떻게 적용되나요?',
    '비영업용 내연기관·하이브리드 승용차는 최초 등록 후 3년차부터 매년 5%씩, 12년 이상은 최대 50%까지 경감됩니다. 연세액을 1월·3월·6월·9월에 미리 내면 납부기한 다음 날부터 연말까지 남은 기간 세액에 법정 공제율(2026년 5%)이 적용됩니다.',
    [
      source('국가법령정보센터 · 지방세법 제127조 (과세표준과 세율)', 'https://www.law.go.kr/법령/지방세법/제127조'),
      source('국가법령정보센터 · 지방세법 제128조 (납기와 연납 공제)', 'https://www.law.go.kr/법령/지방세법/제128조'),
      source('국가법령정보센터 · 지방세법 제130조 (자동차세 일할계산)', 'https://www.law.go.kr/법령/지방세법/제130조'),
      source('국가법령정보센터 · 지방세법 시행령 제126조 (일할계산 방법)', 'https://www.law.go.kr/법령/지방세법시행령/제126조'),
      source('국가법령정보센터 · 지방세법 제150조·제151조 (지방교육세 30%)', 'https://www.law.go.kr/법령/지방세법/제151조'),
      source('국가법령정보센터 · 지방세법 시행령 제122조·제125조 (차령·공제율 5%)', 'https://www.law.go.kr/법령/지방세법시행령/제125조'),
      source('국가법령정보센터 · 지방세기본법 제59조 (10원 미만 절사)', 'https://www.law.go.kr/법령/지방세기본법/제59조'),
    ]),
  'electricity-bill': form(
    grid(
      select('voltage', '계약 종별', [
        ['low', '주택용 저압 (단독·빌라)'],
        ['high', '주택용 고압 (단일계약 아파트)'],
      ]),
      select('season', '사용 시기', [
        ['other', '기타 계절 (3~6·9~11월)'],
        ['summer', '하계 (7~8월 · 구간 확대)'],
        ['winter', '동계 (12~2월 · 슈퍼유저)'],
      ]),
      num('usage', '월 전기 사용량 (kWh)', 300, 1, 1, 100000, 'electricity-usage-help'),
    ) +
    '<p class="note" id="electricity-usage-help">청구서의 당월 사용량을 입력하세요(예: 250kWh&nbsp;→&nbsp;250). 계량기 누적값은 넣지 마세요.</p>' +
    button('전기요금 계산'),
    '주택용 저압과 고압은 어떻게 구분하나요?',
    '단독주택·다세대·다가구와 종합계약 아파트의 세대 사용량은 주택용(저압)을, 변전설비를 갖춘 단일계약 아파트는 주택용(고압)을 적용합니다. 정확한 계약 종별은 전기요금 청구서나 한전ON에서 확인하세요.',
    [
      source('한국전력공사 · 주택용 전력(저압·고압) 전기요금표', 'https://online.kepco.co.kr/PRM004D00'),
      source('한국전력공사 · 기본공급약관 별표 1 (월간 전기요금표)', 'https://www.kepco.co.kr/c2r/FileDownload.do?fileNo=8N%2BKizBlI6ypFuwKp%2FtNgg%3D%3D&fileSeq=DIMtNyzfJ3kKEXQCksqfEQ%3D%3D'),
      source('한국전력공사 · 2026년 4분기 연료비조정단가 산정내역 (+5.0원/kWh)', 'https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759'),
      source('국가법령정보센터 · 부가가치세법 제30조 (세율 10%)', 'https://www.law.go.kr/법령/부가가치세법/제30조'),
      source('국가법령정보센터 · 전기사업법 시행령 제36조 (전력산업기반기금 2.7%)', 'https://www.law.go.kr/법령/전기사업법시행령/제36조'),
      source('국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)', 'https://www.law.go.kr/법령/국고금관리법/제47조'),
    ],
    '한국전력공사 주택용 전력 요금표(2026년 4분기 현행)와 연료비조정단가(+5.0원/kWh), 기후환경요금(9.0원/kWh), 부가가치세(10%), 전력산업기반기금(2.7%) 기준입니다. TV수신료, 복지할인, 검침일 일할 계산은 제외합니다.'),
  'energy-requirement': form(
    grid(
      select('sex', '성별', [['male', '남자'], ['female', '여자']]),
      num('age', '만 나이 (세)', 30, 19, 1, 100),
      num('height', '키 (cm)', 170, 100, 'any', 250),
      num('weight', '체중 (kg)', 65, 20, 'any', 300),
      select('activity', '평소 신체활동 수준', [
        ['sedentary', '비활동적 (대부분 앉아서 생활)'],
        ['low', '저활동적 (가벼운 일상 활동 · 기본값)', true],
        ['active', '활동적 (매일 걷기·운동을 꾸준히)'],
        ['veryActive', '매우 활동적 (고강도 운동·육체노동)'],
      ]),
    ) +
    '<p class="note">만 19세 이상 성인에게 2025 한국인 영양소 섭취기준의 기초대사량·에너지필요추정량 공식을 적용합니다. 임신·수유, 질환, 운동선수의 개별 필요량은 계산하지 않으며 의학적 진단이나 식단 처방이 아닙니다.</p>' +
    button('칼로리 계산'),
    '기초대사량과 하루 필요 칼로리는 무엇이 다른가요?',
    '기초대사량은 아무 활동을 하지 않아도 생명 유지에 쓰이는 최소 에너지입니다. 하루 필요 칼로리(에너지필요추정량)는 여기에 신체활동과 식사로 쓰는 에너지를 더한 하루 총량이며, 신체활동 수준이 높을수록 커집니다.',
    [
      source('보건복지부 · 2025 한국인 영양소 섭취기준 (1권 에너지와 다량영양소, 에너지 장)', 'https://www.mohw.go.kr/board.es?act=view&bid=0019&list_no=1488446&mid=a10411010100&nPage=1&tag='),
    ]),
  bmi: form(
    grid(num('height', '키 (cm)', 170, 50, 'any', 300), num('weight', '체중 (kg)', 65, 1, 'any', 600)) + button('BMI 계산'),
    'BMI만으로 건강 상태를 판단할 수 있나요?', '아닙니다. 한국 성인의 참고 구간이며 어린이·청소년과 임신 중에는 적용하지 않습니다. 근육량과 체지방 분포를 반영하지 않아 진단에 사용할 수 없습니다.',
    [source('대한비만학회 · 비만 진료지침 (한국 성인 분류)', 'https://www.kosso.or.kr/inc/download_obesity.php?fno=1&num=10')]),
  'unit-converter': form(grid(num('value', '환산할 값', 100, -1e12), select('pair', '환산 방향',
    [['cm-in', '센티미터 → 인치'], ['in-cm', '인치 → 센티미터'], ['kg-lb', '킬로그램 → 파운드'], ['lb-kg', '파운드 → 킬로그램'], ['c-f', '섭씨 → 화씨'], ['f-c', '화씨 → 섭씨']])) + button('환산'),
    '어떤 환산값을 사용하나요?', '1인치는 2.54cm, 1파운드는 0.45359237kg입니다. 섭씨에 9/5를 곱하고 32를 더하면 화씨가 됩니다.',
    [source('미국 국립표준기술연구소 · SI 환산 계수', 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors')]),
  percentage: form(
    grid(select('mode', '계산 유형', [['discount', '할인가 (원래 가격, 할인율 %)'], ['change', '증감률 (이전 값, 이후 값)'], ['part', '전체 대비 비율 (전체, 일부)']]),
      num('first', '기준값', 50000), num('second', '비교값 또는 할인율', 20)) + button('퍼센트 계산'),
    '증감률은 어떻게 계산하나요?', '이후 값에서 이전 값을 뺀 뒤 이전 값으로 나누고 100을 곱합니다. 기준값이 0이면 증감률을 계산할 수 없습니다.'),
  'split-bill': form(grid(num('total', '총액 (원)', 100000, 0, 1), num('people', '인원 (명)', 3, 1, 1, 10000)) + button('분담액 계산'),
    '총액이 인원으로 나누어떨어지지 않으면요?', '나머지 금액만큼의 인원에게 1원씩 더 배분해 분담액 합계를 맞춥니다.'),
  'random-picker': form(area('text', '후보 (한 줄에 하나)', 'maxlength="50000" required') +
    num('count', '당첨 인원 (명)', 1, 1, 1, 1000) + button('추첨'),
    '같은 이름이 여러 번 들어가면 어떻게 되나요?', '앞뒤 공백을 지운 뒤 같은 이름은 한 명으로 처리합니다. 당첨자는 중복 없이 뽑습니다.'),
  'json-formatter': form(text() + select('mode', '출력 형식', [['pretty', '2칸 들여쓰기'], ['compact', '공백 줄이기']]) + button('JSON 정리'),
    '입력한 값이 그대로 유지되나요?', '브라우저의 JSON 파서를 사용합니다. 매우 큰 정수는 정밀도를 잃을 수 있고 중복 키는 마지막 값만 남으므로 이런 데이터에는 사용하지 마세요.'),
  'csv-json-converter': form(
    grid(select('direction', '변환 방향', [['csv-to-json', 'CSV → JSON'], ['json-to-csv', 'JSON → CSV']]),
      select('delimiter', 'CSV 구분자', [['comma', '쉼표 (,)'], ['tab', '탭 (TSV)'], ['semicolon', '세미콜론 (;)']])) +
    input('file', 'UTF-8 파일 선택', 'type="file" accept=".csv,.tsv,.json,.txt"') +
    '<p class="note">파일을 선택하거나 아래에 직접 붙여 넣으세요. 한 번에 최대 2MB를 변환하며, 파일과 입력값은 서버로 보내지 않습니다.</p>' +
    area('text', '변환할 데이터', `maxlength="${maxTableBytes}" spellcheck="false"`) +
    '<button type="button" data-table-paste>붙여 넣기</button> <button type="button" data-table-example>예시 넣기</button>' +
    input('protect', 'CSV 수식 실행 방지', 'type="checkbox" checked disabled') +
    '<p class="note">기본 설정은 수식처럼 보이는 문자열 앞에 작은따옴표를 붙입니다. 원문이 꼭 필요하고 입력을 신뢰할 수 있을 때만 끄세요. 모든 스프레드시트의 동작을 보장하지는 않습니다.</p>' +
    button('변환') + download + '<p class="note" role="status"></p>',
    '어떤 데이터가 변환되나요?',
    'CSV 첫 행은 비어 있지 않은 고유한 열 이름이어야 합니다. 값은 문자열로 유지합니다. JSON은 키가 같은 평면 객체 배열만 지원하며 null은 빈 칸이 됩니다. JSON의 중복 키는 피하고 정밀도가 중요한 수치는 문자열로 입력하세요. 최대 2만 행·200개 열, 결과 JSON 8MB를 지원하며 XLSX는 지원하지 않습니다.',
    [source('RFC 4180 · CSV 레코드와 따옴표 처리', 'https://www.rfc-editor.org/rfc/rfc4180'),
      source('RFC 8259 · JSON 데이터 형식', 'https://www.rfc-editor.org/rfc/rfc8259')]),
  'text-encoding': form(text() + select('mode', '인코딩 방식', [['base64-encode', 'UTF-8 → Base64'], ['base64-decode', 'Base64 → UTF-8'],
    ['url-encode', 'URL 구성요소 인코딩'], ['url-decode', 'URL 구성요소 디코딩']]) + button('변환'),
    'Base64가 암호화인가요?', '아닙니다. 누구나 복원할 수 있는 인코딩입니다. URL 변환은 URL 전체가 아닌 쿼리 값 같은 구성요소에 사용하세요.'),
  'qr-generator': form(area('text', 'QR 코드에 넣을 주소나 텍스트', 'maxlength="720" required') +
    '<canvas class="utility-preview" role="img" aria-label="생성된 QR 코드" hidden></canvas>' + button('QR 코드 만들기') + download,
    '입력한 URL에 접속하나요?', '아닙니다. 입력 문자열을 QR 코드에 담을 뿐이며 주소를 검사하거나 외부에 전송하지 않습니다.'),
  'password-generator': form(grid(num('length', '길이', 20, 8, 1, 128), input('symbols', '기호를 후보 문자에 포함', 'type="checkbox" checked')) + button('비밀번호 생성'),
    '비밀번호를 어디에 보관하나요?', '서버에 보내거나 기록하지 않습니다. 브라우저의 암호학적 난수로 생성하며, 서비스마다 다른 비밀번호를 사용해 비밀번호 관리자에 저장하세요.'),
  'color-converter': form(input('text', 'HEX 또는 RGB', 'value="#07674F" maxlength="50" required') +
    '<canvas class="utility-preview" width="100" height="50" role="img" aria-label="변환한 색상" hidden></canvas>' + button('색상 변환'),
    '투명도도 변환하나요?', '아닙니다. 3자리·6자리 HEX와 0~255의 RGB 값을 변환합니다.'),
};
