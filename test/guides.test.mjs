import assert from 'node:assert/strict';
import test from 'node:test';
import * as calc from '../src/guides.mjs';
import { compareInsurance } from '../src/calculator.mjs';

test('보험료 비교: 2027년 국민연금과 확인된 건강·장기요양보험 요율', () => {
  const base = { taxable: 3_000_000, month: 1 };
  assert.deepEqual(compareInsurance({ ...base, year: 2026 }), { pension: 142_500, health: 107_850, care: 14_170, employment: 27_000 });
  assert.deepEqual(compareInsurance({ ...base, year: 2027 }), { pension: 150_000, healthBeforeLimits: 107_850, careBeforeLimits: 14_990, employment: 27_000 });
  assert.equal(compareInsurance({ taxable: 10_000_000, month: 6, year: 2027 }).pension, 329_500);
  assert.equal(compareInsurance({ taxable: 10_000_000, month: 7, year: 2027 }).pension, undefined);
});

test('통상임금은 월 산정 기준시간과 일 소정근로시간을 적용', () => {
  assert.deepEqual(calc.ordinaryWage({ monthly: 2_508_000, monthlyHours: 209, dailyHours: 8 }), { hourly: 12_000, daily: 96_000 });
});

test('평균임금은 산정 기간의 달력 일수와 통상임금 하한을 적용', () => {
  assert.deepEqual(calc.averageWage({ wages: 9_000_000, days: 90, ordinary: 101_000 }), { raw: 100_000, applicable: 101_000 });
});

test('법정 해고예고수당 30일분과 비해당 조건', () => {
  assert.equal(calc.dismissalPay({ ordinary: 96_000, applies: 'yes' }).minimum, 2_880_000);
  assert.equal(calc.dismissalPay({ ordinary: 96_000, applies: 'no' }).minimum, 0);
});

test('휴업수당은 평균임금 70%와 통상임금 예외를 적용', () => {
  assert.deepEqual(calc.shutdownPay({ average: 100_000, ordinary: 90_000, days: 3 }), { daily: 70_000, total: 210_000 });
  assert.deepEqual(calc.shutdownPay({ average: 150_000, ordinary: 90_000, days: 3 }), { daily: 90_000, total: 270_000 });
});

test('법정 40시간과 연장 12시간 한도를 별도로 표시', () => {
  assert.deepEqual(calc.weeklyHours({ regular: 40, overtime: 12 }), { combined: 52, regularExcess: 0, overtimeExcess: 0 });
  assert.deepEqual(calc.weeklyHours({ regular: 41, overtime: 13 }), { combined: 54, regularExcess: 1, overtimeExcess: 1 });
});

test('3.3% 사업소득 원천징수는 소득세와 지방소득세를 분리', () => {
  assert.deepEqual(calc.freelanceWithholding({ amount: 1_000_000 }), { income: 30_000, local: 3_000, total: 33_000, net: 967_000 });
});

test('종합소득 산출세액은 각 구간에 누진세율을 적용', () => {
  assert.deepEqual(calc.incomeTax({ base: 14_000_000 }), { rate: 6, tax: 840_000 });
  assert.deepEqual(calc.incomeTax({ base: 50_000_000 }), { rate: 15, tax: 6_240_000 });
  assert.deepEqual(calc.incomeTax({ base: 1_100_000_000 }), { rate: 45, tax: 429_060_000 });
});

test('일반과세 부가가치세 10% 정방향과 역방향', () => {
  const expected = { supply: 100_000, vat: 10_000, gross: 110_000 };
  assert.deepEqual(calc.vatSplit({ amount: 100_000, unit: 'supply' }), expected);
  assert.deepEqual(calc.vatSplit({ amount: 110_000, unit: 'gross' }), expected);
});

test('증여재산공제는 관계와 10년간 사용액을 반영', () => {
  assert.deepEqual(calc.giftAllowance({ relation: 'minor', used: 7_000_000, gift: 18_000_000 }), { limit: 20_000_000, left: 13_000_000, deducted: 13_000_000, remainder: 5_000_000 });
  assert.equal(calc.giftAllowance({ relation: 'spouse', used: 0, gift: 1 }).limit, 600_000_000);
});

test('증여세 계산기: 공제·과세최저한·누진세율·세대생략 할증·신고세액공제·10원 미만 절사', () => {
  // 기본 예시: 성년 자녀 1억 증여, 기한 내 신고
  assert.deepEqual(
    calc.giftTax({ relation: 'ancestor', gift: 100_000_000, used: 0, generationSkip: 'no', onTimeFiling: 'yes' }),
    { deducted: 50_000_000, taxBase: 50_000_000, rate: 10, calculatedTax: 5_000_000, surcharge: 0, filingCredit: 150_000, payableTax: 4_850_000, note: undefined },
  );
  // 과세최저한 경계: 과세표준 499,999원은 비과세, 500,000원은 과세
  const exempt = calc.giftTax({ relation: 'ancestor', gift: 50_499_999, used: 0, generationSkip: 'no', onTimeFiling: 'yes' });
  assert.equal(exempt.taxBase, 499_999);
  assert.equal(exempt.payableTax, 0);
  assert.match(exempt.note, /50만 원 미만/);
  const taxable = calc.giftTax({ relation: 'ancestor', gift: 50_500_000, used: 0, generationSkip: 'no', onTimeFiling: 'yes' });
  assert.equal(taxable.calculatedTax, 50_000);
  assert.equal(taxable.filingCredit, 1_500);
  assert.equal(taxable.payableTax, 48_500);
  // 20% 구간 (과세표준 2억) + 기한 내 미신고
  const band20 = calc.giftTax({ relation: 'ancestor', gift: 250_000_000, used: 0, generationSkip: 'no', onTimeFiling: 'no' });
  assert.equal(band20.rate, 20);
  assert.equal(band20.calculatedTax, 30_000_000);
  assert.equal(band20.filingCredit, 0);
  assert.equal(band20.payableTax, 30_000_000);
  // 세대생략 30% 할증 (조부모 → 성년 손자녀, 6억 증여, 과세표준 5.5억 -> 30% 구간 산출세액 1억 500만, 할증 3,150만)
  const skip30 = calc.giftTax({ relation: 'ancestor', gift: 600_000_000, used: 0, generationSkip: 'yes', onTimeFiling: 'yes' });
  assert.equal(skip30.rate, 30);
  assert.equal(skip30.calculatedTax, 105_000_000);
  assert.equal(skip30.surcharge, 31_500_000);
  assert.equal(skip30.filingCredit, 4_095_000);
  assert.equal(skip30.payableTax, 132_405_000);
  // 미성년 세대생략 20억 초과 -> 40% 할증 (21억 증여, 공제 2,000만, 과세표준 20.8억 -> 40% 구간)
  const skip40 = calc.giftTax({ relation: 'minor', gift: 2_100_000_000, used: 0, generationSkip: 'yes', onTimeFiling: 'yes' });
  assert.equal(skip40.rate, 40);
  assert.equal(skip40.calculatedTax, 672_000_000);
  assert.equal(skip40.surcharge, 268_800_000);
  assert.equal(skip40.filingCredit, 28_224_000);
  assert.equal(skip40.payableTax, 912_576_000);
  // 50% 최고세율 구간 (배우자 40억 증여, 과세표준 34억 -> 12억 4,000만) + 세대생략 선택 시 무시 안내
  const topBand = calc.giftTax({ relation: 'spouse', gift: 4_000_000_000, used: 0, generationSkip: 'yes', onTimeFiling: 'no' });
  assert.equal(topBand.rate, 50);
  assert.equal(topBand.calculatedTax, 1_240_000_000);
  assert.equal(topBand.surcharge, 0);
  assert.match(topBand.note, /세대생략 할증/);
  // 10원 미만 절사 확인 (과세표준 500,111 -> 산출 50,011 -> 3% 공제 1,500 -> 차감 48,511 -> 48,510원)
  const rounded = calc.giftTax({ relation: 'other', gift: 500_111, used: 0, generationSkip: 'no', onTimeFiling: 'yes' });
  assert.equal(rounded.payableTax, 48_510);
});

test('퇴직소득세 계산기: 국세청 공식 사례·근속연수공제·환산급여공제·1년 미만 올림·지방소득세·절사', () => {
  // 국세청 공식 사례: 근속연수 20년, 퇴직급여 1억 원 -> 산출세액 1,120,000원, 지방소득세 112,000원
  assert.deepEqual(
    calc.retirementIncomeTax({ grossPay: 100_000_000, nonTaxable: 0, serviceYears: 20, partialYear: 'no' }),
    {
      effectiveYears: 20,
      retirementIncome: 100_000_000,
      serviceDeduction: 40_000_000,
      convertedSalary: 36_000_000,
      convertedDeduction: 24_800_000,
      taxBase: 11_200_000,
      calculatedTax: 1_120_000,
      localTax: 112_000,
      totalTax: 1_232_000,
      netPay: 98_768_000,
      note: undefined,
    },
  );
  // 5년 이하 구간 + 1년 미만 올림: 만 3년 + 1년 미만 = 4년, 퇴직급여 2,000만 원
  // 근속연수공제 400만, 환산급여 (1,600만*12/4)=4,800만, 환산급여공제 800만+4,000만*60%=3,200만, 과표 1,600만
  // 환산산출세액 1,400만*6% + 200만*15% = 84만 + 30만 = 114만, 산출세액 114만*4/12 = 38만, 지방 3.8만
  const y4 = calc.retirementIncomeTax({ grossPay: 20_000_000, nonTaxable: 0, serviceYears: 3, partialYear: 'yes' });
  assert.equal(y4.effectiveYears, 4);
  assert.equal(y4.serviceDeduction, 4_000_000);
  assert.equal(y4.convertedSalary, 48_000_000);
  assert.equal(y4.convertedDeduction, 32_000_000);
  assert.equal(y4.taxBase, 16_000_000);
  assert.equal(y4.calculatedTax, 380_000);
  assert.equal(y4.localTax, 38_000);
  assert.equal(y4.netPay, 19_582_000);
  // 6~10년 구간(8년): 근속연수공제 500만 + 3*200만 = 1,100만, 환산급여 800만 이하 전액 공제 -> 세액 0원
  const zeroTax = calc.retirementIncomeTax({ grossPay: 15_000_000, nonTaxable: 0, serviceYears: 8, partialYear: 'no' });
  assert.equal(zeroTax.serviceDeduction, 11_000_000);
  assert.equal(zeroTax.convertedSalary, 6_000_000);
  assert.equal(zeroTax.taxBase, 0);
  assert.equal(zeroTax.totalTax, 0);
  assert.match(zeroTax.note, /과세표준이 0원/);
  // 20년 초과 구간(25년): 근속연수공제 4,000만 + 5*300만 = 5,500만 + 고액(환산급여 3억 초과 구간)
  const y25 = calc.retirementIncomeTax({ grossPay: 800_000_000, nonTaxable: 0, serviceYears: 25, partialYear: 'no' });
  assert.equal(y25.serviceDeduction, 55_000_000);
  assert.equal(y25.convertedSalary, 357_600_000);
  assert.equal(y25.convertedDeduction, 171_860_000);
  assert.equal(y25.taxBase, 185_740_000);
  // 비과세 퇴직소득 차감 및 비과세 >= 퇴직급여 경계
  const exemptAll = calc.retirementIncomeTax({ grossPay: 10_000_000, nonTaxable: 10_000_000, serviceYears: 5, partialYear: 'no' });
  assert.equal(exemptAll.retirementIncome, 0);
  assert.equal(exemptAll.totalTax, 0);
  assert.equal(exemptAll.netPay, 10_000_000);
  assert.match(exemptAll.note, /비과세 퇴직소득/);
  // 0년 + partialYear 'no' -> 최소 1년 보정 안내
  const zeroYear = calc.retirementIncomeTax({ grossPay: 10_000_000, nonTaxable: 0, serviceYears: 0, partialYear: 'no' });
  assert.equal(zeroYear.effectiveYears, 1);
  assert.match(zeroYear.note, /최소 1년/);
  // 10원 미만 절사 확인
  const trunc = calc.retirementIncomeTax({ grossPay: 50_000_123, nonTaxable: 0, serviceYears: 7, partialYear: 'no' });
  assert.equal(trunc.calculatedTax % 10, 0);
  assert.equal(trunc.localTax % 10, 0);
});

test('2026·2027년 기준 중위소득과 2027년 4인 가구 선정 기준', () => {
  assert.equal(calc.medianIncome({ year: 2026, size: 4, ratio: 100 }).median, 6_494_738);
  assert.deepEqual(calc.medianIncome({ year: 2027, size: 4, ratio: 150 }), {
    median: 6_929_885, selected: 10_394_828, livelihood: 2_217_563, medical: 2_771_954, housing: 3_326_345, education: 3_464_943,
  });
});

test('월세 전환율은 기준금리 가산값과 연 10% 중 낮은 값', () => {
  assert.deepEqual(calc.rentConversion({ depositReduction: 100_000_000, baseRate: 2.5, existing: 200_000 }), { rate: 4.5, increase: 375_000, monthly: 575_000 });
  assert.equal(calc.rentConversion({ depositReduction: 100_000_000, baseRate: 9, existing: 0 }).rate, 10);
});
