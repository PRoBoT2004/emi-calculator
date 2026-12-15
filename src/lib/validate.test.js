import { describe, expect, it } from 'vitest';
import { convertTenure, parseNumber, validateLoan } from './validate.js';

const valid = { amount: '5,00,000', rate: '10', tenure: '5' };

describe('parseNumber', () => {
  it('accepts commas, spaces and a rupee sign', () => {
    expect(parseNumber('₹ 5,00,000', 2)).toEqual({ value: 500000 });
    expect(parseNumber('10.5', 2)).toEqual({ value: 10.5 });
    expect(parseNumber('.5', 2)).toEqual({ value: 0.5 });
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['-500', 'negative'],
    ['12abc', 'nan'],
    ['1e5', 'nan'],
    ['1.2.3', 'nan'],
    ['10.555', 'decimals'],
  ])('flags %j as %s', (raw, problem) => {
    expect(parseNumber(raw, 2)).toEqual({ problem });
  });
});

describe('validateLoan', () => {
  it('returns the parsed loan when every field is valid', () => {
    expect(validateLoan(valid, 'years')).toEqual({
      valid: true,
      errors: {},
      loan: { principal: 500000, annualRate: 10, months: 60 },
    });
  });

  it('reports every invalid field at once', () => {
    const result = validateLoan({ amount: '', rate: 'ten', tenure: '0' }, 'months');
    expect(result.valid).toBe(false);
    expect(result.loan).toBeNull();
    expect(result.errors).toEqual({
      amount: 'Enter the loan amount.',
      rate: 'Use digits only, for example 10.5.',
      tenure: 'Minimum tenure is 1 month.',
    });
  });

  it.each([
    ['999', 'Minimum loan amount is ₹1,000.'],
    ['1000', undefined],
    ['10,00,00,000', undefined],
    ['10,00,00,001', 'Maximum loan amount is ₹10,00,00,000 (10 crore).'],
  ])('amount %s', (amount, error) => {
    expect(validateLoan({ ...valid, amount }).errors.amount).toBe(error);
  });

  it.each([
    ['0', undefined],
    ['50', undefined],
    ['50.01', "Interest rate can't be above 50% a year."],
    ['-1', "Interest rate can't be negative."],
  ])('rate %s', (rate, error) => {
    expect(validateLoan({ ...valid, rate }).errors.rate).toBe(error);
  });

  it.each([
    ['360', 'months', undefined],
    ['361', 'months', 'Maximum tenure is 30 years (360 months).'],
    ['6.5', 'months', 'Enter whole months, for example 60.'],
    ['30', 'years', undefined],
    ['30.5', 'years', 'Maximum tenure is 30 years (360 months).'],
    ['0.04', 'years', 'Minimum tenure is 1 month.'],
  ])('tenure %s %s', (tenure, unit, error) => {
    expect(validateLoan({ ...valid, tenure }, unit).errors.tenure).toBe(error);
  });

  it('turns part-years into whole months', () => {
    expect(validateLoan({ ...valid, tenure: '2.5' }, 'years').loan.months).toBe(30);
  });
});

describe('convertTenure', () => {
  it('keeps the same loan length when switching units', () => {
    expect(convertTenure('5', 'years', 'months')).toBe('60');
    expect(convertTenure('60', 'months', 'years')).toBe('5');
    expect(convertTenure('18', 'months', 'years')).toBe('1.5');
    expect(convertTenure('28', 'months', 'years')).toBe('2.33');
    expect(convertTenure('2.33', 'years', 'months')).toBe('28');
  });

  it('leaves unparseable input alone', () => {
    expect(convertTenure('abc', 'years', 'months')).toBe('abc');
    expect(convertTenure('', 'months', 'years')).toBe('');
  });
});
