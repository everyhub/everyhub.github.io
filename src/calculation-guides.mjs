import { calculate } from './calculator.mjs';
import { won } from './display.mjs';
import { medianIncome, rentConversion, retirementIncomeTax } from './guides.mjs';
import { minimumWage, overtimePay, severancePay, wageConversion } from './labor.mjs';
import { laborRates } from './labor-rates.mjs';
import { rates } from './rates.mjs';
import { carTax, electricityBill } from './utility-extra.mjs';

const pair = (label, result) => [label, result];

function salaryGuide() {
  const annualSalary = 36_000_000;
  const monthlyTaxFree = rates.defaultTaxFree;
  const { monthly } = calculate({ annualSalary, monthlyTaxFree });
  const taxableOnly = calculate({ annualSalary, monthlyTaxFree: 0 }).monthly;
  return {
    basis: `${rates.year}년 공제 기준 · 월급을 12번 받는 국내 직장가입자`,
    input: `세전 연봉 ${won(annualSalary)}, 연봉에 포함된 월 비과세액 ${won(monthlyTaxFree)}, 본인 외 부양가족·공제 자녀 없음.`,
    steps: [
      pair('세전 월평균에서 비과세액을 제외한 공제 계산 기준', won(monthly.gross - monthlyTaxFree)),
      pair('국민연금·건강보험·장기요양·고용보험과 소득세·지방소득세 월평균 합계', won(monthly.deductions)),
      pair(`세전 월평균 ${won(monthly.gross)}에서 공제 합계를 뺀 실수령액`, won(monthly.net)),
      pair('같은 연봉에 비과세액이 없다면 월평균 실수령액', won(taxableOnly.net)),
    ],
    check: '식대가 이미 연봉에 포함돼 있다면 연봉에 한 번 더 더하지 마세요. 회사가 신고한 보수월액, 비정기 상여, 연말정산은 월별 명세서와 계산 결과가 달라지는 이유입니다.',
  };
}

function wageGuide() {
  const [{ year }] = laborRates.minimum;
  const { hourly } = minimumWage({ year });
  const full = wageConversion({ amount: hourly, unit: 'hour', hours: 40, holiday: 'yes' });
  const part = wageConversion({ amount: hourly, unit: 'hour', hours: 20, holiday: 'yes' });
  return {
    basis: `${year}년 최저임금을 시급으로 넣은 세전 환산 예시`,
    input: `시급 ${won(hourly)}, 주 40시간, 소정근로일을 모두 근무하고 유급 주휴 적용.`,
    steps: [
      pair('주 40시간 근무와 유급 주휴 8시간에 적용하는 월 환산 시간', `${full.monthlyHours}시간`),
      pair(`시급 × ${full.monthlyHours}시간: 월 환산액`, won(full.monthly)),
      pair('같은 시급으로 주 20시간 근무하고 주휴 적용: 월 환산액', won(part.monthly)),
    ],
    check: '209시간을 모든 근로자에게 적용하지 마세요. 주 20시간 예시는 주휴 4시간을 더해 월평균으로 바꿉니다. 4주 평균 1주 소정근로시간이 15시간 미만이면 유급 주휴를 적용하지 않습니다.',
  };
}

function severanceGuide() {
  const inputs = { wageTotal: 9_000_000, periodDays: 92, annualBonus: 0, annualLeavePay: 0, ordinaryDaily: 100_000, serviceDays: 730, eligible: 'yes' };
  const result = severancePay(inputs);
  return {
    basis: `근로자퇴직급여 보장법 기준 · ${laborRates.severance.daysPerYear}일을 1년으로 환산`,
    input: '퇴직 전 3개월 임금 합계 900만 원, 그 기간 92일, 산입할 상여·연차수당 없음. 1일 통상임금 10만 원, 계속근로 730일, 지급 요건 충족.',
    steps: [
      pair('900만 원 ÷ 92일: 1일 평균임금(원 단위 표시)', won(Math.round(result.dailyAverage))),
      pair('평균임금보다 큰 1일 통상임금을 계산 기준으로 선택', won(result.dailyBasis)),
      pair('기준 일급 × 30일 × 730 ÷ 365: 세전 퇴직금', won(result.severance)),
    ],
    check: '최근 3개월을 무조건 90일로 넣지 마세요. 퇴직일 이전 실제 기간을 확인하고, 평균임금 산정에서 제외되는 기간은 아래 고용노동부 원문을 확인하세요. 세후 금액은 퇴직소득세를 별도로 계산합니다.',
  };
}

function medianGuide() {
  const current = medianIncome({ year: 2026, size: 4, ratio: 100 });
  const next = medianIncome({ year: 2027, size: 4, ratio: 100 });
  return {
    basis: '2026년·2027년 1월 1일부터 각각 적용되는 가구원 수별 고시',
    input: '2026년, 4인 가구, 기준 중위소득 100%. 같은 가구원 수의 생계급여 기준도 비교합니다.',
    steps: [
      pair('2026년 고시에서 찾은 4인 가구 월 기준 중위소득', won(current.median)),
      pair('기준 중위소득 × 32%, 원 단위 반올림: 월 생계급여 소득 기준', won(current.livelihood)),
      pair('2027년으로 바꾸면 같은 4인 가구의 월 생계급여 소득 기준', won(next.livelihood)),
    ],
    check: '선정 기준과 지급액은 다릅니다. 가구 전체의 소득인정액은 월급만이 아니라 소득평가액과 재산의 소득환산액을 반영합니다. 신청 연도와 가구원 수를 먼저 확인하세요.',
  };
}

function minimumGuide() {
  const [{ year }, { year: nextYear }] = laborRates.minimum;
  const result = minimumWage({ year });
  const next = minimumWage({ year: nextYear });
  return {
    basis: `${year}년·${nextYear}년 각각 1월 1일부터 적용되는 최저임금 고시`,
    input: `${year}년, 하루 8시간·주 40시간, 유급 주휴를 포함한 월 209시간 기준.`,
    steps: [
      pair('해당 연도 고시의 시간급', won(result.hourly)),
      pair('시간급 × 하루 8시간', won(result.daily)),
      pair('시간급 × 월 209시간: 세전 월 환산액', won(result.monthly)),
      pair(`${nextYear}년 고시 시간급으로 같은 조건을 계산한 세전 월 환산액`, won(next.monthly)),
    ],
    check: '월 환산액을 실수령액과 비교하지 마세요. 단시간 근로는 월 209시간을 그대로 쓰지 않고, 최저임금 비교에는 실제 소정근로시간과 최저임금에 포함되는 임금 항목을 확인해야 합니다.',
  };
}

function overtimeGuide() {
  const hourly = 12_000;
  const result = overtimePay({ hourly, extended: 2, holiday: 0, holidayExtra: 0, night: 1 });
  return {
    basis: '근로기준법 제56조 적용 사업장 기준 · 2026년 10월 8일 시행 법령',
    input: `통상시급 ${won(hourly)}, 평일 연장근로 2시간 중 밤 10시 이후 1시간, 휴일근로 없음.`,
    steps: [
      pair('연장근로 2시간의 기본임금: 통상시급 × 2', won(result.extraBase)),
      pair('연장 가산: 통상시급 × 2시간 × 50%', won(result.extendedPremium)),
      pair('겹치는 1시간의 야간 가산: 통상시급 × 1시간 × 50%', won(result.nightPremium)),
      pair('기본임금과 두 가산분을 합한 추가 임금', won(result.extraPay)),
    ],
    check: '연장과 야간이 겹쳐도 기본임금은 한 번만 세고 가산분을 각각 더합니다. 휴일의 첫 8시간과 8시간 초과분은 입력 칸이 다릅니다. 유급 주휴일에 일하지 않아도 받는 주휴수당은 이 계산과 별개입니다.',
  };
}

function retirementGuide() {
  const result = retirementIncomeTax({ grossPay: 30_000_000, nonTaxable: 0, serviceYears: 3, partialYear: 'yes' });
  return {
    basis: '2026년 퇴직 · 일시금 수령 시 적용하는 소득세법 계산 흐름',
    input: '퇴직급여 3,000만 원, 비과세액 0원, 계속근로 3년 1개월: 만 근속연수 3년, 1년 미만 단수 있음.',
    steps: [
      pair(`단수를 올려 ${result.effectiveYears}년 적용: 근속연수공제`, won(result.serviceDeduction)),
      pair('퇴직소득에서 근속연수공제를 뺀 뒤 × 12 ÷ 적용 근속연수: 환산급여', won(result.convertedSalary)),
      pair(`환산급여공제 ${won(result.convertedDeduction)} 차감 후 과세표준`, won(result.taxBase)),
      pair(`기본세율 적용 후 근속연수 ÷ 12, 국세 ${won(result.calculatedTax)} + 지방소득세 ${won(result.localTax)}`, won(result.totalTax)),
    ],
    check: '3년 1개월을 4년으로 입력하고 단수도 선택하면 5년으로 계산됩니다. IRP 이전에 따른 과세이연이나 중간정산 합산은 일시금 예시와 다릅니다.',
  };
}

function rentGuide() {
  const result = rentConversion({ depositReduction: 20_000_000, baseRate: 2.5, existing: 300_000 });
  return {
    basis: '2026년 1월 2일 시행 주택임대차보호법과 전환 시점의 한국은행 기준금리',
    input: '보증금을 2,000만 원 줄이고 기존 월세는 30만 원. 전환 시점 기준금리를 2.5%로 입력한 예시입니다.',
    steps: [
      pair('연 10%와 기준금리 2.5% + 2%p 중 작은 월차임 전환율 상한', `연 ${result.rate}%`),
      pair('줄인 보증금 × 연 전환율 ÷ 12: 월세 증가 상한', won(result.increase)),
      pair('기존 월세 30만 원 + 증가 상한', won(result.monthly)),
    ],
    check: '보증금 전체가 아니라 줄인 금액만 넣으세요. 이 값은 법정 상한이지 합의해야 하는 월세가 아닙니다. 예시 금리를 현재 금리로 간주하지 말고 아래 공식 금리표에서 전환일을 확인하세요.',
  };
}

function carGuide() {
  const result = carTax({ vehicleType: 'engine', usage: 'private', displacement: 1600, regYear: 2024, regHalf: 'second', taxYear: 2026 });
  return {
    basis: '2026년 적용 지방세법·시행령의 승용차 표준세율 · 정기 납부',
    input: '비영업용 내연기관 승용차, 1,600cc, 2024년 하반기 최초 등록, 2026년 정기 납부.',
    steps: [
      pair(`배기량 전체 1,600cc × 구간 세율 ${won(result.unitRate)}: 경감 전 연 본세`, won(1600 * result.unitRate)),
      pair(`상반기 본세 ${won(result.firstHalfBase)}(경감 ${result.firstReductionPercent}%) + 하반기 ${won(result.secondHalfBase)}(경감 ${result.secondReductionPercent}%)`, won(result.annualBase)),
      pair(`반기별 본세에 붙는 지방교육세 합계 ${won(result.annualEdu)}를 더한 연간 합계`, won(result.annualTotal)),
    ],
    check: '중고차를 산 날이 아니라 최초 등록 시기를 선택하세요. 하반기에 최초 등록했다면 같은 과세연도에도 반기별 차령이 다를 수 있습니다. 전기차에는 배기량 세율과 차령 경감을 적용하지 않습니다.',
  };
}

function electricityGuide() {
  const result = electricityBill({ voltage: 'low', season: 'other', usage: 250 });
  return {
    basis: '한전 주택용 저압 요금표와 2026년 4분기 연료비조정단가 기준 · 10~11월 조건',
    input: '주택용 저압, 하계·동계 외, 당월 사용량 250kWh, 할인 없음.',
    steps: [
      pair('첫 200kWh × 120원 + 초과 50kWh × 214.6원: 전력량요금', won(result.energyCharge)),
      pair(`2구간 기본요금 ${won(result.baseFee)}와 기후환경요금 ${won(result.climateFee)}·연료비조정요금 ${won(result.fuelFee)} 포함`, won(result.subtotal)),
      pair(`부가가치세 ${won(result.vat)}와 전력산업기반기금 ${won(result.fund)}을 더하고 10원 미만 절사`, won(result.total)),
    ],
    check: '2구간 단가를 250kWh 전체에 곱하지 마세요. 청구서의 당월 사용량과 계약 종별을 확인하세요. 검침일에 따른 일할 계산, 복지할인, TV 수신료가 포함되면 실제 청구액과 다릅니다.',
  };
}

export const calculationGuides = {
  'salary-calculator': salaryGuide,
  'wage-converter': wageGuide,
  'severance-pay': severanceGuide,
  'median-income': medianGuide,
  'minimum-wage': minimumGuide,
  'overtime-pay': overtimeGuide,
  'retirement-income-tax': retirementGuide,
  'rent-conversion': rentGuide,
  'car-tax': carGuide,
  'electricity-bill': electricityGuide,
};
