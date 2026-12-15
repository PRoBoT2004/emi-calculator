import { useId, useState } from 'react';
import { calculateEmi } from '../../lib/emi.js';
import { describeMonths, formatINR, formatIndianNumber, toLakhCrore } from '../../lib/format.js';
import { convertTenure, parseNumber, toMonths, validateLoan } from '../../lib/validate.js';

/**
 * Loan EMI calculator. Uncontrolled: the props are starting values only.
 *
 * Validation follows "reward early, punish late": a field's error appears once
 * the user leaves it, then updates live while they fix it. Results update on
 * every keystroke whenever all three fields are valid.
 */
export default function EmiCalculator({
  defaultAmount = 500000,
  defaultRate = 10,
  defaultTenure = 5,
  defaultTenureUnit = 'years',
}) {
  const id = useId();
  const [fields, setFields] = useState(() => ({
    amount: formatIndianNumber(defaultAmount),
    rate: String(defaultRate),
    tenure: String(defaultTenure),
  }));
  const [tenureUnit, setTenureUnit] = useState(defaultTenureUnit === 'months' ? 'months' : 'years');
  const [touched, setTouched] = useState({});

  const { errors, loan } = validateLoan(fields, tenureUnit);
  const result = loan ? calculateEmi(loan) : null;
  const visibleError = (name) => (touched[name] ? errors[name] : undefined);

  const update = (name) => (event) => setFields((prev) => ({ ...prev, [name]: event.target.value }));
  const touch = (name) => setTouched((prev) => ({ ...prev, [name]: true }));

  function handleAmountBlur() {
    touch('amount');
    // Re-group digits the Indian way once the user is done typing: 500000 → 5,00,000.
    const parsed = parseNumber(fields.amount, 2);
    if (!parsed.problem) setFields((prev) => ({ ...prev, amount: formatIndianNumber(parsed.value) }));
  }

  function handleUnitChange(event) {
    const nextUnit = event.target.value;
    setFields((prev) => ({ ...prev, tenure: convertTenure(prev.tenure, tenureUnit, nextUnit) }));
    setTenureUnit(nextUnit);
  }

  const principalShare = result ? Math.round((result.principal / result.totalPayment) * 100) : 0;
  const interestShare = result ? 100 - principalShare : 0;

  return (
    <section className="emi" aria-labelledby={`${id}-title`}>
      <header className="emi-head">
        <h2 id={`${id}-title`}>EMI calculator</h2>
        <p>Monthly instalment and total interest on a reducing-balance loan.</p>
      </header>

      <div className="emi-layout">
        <div className="emi-form">
          <Field
            id={`${id}-amount`}
            label="Loan amount"
            prefix="₹"
            inputMode="decimal"
            value={fields.amount}
            onChange={update('amount')}
            onBlur={handleAmountBlur}
            error={visibleError('amount')}
            hint={amountHint(fields.amount)}
          />

          <Field
            id={`${id}-rate`}
            label="Interest rate"
            suffix="% a year"
            inputMode="decimal"
            value={fields.rate}
            onChange={update('rate')}
            onBlur={() => touch('rate')}
            error={visibleError('rate')}
            hint="Annual rate, 0% to 50%"
          />

          <Field
            id={`${id}-tenure`}
            label="Loan tenure"
            inputMode={tenureUnit === 'months' ? 'numeric' : 'decimal'}
            value={fields.tenure}
            onChange={update('tenure')}
            onBlur={() => touch('tenure')}
            error={visibleError('tenure')}
            hint={tenureHint(fields.tenure, tenureUnit)}
            addon={
              <div className="emi-units" role="radiogroup" aria-label="Tenure unit">
                {['years', 'months'].map((unit) => (
                  <label key={unit}>
                    <input
                      type="radio"
                      name={`${id}-unit`}
                      value={unit}
                      checked={tenureUnit === unit}
                      onChange={handleUnitChange}
                    />
                    <span>{unit === 'years' ? 'Years' : 'Months'}</span>
                  </label>
                ))}
              </div>
            }
          />
        </div>

        <div className={`emi-results${result ? '' : ' is-empty'}`}>
          <div aria-live="polite" aria-atomic="true">
            <p className="emi-results-label">Monthly EMI</p>
            <p className="emi-emi">{result ? formatINR(result.emi) : '₹ —'}</p>
            <p className="emi-caption">
              {result
                ? `Over ${describeMonths(loan.months)}, at ${loan.annualRate}% annual interest`
                : 'Enter a valid amount, rate and tenure to see your EMI.'}
            </p>
          </div>

          <div
            className="emi-split"
            role="img"
            aria-label={result ? `Principal is ${principalShare}% and interest ${interestShare}% of the total payable` : 'No breakdown yet'}
          >
            <span className="emi-split-principal" style={{ width: `${principalShare}%` }} />
            <span className="emi-split-interest" style={{ width: `${interestShare}%` }} />
          </div>

          <dl className="emi-breakdown">
            <div>
              <dt>
                <i className="emi-dot emi-dot-principal" aria-hidden="true" />
                Principal{result ? ` · ${principalShare}%` : ''}
              </dt>
              <dd>{result ? formatINR(result.principal) : '—'}</dd>
            </div>
            <div>
              <dt>
                <i className="emi-dot emi-dot-interest" aria-hidden="true" />
                Total interest{result ? ` · ${interestShare}%` : ''}
              </dt>
              <dd>{result ? formatINR(result.totalInterest) : '—'}</dd>
            </div>
            <div className="emi-total">
              <dt>Total amount payable</dt>
              <dd>{result ? formatINR(result.totalPayment) : '—'}</dd>
            </div>
          </dl>

          <p className="emi-note">
            Indicative figures. A lender's EMI can differ slightly because of rounding, fees or broken-period interest.
          </p>
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, prefix, suffix, addon, error, hint, ...inputProps }) {
  const messageId = `${id}-message`;
  return (
    <div className="emi-field">
      <label className="emi-label" htmlFor={id}>
        {label}
      </label>
      <div className={`emi-input${error ? ' is-invalid' : ''}`}>
        {prefix && (
          <span className="emi-affix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          autoComplete="off"
          spellCheck="false"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={messageId}
          {...inputProps}
        />
        {suffix && (
          <span className="emi-affix" aria-hidden="true">
            {suffix}
          </span>
        )}
        {addon}
      </div>
      {error ? (
        <p id={messageId} className="emi-message emi-error">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <path d="M8 4.5v4.2M8 11.2v.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          {error}
        </p>
      ) : (
        <p id={messageId} className="emi-message">
          {hint}
        </p>
      )}
    </div>
  );
}

function amountHint(raw) {
  const parsed = parseNumber(raw, 2);
  if (!parsed.problem && parsed.value >= 1000) return `${toLakhCrore(parsed.value)} rupees`;
  return 'Between ₹1,000 and ₹10 crore';
}

function tenureHint(raw, unit) {
  const parsed = parseNumber(raw, unit === 'months' ? 0 : 2);
  const months = parsed.problem ? 0 : toMonths(parsed.value, unit);
  if (months < 1 || months > 360) return unit === 'years' ? 'Up to 30 years' : 'Up to 360 months';
  if (unit === 'years') return `${months} ${months === 1 ? 'month' : 'months'}`;
  return months >= 12 ? describeMonths(months) : 'Whole months, up to 360';
}
