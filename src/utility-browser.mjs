import { ageAt, characterLimit, convertArea, countText, difference, fitImage, weekday } from './utility.mjs';
import * as extra from './utility-extra.mjs';
import { cropWindow, drawQR, makePDF, passportSize } from './utility-files.mjs';
import { lunarToSolar, solarToLunar } from './lunar-calendar.mjs';
import { copyText } from './convenience-browser.mjs';

const form = document.querySelector('[data-utility]');
const result = form.querySelector('output');
const errorMessage = form.querySelector('.utility-error');
const fields = form.elements;
const tool = form.dataset.utility;
const number = (value) => value.toLocaleString('ko-KR', { maximumFractionDigits: 4 });
const download = form.querySelector('.utility-download');
const preview = form.querySelector('.utility-preview');
let imageURL;
let revision = 0;
let bitmap;
let photoRevision = 0;

if (fields.reference) {
  const today = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  fields.reference.defaultValue = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

const dateFields = [...form.querySelectorAll('input[type="date"]')];
for (const field of dateFields) {
  field.addEventListener('invalid', () => {
    result.value = '';
    errorMessage.textContent = field.validity.valueMissing ? '날짜를 입력해 주세요.'
      : `${field.min.slice(0, 4)}~${field.max.slice(0, 4)}년 사이의 날짜를 입력해 주세요.`;
    field.setCustomValidity(errorMessage.textContent);
  });
  field.addEventListener('input', () => { field.setCustomValidity(''); result.value = ''; });
}

const calculate = {
  'character-count'() {
    const { total, noSpace, bytes } = countText(fields.text.value);
    const { characters: limit, bytes: byteLimit, weighted } = characterLimit(fields.preset.value, fields.target.valueAsNumber, fields.text.value);
    const used = weighted ?? total;
    const weightedProgress = weighted === undefined ? '' : `\nX 가중 글자 수 ${number(weighted)}자`;
    const progress = limit
      ? `\n목표 ${number(limit)}자 · ${used === limit ? '목표에 도달했습니다' : `${number(Math.abs(limit - used))}자 ${used < limit ? '남음' : '초과'}`}` : '';
    const byteProgress = byteLimit
      ? `\n최대 ${number(byteLimit)}바이트 · ${number(Math.abs(byteLimit - bytes))}바이트 ${bytes > byteLimit ? '초과' : '남음'}` : '';
    return `공백 포함 ${number(total)}자\n공백 제외 ${number(noSpace)}자\nUTF-8 ${number(bytes)}바이트${weightedProgress}${progress}${byteProgress}`;
  },
  age: () => `만 ${ageAt(fields.birth.value, fields.reference.value)}세`,
  'date-difference'() {
    const days = difference(fields.reference.value, fields.target.value);
    const result = days === 0 ? 'D-day · 기준일과 같은 날' : days > 0 ? `D-${number(days)} · ${number(days)}일 남음` : `D+${number(-days)} · ${number(-days)}일 지남`;
    const dates = `기준일 ${fields.reference.value}(${weekday(fields.reference.value)}) · 목표일 ${fields.target.value}(${weekday(fields.target.value)})`;
    return `${result}${days < 0 ? `\n목표일을 1일째로 세면 기준일은 ${number(1 - days)}일째` : ''}\n${dates}`;
  },
  'area-converter'() {
    return `${number(convertArea(fields.area.valueAsNumber, fields.unit.value))} ${fields.unit.value === 'm2' ? '평' : '㎡'}`;
  },
  'text-cleanup': () => extra.cleanText(fields.text.value, {
    spaces: fields.spaces.checked, blank: fields.blank.checked, unique: fields.unique.checked, casing: fields.casing.value,
  }),
  'text-compare'() {
    const rows = extra.compareLines(fields.first.value, fields.second.value);
    if (!rows.length) return '두 텍스트가 같습니다.';
    const limit = 100;
    const summary = `다른 줄 ${number(rows.length)}개${rows.length > limit ? ` · 처음 ${limit}개만 표시` : ''}`;
    return `${summary}\n${rows.slice(0, limit).map(([i, a, b]) =>
      `${i}행 · 원본: ${a ?? '(줄 없음)'}\n${i}행 · 비교: ${b ?? '(줄 없음)'}`).join('\n')}`;
  },
  workdays() {
    const start = fields.start.value;
    const end = fields.end.value;
    const { work, weekends, holidays, length } = extra.workdays(start, end);
    return `근무일 ${number(work)}일 · 총 ${number(length)}일\n토·일요일 ${number(weekends)}일 · 평일 공휴일 ${number(holidays)}일\n기간: ${start} ~ ${end} (시작일·종료일 포함)`;
  },
  'world-time': () => extra.worldTime(fields.reference.value, fields.time.value).map(([city, time, dayChange]) =>
    `${city} · ${time}${dayChange < 0 ? ' (서울 기준 전날)' : dayChange > 0 ? ' (서울 기준 다음 날)' : ''}`).join('\n'),
  'lunar-calendar'() {
    if (fields.mode.value === 'lunar') {
      return `양력 ${lunarToSolar(fields.year.valueAsNumber, fields.month.valueAsNumber, fields.day.valueAsNumber, fields.leap.checked)}`;
    }
    const { year, month, day, leap } = solarToLunar(fields.solar.value);
    return `음력 ${year}년 ${leap ? '윤' : ''}${month}월 ${day}일`;
  },
  'deposit-interest'() {
    const product = fields.product.value;
    const taxType = fields.taxType.value;
    const { principal, grossInterest, incomeTax, localTax, ruralTax, tax, taxRate, netInterest, totalPayout } = extra.depositInterest({
      product,
      amount: fields.amount.valueAsNumber,
      months: fields.months.valueAsNumber,
      rate: fields.rate.valueAsNumber,
      compounding: fields.compounding.value,
      taxType,
    });
    const taxDetail = taxType === 'normal'
      ? `소득세 ${number(incomeTax)}원 + 지방소득세 ${number(localTax)}원`
      : taxType === 'coop-14' ? `농어촌특별세 ${number(ruralTax)}원`
        : taxType === 'coop-5' ? `소득세 ${number(incomeTax)}원` : '세금 없음';
    return [
      `${product === 'deposit' ? '예치 원금' : '총 납입 원금'}: ${number(principal)}원`,
      `세전 이자: ${number(grossInterest)}원`,
      `이자 과세 (${taxRate}%): ${number(tax)}원 (${taxDetail})`,
      `세후 이자: ${number(netInterest)}원`,
      `만기 예상 수령액: ${number(totalPayout)}원`,
    ].join('\n');
  },
  'loan-interest'() {
    const method = fields.method.value;
    const graceMonths = method === 'bullet' ? 0 : fields.graceMonths.valueAsNumber;
    const res = extra.loanInterest({
      principal: fields.principal.valueAsNumber,
      months: fields.months.valueAsNumber,
      rate: fields.rate.valueAsNumber,
      method,
      graceMonths,
    });
    const methodName = method === 'equal-payment' ? '원리금균등분할상환'
      : method === 'equal-principal' ? '원금균등분할상환' : '만기일시상환';
    const lines = [`상환 방식: ${methodName} (${res.months}개월${res.graceMonths > 0 ? `, 거치 ${res.graceMonths}개월` : ''})`];
    if (res.graceMonths > 0) lines.push(`거치 기간 월 이자: ${number(res.graceMonthlyInterest)}원`);
    if (method === 'equal-payment') {
      lines.push(`월 상환액 (원금+이자): ${number(res.firstPayment)}원${res.lastPayment !== res.firstPayment ? ` (마지막 회차 ${number(res.lastPayment)}원)` : ''}`);
    } else if (method === 'equal-principal') {
      lines.push(`첫 상환 월 납입액: ${number(res.firstPayment)}원 (마지막 회차 ${number(res.lastPayment)}원)`);
    } else {
      lines.push(`월 이자: ${number(res.monthlyInterest)}원 (만기 회차 ${number(res.lastPayment)}원)`);
    }
    lines.push(`총 대출 이자: ${number(res.totalInterest)}원`);
    lines.push(`총 상환 금액: ${number(res.totalPayment)}원`);
    lines.push(`방식별 총이자 비교 — 원리금균등 ${number(res.comparison.equalPaymentInterest)}원 · 원금균등 ${number(res.comparison.equalPrincipalInterest)}원 · 만기일시 ${number(res.comparison.bulletInterest)}원`);
    if (res.rate > 20) lines.push('참고: 이자제한법상 법정 최고이자율(연 20%)을 초과한 금리입니다.');
    return lines.join('\n');
  },
  'stress-dsr'() {
    const res = extra.stressDsr({
      income: fields.income.valueAsNumber,
      existingAnnual: fields.existingAnnual.valueAsNumber,
      principal: fields.principal.valueAsNumber,
      months: fields.months.valueAsNumber,
      rate: fields.rate.valueAsNumber,
      region: fields.region.value,
    });
    return [
      `DSR (비교용): ${res.dsr.toFixed(2)}%`,
      `스트레스 DSR (비교용): ${res.stressedDsr.toFixed(2)}%`,
      `스트레스 가산 금리: +${res.stressRate.toFixed(2)}%p (산정 금리 ${res.stressedRate.toFixed(2)}%)`,
      `신규 대출 연간 원리금: ${number(Math.round(res.annual))}원 (스트레스 적용 ${number(Math.round(res.stressedAnnual))}원)`,
    ].join('\n');
  },
  'car-tax'() {
    const vehicleType = fields.vehicleType.value;
    const res = extra.carTax({
      vehicleType,
      usage: fields.usage.value,
      displacement: vehicleType === 'electric' ? 0 : fields.displacement.valueAsNumber,
      regYear: fields.regYear.valueAsNumber,
      regHalf: fields.regHalf.value,
      taxYear: Number(fields.taxYear.value),
      prepayment: fields.prepayment.value,
    });
    const prepayNames = { jan: '1월 연납', mar: '3월 연납', jun: '6월 연납', sep: '9월 연납' };
    const typeSummary = res.vehicleType === 'electric'
      ? `${res.usage === 'private' ? '비영업용' : '영업용'} 전기·태양열·알코올 승용차 (정액 연 ${number(res.annualBase)}원)`
      : `${res.usage === 'private' ? '비영업용' : '영업용'} 승용차 ${number(res.displacement)}cc (cc당 ${number(res.unitRate)}원)`;
    const reductionSummary = res.vehicleType === 'engine' && res.usage === 'private'
      ? (res.firstReductionPercent === res.secondReductionPercent
        ? `차령 경감: ${res.firstReductionPercent}% (${res.secondAge}년차)`
        : `차령 경감: 1기분 ${res.firstReductionPercent}% (${res.firstAge}년차) · 2기분 ${res.secondReductionPercent}% (${res.secondAge}년차)`)
      : '차령 경감: 미적용 (영업용·전기차)';
    const lines = [
      `${res.taxYear}년 ${typeSummary}`,
      reductionSummary,
      `정기 납부 연세액 합계: ${number(res.annualTotal)}원 (자동차세 ${number(res.annualBase)}원 + 지방교육세 ${number(res.annualEdu)}원)`,
      `1기분 (6월): ${number(res.firstHalfTotal)}원 · 2기분 (12월): ${number(res.secondHalfTotal)}원`,
    ];
    if (res.selectedPrepayment) {
      const label = prepayNames[res.prepayment];
      const sp = res.selectedPrepayment;
      if (res.prepayment === 'sep') {
        lines.push(`${label} 예상 납부액 (2기분): ${number(sp.due)}원 (연간 합계 ${number(sp.annualSum)}원, 정기 대비 ${number(sp.savings)}원 절감)`);
      } else {
        lines.push(`${label} 예상 납부액: ${number(sp.due)}원 (본세 ${number(sp.base)}원 + 교육세 ${number(sp.edu)}원, 정기 대비 ${number(sp.savings)}원 절감)`);
      }
    }
    lines.push(
      `연납 시기별 연간 합계 — 1월 ${number(res.prepayments.jan.annualSum)}원(-${number(res.prepayments.jan.savings)}원) · 3월 ${number(res.prepayments.mar.annualSum)}원(-${number(res.prepayments.mar.savings)}원) · 6월 ${number(res.prepayments.jun.annualSum)}원(-${number(res.prepayments.jun.savings)}원) · 9월 ${number(res.prepayments.sep.annualSum)}원(-${number(res.prepayments.sep.savings)}원)`,
    );
    if (res.smallTaxLumpSum) {
      lines.push('참고: 자동차세 본세 연세액이 10만 원 이하이므로 6월 제1기분에 연세액 전액이 일괄 부과될 수 있습니다(지방세법 제128조 제4항).');
    }
    lines.push('주의: 연간 보유 기준 비교액입니다. 당해 연도 신규등록·소유권 이전·말소등록에 따른 일할계산(지방세법 제130조·시행령 제126조)은 반영하지 않습니다.');
    return lines.join('\n');
  },
  'electricity-bill'() {
    const res = extra.electricityBill({
      voltage: fields.voltage.value,
      season: fields.season.value,
      usage: fields.usage.valueAsNumber,
    });
    const voltageLabel = res.voltage === 'low' ? '주택용(저압)' : '주택용(고압)';
    const otherLabel = res.otherVoltage === 'low' ? '주택용(저압)' : '주택용(고압)';
    const seasonNames = { other: '기타 계절', summer: '하계 (7~8월)', winter: '동계 (12~2월)' };
    const lines = [
      `${voltageLabel} · ${seasonNames[res.season]} · ${number(res.usage)}kWh (누진 ${res.tier}단계)`,
      `예상 청구금액: ${number(res.total)}원 (10원 미만 절사 · TV수신료 별도)`,
      `전기요금계: ${number(res.subtotal)}원 (기본요금 ${number(res.baseFee)}원 + 전력량요금 ${number(res.energyCharge)}원 + 기후환경요금 ${number(res.climateFee)}원 + 연료비조정요금 ${number(res.fuelFee)}원)`,
      `부가가치세(10%): ${number(res.vat)}원 · 전력산업기반기금(2.7%): ${number(res.fund)}원`,
    ];
    if (res.nextTierAt !== null) {
      const headroom = res.nextTierRemaining === 0 ? '현재 구간의 상한에 도달했습니다.' :
        `현재 구간에서 ${number(res.nextTierRemaining)}kWh 더 사용할 수 있습니다.`;
      lines.push(`${headroom} ${number(res.nextTierAt + 1)}kWh부터 ${res.tier + 1}단계입니다.`);
    } else if (res.superUserUsage > 0) {
      lines.push(`슈퍼유저 요금 적용: 1,000kWh 초과분 ${number(res.superUserUsage)}kWh`);
    } else {
      lines.push('현재 최고 누진 구간(3단계) 적용 중입니다.');
    }
    lines.push(`같은 사용량 비교: ${otherLabel} 예상 청구금액 ${number(res.otherVoltageTotal)}원`);
    return lines.join('\n');
  },
  'energy-requirement'() {
    const res = extra.energyRequirement({
      sex: fields.sex.value,
      age: fields.age.valueAsNumber,
      height: fields.height.valueAsNumber,
      weight: fields.weight.valueAsNumber,
      activity: fields.activity.value,
    });
    const names = { sedentary: '비활동적', low: '저활동적', active: '활동적', veryActive: '매우 활동적' };
    return [
      `하루 필요 칼로리(에너지필요추정량): ${number(res.eer)}kcal (${names[fields.activity.value]}, 신체활동계수 ${res.pa.toFixed(2)})`,
      `기초대사량: ${number(res.bee)}kcal/일`,
      `활동 수준별: ${Object.entries(res.byActivity).map(([level, kcal]) => `${names[level]} ${number(kcal)}kcal`).join(' · ')}`,
    ].join('\n');
  },
  bmi() {
    const { value, category } = extra.bmi(fields.height.valueAsNumber, fields.weight.valueAsNumber);
    return `BMI ${value.toFixed(2)} · ${category} (한국 성인 기준)`;
  },
  'unit-converter'() {
    const { value, unit } = extra.convertUnit(fields.value.valueAsNumber, fields.pair.value);
    return `${number(value)} ${unit}`;
  },
  percentage() {
    const value = extra.percentage(fields.first.valueAsNumber, fields.second.valueAsNumber, fields.mode.value);
    return `${number(value)}${fields.mode.value === 'discount' ? '원' : '%'}`;
  },
  'split-bill'() {
    const people = fields.people.valueAsNumber;
    const { base, extra: remainder } = extra.splitBill(fields.total.valueAsNumber, people);
    return remainder ? `${number(people - remainder)}명: ${number(base)}원\n${number(remainder)}명: ${number(base + 1)}원` : `1인당 ${number(base)}원`;
  },
  'random-picker': () => extra.drawNames(fields.text.value, fields.count.valueAsNumber).join('\n'),
  'json-formatter'() {
    try {
      return extra.formatJSON(fields.text.value, fields.mode.value === 'pretty');
    } catch {
      throw new Error('올바른 JSON을 입력하세요. 따옴표, 쉼표 및 괄호를 확인해 주세요.');
    }
  },
  'text-encoding'() {
    try {
      return extra.encodeText(fields.text.value, fields.mode.value);
    } catch {
      throw new Error('선택한 형식의 올바른 UTF-8 Base64 또는 URL 구성요소인지 확인해 주세요.');
    }
  },
  'password-generator': () => extra.randomPassword(fields.namedItem('length').valueAsNumber, fields.symbols.checked),
  'color-converter'() {
    const { hex, rgb } = extra.colorCode(fields.text.value);
    const ctx = preview.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, preview.width, preview.height);
    preview.hidden = false;
    return `${hex} · rgb(${rgb.join(', ')})`;
  },
};

function clearImage() {
  revision++;
  if (imageURL) URL.revokeObjectURL(imageURL);
  imageURL = undefined;
  download.removeAttribute('href');
  download.hidden = true;
  result.value = '';
}

function offerDownload(blob, filename) {
  imageURL = URL.createObjectURL(blob);
  download.href = imageURL;
  download.download = filename;
  download.hidden = false;
}

async function resizeImage() {
  clearImage();
  const current = revision;
  const file = fields.file.files[0];
  const heic = file && (/^image\/hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name));
  if (!file || (!heic && !/^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(file.type))) throw new Error('지원하는 이미지 파일을 선택해 주세요.');
  if (file.size > 50_000_000) throw new Error('50MB 이하의 이미지를 선택해 주세요.');
  const type = fields.format.value;
  const quality = fields.quality.valueAsNumber / 100;
  const bound = fields.bound.valueAsNumber;
  result.value = '이미지를 변환하는 중입니다.';
  try {
    let bitmap;
    try {
      if (heic) {
        const { default: decode } = await import('./utility-vendor/heic-decode-1.0.0.mjs');
        bitmap = await createImageBitmap(await decode(await file.arrayBuffer()));
      } else bitmap = await createImageBitmap(file);
    } catch {
      throw new Error('이미지를 열 수 없습니다. 파일이 손상되었거나 지원하지 않는 형식입니다.');
    }
    const canvas = document.createElement('canvas');
    try {
      if (revision !== current) return;
      const { width, height } = fitImage(bitmap.width, bitmap.height, bound);
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (type === 'image/jpeg') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(bitmap, 0, 0, width, height);
    } finally {
      bitmap.close();
    }
    const { width, height } = canvas;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
    if (revision !== current) return;
    if (blob?.type !== type) throw new Error('이 브라우저는 선택한 저장 형식을 지원하지 않습니다.');
    offerDownload(blob, `image-${width}x${height}.${type === 'image/jpeg' ? 'jpg' : type.split('/')[1]}`);
    result.value = `${number(width)} × ${number(height)}px · ${number(blob.size)}바이트 (원본 ${number(file.size)}바이트)`;
  } catch (error) {
    if (revision === current) throw error;
  }
}

function paintPassport() {
  preview.hidden = true;
  if (!bitmap) return;
  const custom = fields.format.value === 'custom';
  if (custom && (!fields.width.validity.valid || !fields.height.validity.valid)) return;
  const size = custom ? [fields.width.valueAsNumber, fields.height.valueAsNumber] : passportSize;
  [preview.width, preview.height] = size;
  const { x, y, w, h } = cropWindow(bitmap.width, bitmap.height, fields.zoom.valueAsNumber, fields.x.valueAsNumber / 100, fields.y.valueAsNumber / 100, size);
  const ctx = preview.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, preview.width, preview.height);
  ctx.drawImage(bitmap, x, y, w, h, 0, 0, preview.width, preview.height);
  preview.hidden = false;
}

async function loadPassport() {
  const current = ++photoRevision;
  bitmap?.close();
  bitmap = undefined;
  preview.hidden = true;
  const file = fields.file.files[0];
  if (!file) return;
  if (file.size > 50_000_000) throw new Error('50MB 이하의 사진을 선택해 주세요.');
  const next = await createImageBitmap(file);
  if (current !== photoRevision) next.close();
  else {
    bitmap = next;
    paintPassport();
  }
}

const canvasBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

async function fileTool() {
  clearImage();
  const current = revision;
  result.value = '처리 중입니다.';
  try {
    if (tool === 'passport-photo') {
      if (!bitmap || preview.hidden) throw new Error('사진을 먼저 선택하고 미리보기를 확인해 주세요.');
      const { width, height } = preview;
      const passport = fields.format.value === 'passport';
      let blob;
      for (const quality of [0.9, 0.75, 0.6]) {
        blob = await canvasBlob(preview, 'image/jpeg', quality);
        if (revision !== current) return;
        if (blob?.type === 'image/jpeg' && (!passport || blob.size <= 500_000)) break;
      }
      if (blob?.type !== 'image/jpeg') throw new Error('JPG를 만들 수 없습니다.');
      if (passport && blob.size > 500_000) throw new Error('500KB 이하 JPG를 만들 수 없습니다.');
      offerDownload(blob, `${passport ? 'passport' : 'id-photo'}-${width}x${height}.jpg`);
      result.value = `${width} × ${height}px · ${number(blob.size)}바이트`;
    } else if (tool === 'qr-generator') {
      preview.hidden = true;
      const canvas = document.createElement('canvas');
      await drawQR(canvas, fields.text.value);
      const blob = await canvasBlob(canvas, 'image/png');
      if (revision !== current) return;
      if (!blob) throw new Error('QR 이미지를 만들 수 없습니다.');
      preview.width = canvas.width;
      preview.height = canvas.height;
      preview.getContext('2d').drawImage(canvas, 0, 0);
      preview.hidden = false;
      offerDownload(blob, 'qr-code.png');
      result.value = 'QR 코드를 만들었습니다.';
    } else {
      const { blob, pages } = await makePDF(tool, Array.from(fields.file.files), fields.pages?.value);
      if (revision !== current) return;
      offerDownload(blob, `${tool}.pdf`);
      result.value = `${number(pages)}쪽 · ${number(blob.size)}바이트`;
    }
  } catch (error) {
    if (revision === current) throw error;
  }
}

function initTimeTool() {
  const find = (name) => form.querySelector(`[data-${name}]`);
  const timerDisplay = find('timer-display');
  const timerToggle = find('timer-toggle');
  const timerStatus = find('timer-status');
  const settings = form.querySelector('.time-setting');
  const initialTitle = document.title;
  const duration = () => extra.timerDuration({
    hours: fields.hours.value, minutes: fields.minutes.value, seconds: fields.seconds.value,
  });
  let remaining = 0;
  let deadline;
  let countdown;
  let audio;

  function unlockAudio() {
    try {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return;
      audio ??= new Audio();
      audio.resume().catch(() => {});
    } catch {}
  }

  function playAlarm() {
    if (audio?.state !== 'running') return;
    const start = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = 880;
    gain.gain.setValueAtTime(.15, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + .35);
    tone.connect(gain);
    gain.connect(audio.destination);
    tone.addEventListener('ended', () => { tone.disconnect(); gain.disconnect(); }, { once: true });
    tone.start(start);
    tone.stop(start + .36);
  }

  function showRemaining(active) {
    const time = extra.formatClock(remaining);
    timerDisplay.textContent = time;
    document.title = active ? `${time} · ${initialTitle}` : initialTitle;
  }

  function endTimer() {
    deadline = undefined;
    settings.disabled = false;
    timerToggle.textContent = '시작';
    showRemaining(false);
  }

  function updateTimer() {
    clearTimeout(countdown);
    if (deadline === undefined) return;
    remaining = Math.max(0, deadline - performance.now());
    if (remaining === 0) {
      endTimer();
      timerStatus.textContent = '타이머가 끝났습니다.';
      playAlarm();
    } else {
      showRemaining(true);
      countdown = setTimeout(updateTimer, remaining % 1000 || 1000);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (deadline !== undefined) {
      updateTimer();
      if (deadline === undefined) return;
      clearTimeout(countdown);
      deadline = undefined;
      timerToggle.textContent = '재개';
      timerStatus.textContent = '타이머를 일시정지했습니다.';
      return;
    }
    if (!remaining || !settings.disabled) {
      try { remaining = duration(); }
      catch (error) { errorMessage.textContent = error.message; return; }
    }
    errorMessage.textContent = '';
    timerStatus.textContent = '';
    unlockAudio();
    settings.disabled = true;
    timerToggle.textContent = '일시정지';
    deadline = performance.now() + remaining;
    updateTimer();
  });
  function previewTime() {
    timerStatus.textContent = '';
    errorMessage.textContent = '';
    try { remaining = duration(); } catch { remaining = 0; }
    showRemaining(false);
  }
  settings.addEventListener('input', previewTime);
  for (const preset of settings.querySelectorAll('[data-timer-preset]')) {
    preset.addEventListener('click', () => {
      fields.hours.value = fields.seconds.value = '0';
      fields.minutes.value = preset.dataset.timerPreset;
      previewTime();
    });
  }
  find('timer-reset').addEventListener('click', () => {
    clearTimeout(countdown);
    fields.hours.value = fields.minutes.value = fields.seconds.value = '0';
    previewTime();
    endTimer();
  });

  const stopwatchDisplay = find('stopwatch-display');
  const stopwatchToggle = find('stopwatch-toggle');
  const stopwatchStatus = find('stopwatch-status');
  const lap = find('stopwatch-lap');
  const copy = find('stopwatch-copy');
  const laps = form.querySelector('.time-laps');
  const records = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let startedAt;
  let stopwatchTick;
  let previousLap = 0;
  const elapsedTime = () => elapsed + (startedAt === undefined ? 0 : performance.now() - startedAt);
  const renderStopwatch = () => { stopwatchDisplay.textContent = extra.formatClock(elapsedTime(), true); };
  function updateStopwatch() {
    clearTimeout(stopwatchTick);
    renderStopwatch();
    if (startedAt !== undefined && !document.hidden) {
      stopwatchTick = setTimeout(updateStopwatch, reducedMotion.matches ? 100 : 16);
    }
  }
  stopwatchToggle.addEventListener('click', () => {
    if (startedAt === undefined) {
      startedAt = performance.now();
      stopwatchToggle.textContent = '정지';
      lap.disabled = false;
    } else {
      elapsed = elapsedTime();
      startedAt = undefined;
      stopwatchToggle.textContent = '재개';
      lap.disabled = true;
    }
    updateStopwatch();
  });
  lap.addEventListener('click', () => {
    const now = elapsedTime();
    const row = [records.length + 1, extra.formatClock(now - previousLap, true), extra.formatClock(now, true)];
    previousLap = now;
    records.push(row);
    const tr = laps.tBodies[0].insertRow();
    row.forEach((value) => { tr.insertCell().textContent = value; });
    laps.hidden = false;
    copy.disabled = false;
    stopwatchStatus.textContent = `${row[0]}번째 랩을 기록했습니다.`;
  });
  copy.addEventListener('click', async () => {
    const lastRecord = records.at(-1);
    if (!lastRecord) return;
    const text = ['회차\t구간 시간\t누적 시간', ...records.map((row) => row.join('\t'))].join('\n');
    try {
      await copyText(text);
      if (records.at(-1) === lastRecord) stopwatchStatus.textContent = '랩을 복사했습니다.';
    } catch {
      if (records.at(-1) === lastRecord) stopwatchStatus.textContent = '랩을 복사하지 못했습니다.';
    }
  });
  find('stopwatch-reset').addEventListener('click', () => {
    startedAt = undefined;
    elapsed = previousLap = records.length = 0;
    updateStopwatch();
    stopwatchToggle.textContent = '시작';
    lap.disabled = copy.disabled = laps.hidden = true;
    laps.tBodies[0].replaceChildren();
    stopwatchStatus.textContent = '';
  });
  document.addEventListener('visibilitychange', () => {
    updateTimer();
    updateStopwatch();
  });
}

async function submitUtility(event) {
  event.preventDefault();
  errorMessage.textContent = '';
  try {
    if (tool === 'image-resize') await resizeImage();
    else if (download) await fileTool();
    else result.value = calculate[tool]();
  } catch (error) {
    result.value = '';
    errorMessage.textContent = error.message;
  }
}

function resetUtility() {
  errorMessage.textContent = '';
  for (const field of dateFields) field.setCustomValidity('');
  if (download) {
    clearImage();
    photoRevision++;
    bitmap?.close();
    bitmap = undefined;
    if (preview) preview.hidden = true;
    form.querySelector('.utility-file-list')?.replaceChildren();
    updatePdfFileCount(0);
  }
  setTimeout(() => {
    if (tool === 'character-count') fields.preset.dispatchEvent(new Event('input', { bubbles: true }));
    else if (tool === 'deposit-interest') {
      fields.product.dispatchEvent(new Event('change'));
      result.value = calculate[tool]();
    } else if (tool === 'loan-interest') {
      fields.method.dispatchEvent(new Event('change'));
      result.value = calculate[tool]();
    } else if (tool === 'car-tax') {
      fields.vehicleType.dispatchEvent(new Event('change'));
      result.value = calculate[tool]();
    } else if (tool === 'electricity-bill') {
      result.value = calculate[tool]();
    } else if (tool === 'lunar-calendar') fields.mode.dispatchEvent(new Event('change'));
    else if (tool === 'passport-photo') fields.format.dispatchEvent(new Event('change'));
    else result.value = tool === 'area-converter' ? calculate[tool]() : '';
  });
}

function updatePdfFileCount(count) {
  const status = form.querySelector('[data-pdf-file-count]');
  if (status) status.textContent = `선택한 PDF: ${number(count)}개`;
}
if (tool !== 'timer-stopwatch') {
  form.addEventListener('submit', submitUtility);
  form.addEventListener('reset', resetUtility);
  form.addEventListener('input', () => { errorMessage.textContent = ''; });
}

if (tool === 'timer-stopwatch') {
  initTimeTool();
} else if (tool === 'lunar-calendar') {
  fields.mode.addEventListener('change', () => {
    for (const group of form.querySelectorAll('[data-calendar]')) {
      group.disabled = group.hidden = group.dataset.calendar !== fields.mode.value;
    }
    result.value = '';
  });
} else if (tool === 'character-count') {
  form.addEventListener('input', () => {
    fields.target.disabled = fields.preset.value !== 'custom';
    result.value = calculate[tool]();
  });
  result.value = calculate[tool]();
} else if (download) {
  form.addEventListener('input', clearImage);
  if (tool === 'qr-generator') fields.text.addEventListener('input', () => { preview.hidden = true; });
  if (tool === 'passport-photo') {
    const custom = form.querySelector('[data-custom-photo]');
    fields.format.addEventListener('change', () => {
      custom.hidden = custom.disabled = fields.format.value !== 'custom';
      paintPassport();
    });
    fields.file.addEventListener('change', () => { loadPassport().catch((error) => {
      errorMessage.textContent = error.name === 'Error' ? error.message : '사진을 열지 못했습니다. 파일 형식과 크기를 확인해 주세요.';
    }); });
    for (const key of ['x', 'y', 'zoom', 'width', 'height']) fields[key].addEventListener('input', paintPassport);
  }
  const list = form.querySelector('.utility-file-list');
  if (list) fields.file.addEventListener('change', () => {
    const { files } = fields.file;
    list.replaceChildren(...Array.from(files, (file) => {
      const item = document.createElement('li');
      item.textContent = file.name;
      return item;
    }));
    updatePdfFileCount(files.length);
  });
} else if (tool === 'deposit-interest') {
  const amountLabel = form.querySelector('[data-amount-label]');
  const syncProduct = () => {
    if (amountLabel) amountLabel.textContent = fields.product.value === 'savings' ? '월 납입액 (원)' : '예치 원금 (원)';
  };
  fields.product.addEventListener('change', syncProduct);
  syncProduct();
  result.value = calculate[tool]();
} else if (tool === 'loan-interest') {
  const syncMethod = () => {
    const bullet = fields.method.value === 'bullet';
    if (bullet) fields.graceMonths.value = '0';
    fields.graceMonths.disabled = bullet;
  };
  fields.method.addEventListener('change', syncMethod);
  syncMethod();
  result.value = calculate[tool]();
} else if (tool === 'car-tax') {
  const syncVehicle = () => {
    const electric = fields.vehicleType.value === 'electric';
    fields.displacement.disabled = electric;
  };
  const clearResult = () => { result.value = ''; };
  form.addEventListener('input', clearResult);
  form.addEventListener('invalid', clearResult, true);
  fields.vehicleType.addEventListener('change', syncVehicle);
  syncVehicle();
  result.value = calculate[tool]();
} else if (tool === 'stress-dsr' || tool === 'electricity-bill' || tool === 'energy-requirement' || tool === 'text-compare' || tool === 'world-time') {
  const clearResult = () => { result.value = ''; };
  form.addEventListener('input', clearResult);
  form.addEventListener('invalid', clearResult, true);
  if (tool === 'world-time') form.addEventListener('invalid', (event) => {
    event.preventDefault();
    const field = event.target;
    if (field !== form.querySelector(':invalid')) return;
    errorMessage.textContent = `${field.labels[0].textContent.trim()}: ${field.validationMessage}`;
    field.focus();
  }, true);
  if (tool === 'electricity-bill' || tool === 'energy-requirement') result.value = calculate[tool]();
} else if (tool === 'area-converter') result.value = calculate[tool]();
