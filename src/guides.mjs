import { guideRates as r } from './guide-rates.mjs';

export function ordinaryWage({ monthly, monthlyHours, dailyHours }) {
  const hourly = monthly / monthlyHours;
  return { hourly: Math.round(hourly), daily: Math.round(hourly * dailyHours) };
}

export function averageWage({ wages, days, ordinary }) {
  const raw = wages / days;
  return { raw: Math.round(raw), applicable: Math.round(Math.max(raw, ordinary)) };
}

export function dismissalPay({ ordinary, applies }) {
  return { minimum: applies === 'yes' ? ordinary * r.dismissalDays : 0 };
}

export function shutdownPay({ average, ordinary, days }) {
  const daily = Math.min(average * r.shutdownShare / 100, ordinary);
  return { daily: Math.ceil(daily), total: Math.ceil(daily * days) };
}

export function weeklyHours({ regular, overtime }) {
  return {
    combined: regular + overtime,
    regularExcess: Math.max(0, regular - r.standardWeekly),
    overtimeExcess: Math.max(0, overtime - r.overtimeWeekly),
  };
}

export function freelanceWithholding({ amount }) {
  const income = Math.floor(amount * r.freelanceIncome / 1000) * 10;
  const local = Math.floor(income * r.freelanceLocalShare / 1000) * 10;
  return { income, local, total: income + local, net: amount - income - local };
}

export function incomeTax({ base }) {
  let lower = 0;
  let tax = 0;
  for (const [upper, rate] of r.incomeBands) {
    tax += (Math.min(base, upper) - lower) * rate;
    if (base <= upper) return { rate, tax: Math.floor(tax / 100) };
    lower = upper;
  }
}

export function vatSplit({ amount, unit }) {
  const supply = unit === 'gross' ? Math.round(amount * 100 / (100 + r.vat)) : amount;
  const vat = unit === 'gross' ? amount - supply : Math.round(supply * r.vat / 100);
  return { supply, vat, gross: supply + vat };
}

export function giftAllowance({ relation, used, gift }) {
  const limit = r.gift[relation];
  const left = Math.max(0, limit - used);
  return { limit, left, deducted: Math.min(gift, left), remainder: Math.max(0, gift - left) };
}

export function giftTax({ relation, gift, used, generationSkip, onTimeFiling }) {
  const { deducted, remainder: taxBase } = giftAllowance({ relation, used, gift });
  const skipApplicable = generationSkip === 'yes' && (relation === 'ancestor' || relation === 'minor');
  const skipIgnored = generationSkip === 'yes' && !skipApplicable;
  if (taxBase < r.giftTax.minTaxBase) {
    const note = taxBase === 0
      ? '기본 증여재산공제 한도 이내여서 과세표준과 납부할 증여세가 0원입니다.'
      : '과세표준이 50만 원 미만이어서 상속세 및 증여세법 제55조 제2항에 따라 증여세를 부과하지 않습니다.';
    return { deducted, taxBase, rate: 0, calculatedTax: 0, surcharge: 0, filingCredit: 0, payableTax: 0, note };
  }
  const [, rate, progressive] = r.giftTax.bands.find(([upper]) => taxBase <= upper);
  const calculatedTax = Math.floor(taxBase * rate / 100) - progressive;
  const surchargeRate = !skipApplicable ? 0
    : (relation === 'minor' && gift > r.giftTax.minorSurchargeThreshold ? r.giftTax.minorSurchargeRate : r.giftTax.surchargeRate);
  const surcharge = Math.floor(calculatedTax * surchargeRate / 100);
  const taxWithSurcharge = calculatedTax + surcharge;
  const filingCredit = onTimeFiling === 'yes' ? Math.floor(taxWithSurcharge * r.giftTax.filingCreditRate / 100) : 0;
  const payableTax = Math.floor((taxWithSurcharge - filingCredit) / 10) * 10;
  const note = skipIgnored
    ? '세대생략 할증은 증여자가 직계존속이고 수증자가 자녀가 아닌 직계비속일 때만 적용됩니다.'
    : undefined;
  return { deducted, taxBase, rate, calculatedTax, surcharge, filingCredit, payableTax, note };
}

export function medianIncome({ year, size, ratio }) {
  const row = r.median[year];
  const median = row[size - 1];
  const threshold = (rate) => Math.round(median * rate / 100);
  return {
    median, selected: threshold(ratio),
    ...Object.fromEntries(Object.entries(r.welfare).map(([key, rate]) => [key, threshold(rate)])),
  };
}

export function rentConversion({ depositReduction, baseRate, existing }) {
  const rate = Math.min(r.rent.maximum, baseRate + r.rent.spread);
  const increase = Math.floor(depositReduction * Math.round(rate * 100) / 120_000);
  return { rate, increase, monthly: existing + increase };
}
