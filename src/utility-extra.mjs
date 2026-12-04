import { holidayCalendar } from './information.mjs';
import { dateRange, difference } from './utility.mjs';

export function timerDuration({ hours, minutes, seconds }) {
  const units = [[hours, 99, '시'], [minutes, 59, '분'], [seconds, 59, '초']];
  for (const [value, max, label] of units) {
    if (!/^\d+$/.test(value) || Number(value) > max) throw new Error(`${label} 칸에 0~${max} 사이의 정수를 입력하세요.`);
  }
  const duration = (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000;
  if (!duration) throw new Error('1초 이상을 설정하세요.');
  return duration;
}

export function formatClock(milliseconds, stopwatch = false) {
  const pad = (value) => String(value).padStart(2, '0');
  const total = stopwatch ? Math.floor(milliseconds / 1000) : Math.ceil(milliseconds / 1000);
  const time = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(pad).join(':');
  return stopwatch ? `${time}.${pad(Math.floor(milliseconds / 10) % 100)}` : time;
}

const lines = (text) => text.split(/\r\n?|\n/);

export function cleanText(text, { spaces, blank, unique, casing }) {
  let items = lines(text);
  if (spaces) items = items.map((line) => line.trim().replace(/[^\S\r\n]+/gu, ' '));
  if (blank) items = items.filter((line) => line.trim());
  if (casing === 'upper') items = items.map((line) => line.toUpperCase());
  if (casing === 'lower') items = items.map((line) => line.toLowerCase());
  return (unique ? [...new Set(items)] : items).join('\n');
}

export function compareLines(first, second) {
  const a = lines(first);
  const b = lines(second);
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [i + 1, a[i], b[i]])
    .filter(([, left, right]) => left !== right);
}

export function workdays(start, end) {
  const length = difference(start, end) + 1;
  if (length < 1) throw new Error('종료일이 시작일보다 빠릅니다.');
  if (start < '2026-01-01' || end > '2027-12-31') throw new Error('공식 달력 자료가 있는 2026~2027년만 계산합니다.');
  const dates = new Set([2026, 2027].flatMap((year) => holidayCalendar(year).holidays.map(({ date }) => date)));
  let weekends = 0;
  let holidays = 0;
  const current = new Date(start + 'T00:00:00Z');
  for (let i = 0; i < length; i++, current.setUTCDate(current.getUTCDate() + 1)) {
    const weekday = current.getUTCDay();
    if (weekday === 0 || weekday === 6) weekends++;
    else if (dates.has(current.toISOString().slice(0, 10))) holidays++;
  }
  return { work: length - weekends - holidays, weekends, holidays, length };
}

export const worldCities = [
  ['서울', 'Asia/Seoul'], ['도쿄', 'Asia/Tokyo'], ['싱가포르', 'Asia/Singapore'], ['런던', 'Europe/London'],
  ['파리', 'Europe/Paris'], ['뉴욕', 'America/New_York'], ['로스앤젤레스', 'America/Los_Angeles'], ['시드니', 'Australia/Sydney'],
];

export const worldTimeRange = ['1989-01-01', dateRange[1]];

export function worldTime(date, time) {
  difference(date, date);
  if (date < worldTimeRange[0]) throw new Error('서울 시각에 UTC+9를 적용하는 1989년 이후 날짜만 계산합니다.');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('시각을 정확히 입력해 주세요.');
  const instant = new Date(date + 'T' + time + ':00+09:00');
  const seoulDay = Number(date.replaceAll('-', ''));
  return worldCities.map(([city, timeZone]) => {
    const parts = new Intl.DateTimeFormat('ko-KR', {
      timeZone, dateStyle: 'medium', timeStyle: 'short', hourCycle: 'h23',
    }).formatToParts(instant);
    const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const localDay = Number(year) * 10000 + Number(month) * 100 + Number(day);
    return [city, parts.map(({ value }) => value).join(''), Math.sign(localDay - seoulDay)];
  });
}

export function bmi(cm, kg) {
  if (!(cm > 0 && kg > 0) || !Number.isFinite(cm + kg)) throw new Error('키와 체중을 각각 0보다 큰 수로 입력해 주세요.');
  const value = kg / (cm / 100) ** 2;
  return { value, category: [[18.5, '저체중'], [23, '정상'], [25, '비만 전단계'], [30, '1단계 비만'],
    [35, '2단계 비만'], [Infinity, '3단계 비만']].find(([limit]) => value < limit)[1] };
}

export const unitPairs = {
  'cm-in': ['인치', (n) => n / 2.54], 'in-cm': ['cm', (n) => n * 2.54],
  'kg-lb': ['lb', (n) => n / 0.45359237], 'lb-kg': ['kg', (n) => n * 0.45359237],
  'c-f': ['°F', (n) => n * 9 / 5 + 32], 'f-c': ['°C', (n) => (n - 32) * 5 / 9],
};

export function convertUnit(value, pair) {
  const [unit, convert] = unitPairs[pair];
  return { value: convert(value), unit };
}

export function percentage(first, second, mode) {
  if (mode === 'discount') {
    if (second > 100) throw new Error('할인율은 100% 이하여야 합니다.');
    return first * (100 - second) / 100;
  }
  if (!first) throw new Error('기준값은 0보다 커야 합니다.');
  return (mode === 'change' ? second - first : second) * 100 / first;
}

export function splitBill(total, people) {
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(people) || people < 1) throw new Error('총액과 인원을 정수로 입력해 주세요.');
  return { base: Math.floor(total / people), extra: total % people };
}

export function depositInterest({ product, amount, months, rate, compounding, taxType }) {
  if (!['deposit', 'savings'].includes(product)) throw new Error('상품 유형을 선택해 주세요.');
  if (!['simple', 'monthly'].includes(compounding)) throw new Error('이자 계산 방식을 선택해 주세요.');
  if (!['normal', 'tax-free', 'coop-14', 'coop-5'].includes(taxType)) throw new Error('과세 구분을 선택해 주세요.');
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 1_000_000_000_000) {
    throw new Error('원금 또는 월 납입액은 1원~1조 원 사이의 정수로 입력해 주세요.');
  }
  if (!Number.isSafeInteger(months) || months < 1 || months > 600) {
    throw new Error('기간은 1~600개월 사이의 정수로 입력해 주세요.');
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error('연 이자율은 0~100% 사이의 숫자로 입력해 주세요.');
  }
  const principal = product === 'deposit' ? amount : amount * months;
  const annualRate = rate / 100;
  const monthlyRate = annualRate / 12;
  let rawGross = 0;
  if (product === 'deposit') {
    rawGross = compounding === 'simple'
      ? amount * annualRate * (months / 12)
      : amount * ((1 + monthlyRate) ** months - 1);
  } else {
    rawGross = compounding === 'simple'
      ? amount * annualRate * (months * (months + 1) / 24)
      : monthlyRate === 0 ? 0 : amount * (1 + monthlyRate) * (((1 + monthlyRate) ** months - 1) / monthlyRate) - principal;
  }
  const grossInterest = Math.floor(rawGross + 1e-9);
  const floor10 = (value) => Math.floor((value + 1e-9) / 10) * 10;
  let incomeTax = 0;
  let localTax = 0;
  let ruralTax = 0;
  let taxRate = 0;
  if (taxType === 'normal') {
    incomeTax = floor10(grossInterest * 0.14);
    localTax = floor10(incomeTax * 0.1);
    taxRate = 15.4;
  } else if (taxType === 'coop-14') {
    ruralTax = floor10(grossInterest * 0.014);
    taxRate = 1.4;
  } else if (taxType === 'coop-5') {
    incomeTax = floor10(grossInterest * 0.05);
    taxRate = 5;
  }
  const tax = incomeTax + localTax + ruralTax;
  const netInterest = grossInterest - tax;
  return { principal, grossInterest, incomeTax, localTax, ruralTax, tax, taxRate, netInterest, totalPayout: principal + netInterest };
}

function simulateLoan(principal, months, monthlyRate, method, graceMonths) {
  const graceMonthlyInterest = Math.round(principal * monthlyRate);
  if (method === 'bullet') {
    const totalInterest = graceMonthlyInterest * months;
    return {
      graceMonthlyInterest: 0,
      firstPayment: months === 1 ? principal + graceMonthlyInterest : graceMonthlyInterest,
      lastPayment: principal + graceMonthlyInterest,
      monthlyInterest: graceMonthlyInterest,
      totalInterest,
      totalPayment: principal + totalInterest,
    };
  }
  const repayMonths = months - graceMonths;
  let remaining = principal;
  let totalInterest = graceMonthlyInterest * graceMonths;
  let firstPayment = 0;
  let lastPayment = 0;
  if (method === 'equal-payment') {
    const basePayment = monthlyRate === 0
      ? principal / repayMonths
      : principal * (monthlyRate * (1 + monthlyRate) ** repayMonths) / ((1 + monthlyRate) ** repayMonths - 1);
    for (let i = 1; i <= repayMonths; i++) {
      const interest = Math.round(remaining * monthlyRate);
      let principalPart;
      let payment;
      if (i === repayMonths) {
        principalPart = remaining;
        payment = principalPart + interest;
      } else {
        payment = Math.round(basePayment);
        principalPart = Math.min(remaining, Math.max(0, payment - interest));
        payment = principalPart + interest;
      }
      remaining -= principalPart;
      totalInterest += interest;
      if (i === 1) firstPayment = payment;
      if (i === repayMonths) lastPayment = payment;
    }
    return {
      graceMonthlyInterest,
      monthlyPayment: Math.round(basePayment),
      firstPayment,
      lastPayment,
      totalInterest,
      totalPayment: principal + totalInterest,
    };
  }
  const basePrincipal = Math.floor(principal / repayMonths);
  for (let i = 1; i <= repayMonths; i++) {
    const interest = Math.round(remaining * monthlyRate);
    const principalPart = i === repayMonths ? remaining : basePrincipal;
    const payment = principalPart + interest;
    remaining -= principalPart;
    totalInterest += interest;
    if (i === 1) firstPayment = payment;
    if (i === repayMonths) lastPayment = payment;
  }
  return {
    graceMonthlyInterest,
    monthlyPrincipal: basePrincipal,
    firstPayment,
    lastPayment,
    totalInterest,
    totalPayment: principal + totalInterest,
  };
}

export function loanInterest({ principal, months, rate, method, graceMonths = 0 }) {
  if (!['equal-payment', 'equal-principal', 'bullet'].includes(method)) throw new Error('상환 방식을 선택해 주세요.');
  if (!Number.isSafeInteger(principal) || principal < 1 || principal > 1_000_000_000_000) {
    throw new Error('대출 원금은 1원~1조 원 사이의 정수로 입력해 주세요.');
  }
  if (!Number.isSafeInteger(months) || months < 1 || months > 600) {
    throw new Error('대출 기간은 1~600개월 사이의 정수로 입력해 주세요.');
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error('연 이자율은 0~100% 사이의 숫자로 입력해 주세요.');
  }
  if (!Number.isSafeInteger(graceMonths) || graceMonths < 0 || graceMonths >= months) {
    throw new Error('거치 기간은 0개월 이상, 대출 기간보다 작은 정수로 입력해 주세요.');
  }
  if (method === 'bullet' && graceMonths > 0) {
    throw new Error('만기일시상환은 전체 기간 이자만 납부하므로 거치 기간을 0개월로 입력해 주세요.');
  }
  const monthlyRate = (rate / 100) / 12;
  const result = simulateLoan(principal, months, monthlyRate, method, graceMonths);
  const comparison = {
    equalPaymentInterest: simulateLoan(principal, months, monthlyRate, 'equal-payment', method === 'bullet' ? 0 : graceMonths).totalInterest,
    equalPrincipalInterest: simulateLoan(principal, months, monthlyRate, 'equal-principal', method === 'bullet' ? 0 : graceMonths).totalInterest,
    bulletInterest: simulateLoan(principal, months, monthlyRate, 'bullet', 0).totalInterest,
  };
  return { method, principal, months, graceMonths, rate, ...result, comparison };
}

export function stressDsr({ income, existingAnnual, principal, months, rate, region }) {
  if (!Number.isSafeInteger(income) || income < 1 || income > 1e12) throw new Error('연 소득은 1원~1조 원 사이의 정수로 입력해 주세요.');
  if (!Number.isSafeInteger(existingAnnual) || existingAnnual < 0 || existingAnnual > 1e12) throw new Error('기존 대출 연간 원리금은 0원~1조 원 사이의 정수로 입력해 주세요.');
  if (!Number.isSafeInteger(principal) || principal < 1 || principal > 1e12) throw new Error('신규 대출 원금은 1원~1조 원 사이의 정수로 입력해 주세요.');
  if (!Number.isSafeInteger(months) || months < 12 || months > 600) throw new Error('대출 기간은 12~600개월 사이의 정수로 입력해 주세요.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 20) throw new Error('적용 연 금리는 0~20% 사이의 숫자로 입력해 주세요.');
  if (!['capital-or-regulated', 'other'].includes(region)) throw new Error('담보 주택의 지역을 선택해 주세요.');
  const stressRate = region === 'capital-or-regulated' ? 3 : 1.5 * 0.5;
  const annualPayment = (annualRate) => {
    const monthlyRate = annualRate / 1200;
    return 12 * (monthlyRate === 0
      ? principal / months
      : principal * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate))));
  };
  const annual = annualPayment(rate);
  const stressedAnnual = annualPayment(rate + stressRate);
  return {
    stressRate, stressedRate: rate + stressRate, annual, stressedAnnual,
    dsr: (existingAnnual + annual) / income * 100,
    stressedDsr: (existingAnnual + stressedAnnual) / income * 100,
  };
}

const floor10 = (value) => Math.floor((value + 1e-9) / 10) * 10;
const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export function carTax({ vehicleType, usage, displacement = 0, regYear, regHalf, taxYear = 2026, prepayment = 'none' }) {
  if (!['engine', 'electric'].includes(vehicleType)) throw new Error('차량 유형을 선택해 주세요.');
  if (!['private', 'commercial'].includes(usage)) throw new Error('용도 구분을 선택해 주세요.');
  if (!['first', 'second'].includes(regHalf)) throw new Error('최초 등록 반기를 선택해 주세요.');
  if (!['none', 'jan', 'mar', 'jun', 'sep'].includes(prepayment)) throw new Error('납부 방식을 선택해 주세요.');
  if (!Number.isSafeInteger(taxYear) || taxYear < 2026 || taxYear > 2027) {
    throw new Error('과세 연도는 2026~2027년 중에서 선택해 주세요.');
  }
  if (!Number.isSafeInteger(regYear) || regYear < 1980 || regYear > taxYear) {
    throw new Error(`최초 등록 연도는 1980~${taxYear}년 사이의 정수로 입력해 주세요.`);
  }
  if (vehicleType === 'engine' && (!Number.isSafeInteger(displacement) || displacement < 1 || displacement > 20_000)) {
    throw new Error('배기량은 1~20,000cc 사이의 정수로 입력해 주세요.');
  }

  let unitRate = 0;
  let standardAnnual;
  if (vehicleType === 'electric') {
    standardAnnual = usage === 'private' ? 100_000 : 20_000;
  } else if (usage === 'private') {
    unitRate = displacement <= 1000 ? 80 : displacement <= 1600 ? 140 : 200;
    standardAnnual = displacement * unitRate;
  } else {
    unitRate = displacement <= 1600 ? 18 : displacement <= 2500 ? 19 : 24;
    standardAnnual = displacement * unitRate;
  }

  const rawAge1 = regHalf === 'first' ? taxYear - regYear + 1 : taxYear - regYear;
  const rawAge2 = taxYear - regYear + 1;
  const applyAgeReduction = vehicleType === 'engine' && usage === 'private';
  const reductionFor = (age) => (applyAgeReduction ? (Math.min(12, Math.max(2, age)) - 2) * 0.05 : 0);
  const firstReduction = reductionFor(rawAge1);
  const secondReduction = reductionFor(rawAge2);

  const firstHalfBase = floor10((standardAnnual / 2) * (1 - firstReduction));
  const secondHalfBase = floor10((standardAnnual / 2) * (1 - secondReduction));
  const annualBase = firstHalfBase + secondHalfBase;

  const eduRate = usage === 'private' ? 0.3 : 0;
  const firstHalfEdu = floor10(firstHalfBase * eduRate);
  const secondHalfEdu = floor10(secondHalfBase * eduRate);
  const firstHalfTotal = firstHalfBase + firstHalfEdu;
  const secondHalfTotal = secondHalfBase + secondHalfEdu;
  const annualEdu = firstHalfEdu + secondHalfEdu;
  const annualTotal = annualBase + annualEdu;

  const prepayRate = 0.05;
  const daysInYear = isLeapYear(taxYear) ? 366 : 365;
  const janDays = isLeapYear(taxYear) ? 335 : 334;
  const marDays = 275;

  const calcPrepay = (mode) => {
    if (mode === 'jan') {
      const base = floor10(annualBase - annualBase * (janDays / daysInYear) * prepayRate);
      const edu = floor10(base * eduRate);
      const due = base + edu;
      return { due, annualSum: due, base, edu, savings: annualTotal - due };
    }
    if (mode === 'mar') {
      const base = floor10(annualBase - annualBase * (marDays / daysInYear) * prepayRate);
      const edu = floor10(base * eduRate);
      const due = base + edu;
      return { due, annualSum: due, base, edu, savings: annualTotal - due };
    }
    if (mode === 'jun') {
      const discountedSecondBase = floor10(secondHalfBase * (1 - prepayRate));
      const base = firstHalfBase + discountedSecondBase;
      const edu = floor10(base * eduRate);
      const due = base + edu;
      return { due, annualSum: due, base, edu, savings: annualTotal - due };
    }
    const discountedSecondBase = floor10(secondHalfBase * (1 - (92 / 184) * prepayRate));
    const discountedSecondEdu = floor10(discountedSecondBase * eduRate);
    const due = discountedSecondBase + discountedSecondEdu;
    const annualSum = firstHalfTotal + due;
    return { due, annualSum, base: discountedSecondBase, edu: discountedSecondEdu, savings: annualTotal - annualSum };
  };

  const prepayments = {
    jan: calcPrepay('jan'),
    mar: calcPrepay('mar'),
    jun: calcPrepay('jun'),
    sep: calcPrepay('sep'),
  };

  return {
    vehicleType,
    usage,
    displacement: vehicleType === 'engine' ? displacement : 0,
    unitRate,
    regYear,
    regHalf,
    taxYear,
    prepayment,
    firstAge: Math.max(0, rawAge1),
    secondAge: Math.max(1, rawAge2),
    firstReductionPercent: Math.round(firstReduction * 100),
    secondReductionPercent: Math.round(secondReduction * 100),
    firstHalfBase,
    firstHalfEdu,
    firstHalfTotal,
    secondHalfBase,
    secondHalfEdu,
    secondHalfTotal,
    annualBase,
    annualEdu,
    annualTotal,
    smallTaxLumpSum: annualBase <= 100_000,
    selectedPrepayment: prepayment === 'none' ? null : prepayments[prepayment],
    prepayments,
  };
}

export function secureIndex(size, cryptoSource = globalThis.crypto) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 2 ** 32) throw new RangeError('지원하지 않는 범위입니다.');
  const slot = new Uint32Array(1);
  const bound = 2 ** 32 - (2 ** 32 % size);
  do cryptoSource.getRandomValues(slot); while (slot[0] >= bound);
  return slot[0] % size;
}

export function drawNames(text, count, random = secureIndex) {
  const items = [...new Set(lines(text).map((line) => line.trim()).filter(Boolean))];
  if (!Number.isSafeInteger(count) || count < 1 || count > items.length) throw new Error('당첨 인원은 1명 이상, 중복을 뺀 후보 수 이하로 입력해 주세요.');
  for (let i = 0; i < count; i++) {
    const j = i + random(items.length - i);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, count);
}

export function randomPassword(length, symbols, random = secureIndex) {
  if (!Number.isSafeInteger(length) || length < 8 || length > 128) throw new Error('비밀번호 길이를 8~128자로 입력해 주세요.');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' + (symbols ? '!@#$%^&*_-+=' : '');
  return Array.from({ length }, () => alphabet[random(alphabet.length)]).join('');
}

export function ladderDraw(people, choices, random = secureIndex) {
  const entries = (input) => lines(input).map((line) => line.trim()).filter(Boolean);
  const players = entries(people);
  const results = entries(choices);
  if (players.length < 2 || players.length > 8 || players.length !== results.length || new Set(players).size !== players.length) {
    throw new Error('서로 다른 참가자와 결과의 개수를 2~8개로 맞춰 주세요.');
  }
  const positions = players.map((_, index) => index);
  const target = positions.slice();
  for (let i = target.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [target[i], target[j]] = [target[j], target[i]];
  }
  const rungs = [];
  for (const [end, index] of target.entries()) {
    for (let from = positions.indexOf(index); from > end; from--) {
      [positions[from - 1], positions[from]] = [positions[from], positions[from - 1]];
      rungs.push(from - 1);
    }
  }
  const matches = positions.map((index, end) => ({ index, end, player: players[index], result: results[end] }))
    .sort((a, b) => a.index - b.index);
  return { rungs, matches };
}

export function encodeText(text, mode) {
  if (mode === 'url-encode') return encodeURIComponent(text);
  if (mode === 'url-decode') return decodeURIComponent(text);
  if (mode === 'base64-encode') return btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(atob(text), (char) => char.charCodeAt(0)));
}

export const formatJSON = (text, pretty) => JSON.stringify(JSON.parse(text), null, pretty ? 2 : 0);

export function colorCode(input) {
  const value = input.trim();
  let rgb;
  if (/^#?([\da-f]{3}|[\da-f]{6})$/i.test(value)) {
    let hex = value.replace('#', '');
    if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
    rgb = hex.match(/../g).map((part) => parseInt(part, 16));
  } else {
    const match = /^(?:rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)|(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3}))$/i.exec(value);
    if (match) rgb = (match[1] === undefined ? match.slice(4) : match.slice(1, 4)).map(Number);
  }
  if (!rgb || rgb.some((n) => n > 255)) throw new Error('예: #07764F 또는 rgb(7, 118, 79)');
  return { rgb, hex: '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase() };
}

const electricityRates = {
  low: { base: [910, 1_600, 7_300], energy: [120.0, 214.6, 307.3], superUser: 736.2 },
  high: { base: [730, 1_260, 6_060], energy: [105.0, 174.0, 242.3], superUser: 601.3 },
};

function computeElectricity(voltage, season, usage) {
  const rates = electricityRates[voltage];
  const [t1, t2] = season === 'summer' ? [300, 450] : [200, 400];
  const superSeason = season === 'summer' || season === 'winter';
  const tier = usage <= t1 ? 1 : usage <= t2 ? 2 : 3;
  const baseFee = rates.base[tier - 1];
  const u1 = Math.min(usage, t1);
  const u2 = Math.max(0, Math.min(usage, t2) - t1);
  const u3 = superSeason ? Math.max(0, Math.min(usage, 1_000) - t2) : Math.max(0, usage - t2);
  const uSuper = superSeason ? Math.max(0, usage - 1_000) : 0;
  const energyCharge = Math.floor(
    u1 * rates.energy[0] + u2 * rates.energy[1] + u3 * rates.energy[2] + uSuper * rates.superUser + 1e-9,
  );
  const climateFee = Math.floor(usage * 9.0 + 1e-9);
  const fuelFee = Math.floor(usage * 5.0 + 1e-9);
  const subtotal = baseFee + energyCharge + climateFee + fuelFee;
  const vat = Math.round(subtotal * 0.1);
  const fund = floor10(subtotal * 0.027);
  const total = floor10(subtotal + vat + fund);
  const nextTierAt = tier === 1 ? t1 : tier === 2 ? t2 : null;
  const nextTierRemaining = nextTierAt === null ? 0 : nextTierAt - usage;
  return {
    voltage, season, usage, tier, t1, t2,
    baseFee, energyCharge, climateFee, fuelFee, subtotal, vat, fund, total,
    superUserUsage: uSuper, nextTierAt, nextTierRemaining,
  };
}

export function electricityBill({ voltage, season, usage }) {
  if (!['low', 'high'].includes(voltage)) throw new Error('계약 종별을 선택해 주세요.');
  if (!['other', 'summer', 'winter'].includes(season)) throw new Error('사용 시기를 선택해 주세요.');
  if (!Number.isSafeInteger(usage) || usage < 1 || usage > 100_000) {
    throw new Error('월 전기 사용량은 1~100,000kWh 사이의 정수로 입력해 주세요.');
  }
  const result = computeElectricity(voltage, season, usage);
  const otherVoltage = voltage === 'low' ? 'high' : 'low';
  const otherVoltageTotal = computeElectricity(otherVoltage, season, usage).total;
  return { ...result, otherVoltage, otherVoltageTotal };
}

const energyEquations = {
  male: { bee: [204, -4.00, 450.5, 11.69], eer: [662, -9.53, 15.91, 539.6], pa: { sedentary: 1.0, low: 1.11, active: 1.25, veryActive: 1.48 } },
  female: { bee: [255, -2.35, 361.6, 9.39], eer: [354, -6.91, 9.36, 726], pa: { sedentary: 1.0, low: 1.12, active: 1.27, veryActive: 1.45 } },
};
export const activityLevels = ['sedentary', 'low', 'active', 'veryActive'];

export function energyRequirement({ sex, age, height, weight, activity }) {
  const equation = energyEquations[sex];
  if (!equation) throw new Error('성별을 선택해 주세요.');
  if (!Number.isSafeInteger(age) || age < 19 || age > 100) throw new Error('만 나이는 19~100세 사이의 정수로 입력해 주세요.');
  if (!Number.isFinite(height) || height < 100 || height > 250) throw new Error('키는 100~250cm 사이로 입력해 주세요.');
  if (!Number.isFinite(weight) || weight < 20 || weight > 300) throw new Error('체중은 20~300kg 사이로 입력해 주세요.');
  if (!activityLevels.includes(activity)) throw new Error('신체활동 수준을 선택해 주세요.');
  const meters = height / 100;
  const [b0, bAge, bHeight, bWeight] = equation.bee;
  const [e0, eAge, eWeight, eHeight] = equation.eer;
  const bee = b0 + bAge * age + bHeight * meters + bWeight * weight;
  const byActivity = Object.fromEntries(activityLevels.map((level) => [level,
    Math.round(e0 + eAge * age + equation.pa[level] * (eWeight * weight + eHeight * meters))]));
  return { bee: Math.round(bee), eer: byActivity[activity], pa: equation.pa[activity], byActivity };
}
