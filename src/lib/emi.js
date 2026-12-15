/**
 * EMI on a reducing-balance loan.
 *
 *   EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *
 * P = principal, r = monthly rate (annual % / 12 / 100), n = tenure in months.
 * At 0% the formula divides by zero, so EMI is simply P / n.
 *
 * Totals are worked out from the unrounded EMI and rounded to paise only at
 * the end, so rounding errors don't add up over long tenures.
 */
export function calculateEmi({ principal, annualRate, months }) {
  if (!(principal > 0) || !(annualRate >= 0) || !(months >= 1) || !Number.isInteger(months)) {
    throw new RangeError('calculateEmi needs principal > 0, annualRate >= 0 and whole months >= 1');
  }

  const r = annualRate / 12 / 100;
  const emi = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);

  const totalPayment = emi * months;

  return {
    emi: toPaise(emi),
    totalInterest: toPaise(totalPayment - principal),
    totalPayment: toPaise(totalPayment),
    principal: toPaise(principal),
  };
}

function toPaise(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
