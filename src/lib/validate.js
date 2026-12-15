/**
 * Input rules for the calculator. Inputs arrive as strings straight from the
 * text fields, so parsing and validation live together and return messages
 * that are ready to show under each field.
 */

export const LIMITS = {
  amount: { min: 1_000, max: 10_00_00_000 }, // ₹1,000 to ₹10 crore
  rate: { min: 0, max: 50 }, // % a year; 0 allowed for no-cost EMI
  months: { min: 1, max: 360 }, // 1 month to 30 years
};

const MESSAGES = {
  amount: {
    empty: 'Enter the loan amount.',
    negative: "Loan amount can't be negative.",
    nan: 'Use digits only, for example 5,00,000.',
    decimals: 'Use at most 2 decimal places.',
    min: 'Minimum loan amount is ₹1,000.',
    max: 'Maximum loan amount is ₹10,00,00,000 (10 crore).',
  },
  rate: {
    empty: 'Enter the interest rate.',
    negative: "Interest rate can't be negative.",
    nan: 'Use digits only, for example 10.5.',
    decimals: 'Use at most 2 decimal places.',
    max: "Interest rate can't be above 50% a year.",
  },
  tenure: {
    empty: 'Enter the loan tenure.',
    negative: "Tenure can't be negative.",
    nan: 'Use digits only.',
    decimals: { months: 'Enter whole months, for example 60.', years: 'Use at most 2 decimal places.' },
    min: 'Minimum tenure is 1 month.',
    max: 'Maximum tenure is 30 years (360 months).',
  },
};

/** "₹5,00,000" → { value: 500000 }, "abc" → { problem: 'nan' } */
export function parseNumber(raw, maxDecimals) {
  const cleaned = String(raw ?? '').replace(/[\s,₹%]/g, '');
  if (cleaned === '') return { problem: 'empty' };
  if (cleaned.startsWith('-')) return { problem: 'negative' };
  if (!/^(\d+\.?\d*|\.\d+)$/.test(cleaned)) return { problem: 'nan' };

  const decimals = cleaned.includes('.') ? cleaned.split('.')[1].length : 0;
  if (decimals > maxDecimals) return { problem: 'decimals' };

  return { value: Number(cleaned) };
}

/**
 * @param {{ amount: string, rate: string, tenure: string }} fields raw input values
 * @param {'years' | 'months'} tenureUnit
 * @returns {{ valid: boolean, errors: Record<string, string>, loan: null | { principal: number, annualRate: number, months: number } }}
 */
export function validateLoan(fields, tenureUnit = 'years') {
  const errors = {};

  const amount = parseNumber(fields.amount, 2);
  if (amount.problem) errors.amount = MESSAGES.amount[amount.problem];
  else if (amount.value < LIMITS.amount.min) errors.amount = MESSAGES.amount.min;
  else if (amount.value > LIMITS.amount.max) errors.amount = MESSAGES.amount.max;

  const rate = parseNumber(fields.rate, 2);
  if (rate.problem) errors.rate = MESSAGES.rate[rate.problem];
  else if (rate.value > LIMITS.rate.max) errors.rate = MESSAGES.rate.max;

  const tenure = parseNumber(fields.tenure, tenureUnit === 'months' ? 0 : 2);
  let months;
  if (tenure.problem === 'decimals') errors.tenure = MESSAGES.tenure.decimals[tenureUnit];
  else if (tenure.problem) errors.tenure = MESSAGES.tenure[tenure.problem];
  else {
    months = toMonths(tenure.value, tenureUnit);
    if (months < LIMITS.months.min) errors.tenure = MESSAGES.tenure.min;
    else if (months > LIMITS.months.max) errors.tenure = MESSAGES.tenure.max;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    loan: valid ? { principal: amount.value, annualRate: rate.value, months } : null,
  };
}

export function toMonths(value, unit) {
  return unit === 'months' ? value : Math.round(value * 12);
}

/**
 * Re-expresses the tenure field when the user flips the Years/Months switch,
 * so 5 years becomes 60 months rather than silently turning into 5 months.
 * Input that can't be parsed is returned untouched for the user to fix.
 */
export function convertTenure(raw, fromUnit, toUnit) {
  if (fromUnit === toUnit) return raw;
  const parsed = parseNumber(raw, 2);
  if (parsed.problem) return raw;

  if (toUnit === 'months') return String(Math.round(parsed.value * 12));
  return String(Math.round((parsed.value / 12) * 100) / 100);
}
