import { describe, expect, it } from 'vitest';
import { calculateEmi } from './emi.js';
import { describeMonths, formatINR, formatIndianNumber, toLakhCrore } from './format.js';

describe('calculateEmi', () => {
  // Reference cases for the standard reducing-balance formula.
  it.each([
    { principal: 500000, annualRate: 10, months: 60, emi: 10623.52, totalInterest: 137411.34 },
    { principal: 100000, annualRate: 12, months: 12, emi: 8884.88, totalInterest: 6618.55 },
    { principal: 1000000, annualRate: 8.5, months: 240, emi: 8678.23, totalInterest: 1082775.76 },
  ])('₹$principal at $annualRate% for $months months', ({ principal, annualRate, months, emi, totalInterest }) => {
    const result = calculateEmi({ principal, annualRate, months });
    expect(result.emi).toBe(emi);
    expect(result.totalInterest).toBe(totalInterest);
    expect(result.totalPayment).toBeCloseTo(principal + totalInterest, 2);
  });

  it('splits the principal evenly at 0% interest instead of dividing by zero', () => {
    expect(calculateEmi({ principal: 50000, annualRate: 0, months: 10 })).toEqual({
      emi: 5000,
      totalInterest: 0,
      totalPayment: 50000,
      principal: 50000,
    });
  });

  it('handles a single-month loan', () => {
    const result = calculateEmi({ principal: 12000, annualRate: 12, months: 1 });
    expect(result.emi).toBe(12120);
    expect(result.totalInterest).toBe(120);
  });

  it.each([
    { principal: 0, annualRate: 10, months: 12 },
    { principal: 1000, annualRate: -1, months: 12 },
    { principal: 1000, annualRate: 10, months: 0 },
    { principal: 1000, annualRate: 10, months: 1.5 },
    { principal: Number.NaN, annualRate: 10, months: 12 },
  ])('rejects impossible input %o', (input) => {
    expect(() => calculateEmi(input)).toThrow(RangeError);
  });
});

describe('formatting', () => {
  it('uses Indian digit grouping', () => {
    expect(formatINR(1082775.76)).toBe('₹10,82,775.76');
    expect(formatINR(5000)).toBe('₹5,000.00');
    expect(formatIndianNumber(500000)).toBe('5,00,000');
  });

  it('reads big amounts in lakh and crore', () => {
    expect(toLakhCrore(500000)).toBe('5 lakh');
    expect(toLakhCrore(12500000)).toBe('1.25 crore');
    expect(toLakhCrore(25000)).toBe('25 thousand');
    expect(toLakhCrore(999)).toBe('');
  });

  it('describes a tenure in years and months', () => {
    expect(describeMonths(60)).toBe('5 years');
    expect(describeMonths(28)).toBe('2 years 4 months');
    expect(describeMonths(13)).toBe('1 year 1 month');
    expect(describeMonths(6)).toBe('6 months');
  });
});
