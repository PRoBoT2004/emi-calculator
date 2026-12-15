const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const indianDigits = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** 1082775.76 → "₹10,82,775.76" */
export function formatINR(value) {
  return inr.format(value);
}

/** 500000 → "5,00,000" (Indian grouping, no symbol) */
export function formatIndianNumber(value) {
  return indianDigits.format(value);
}

/** 500000 → "5 lakh", 12500000 → "1.25 crore" (for a quick sanity read of big amounts) */
export function toLakhCrore(value) {
  if (value >= 1e7) return `${trimTo2(value / 1e7)} crore`;
  if (value >= 1e5) return `${trimTo2(value / 1e5)} lakh`;
  if (value >= 1e3) return `${trimTo2(value / 1e3)} thousand`;
  return '';
}

/** 60 → "5 years", 28 → "2 years 4 months", 1 → "1 month" */
export function describeMonths(months) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
}

function trimTo2(value) {
  return String(Math.round(value * 100) / 100);
}
