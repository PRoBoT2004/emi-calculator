# EMI Calculator

A loan EMI calculator built as a React component. The same component also works as a standard `<emi-calculator>` web component on any page.

**Live demo:** https://krishna-emi-calculator.vercel.app · **As a web component:** https://krishna-emi-calculator.vercel.app/embed.html

![EMI calculator showing ₹10,623.52 a month for ₹5,00,000 at 10% over 5 years](docs/screenshot.png)

## What it does

- **Inputs:** loan amount (₹), annual interest rate (%), and tenure in years or months.
- **Outputs:** monthly EMI and total interest, plus the total payable and the principal/interest split.
- **Validation** on every field, with a specific message for each problem:

| Field | Rules |
|---|---|
| Loan amount | Required · digits only (commas and ₹ are fine) · ₹1,000 to ₹10 crore · up to 2 decimals |
| Interest rate | Required · 0% to 50% a year · up to 2 decimals · 0% allowed (no-cost EMI) |
| Tenure | Required · 1 month to 30 years · whole months, or years with up to 2 decimals |

Results update as you type whenever all three fields are valid. While any field is invalid, the result shows a dash rather than a stale number.

## How it works

EMI on a reducing-balance loan:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

P is the principal, r the monthly rate (annual % ÷ 12 ÷ 100) and n the tenure in months. At 0% the formula would divide by zero, so EMI is P ÷ n. Totals come from the unrounded EMI and are rounded to paise only at the end. Amounts use Indian digit grouping (₹10,82,775.76).

Reference cases, all covered by the unit tests:

| Amount | Rate | Tenure | Monthly EMI | Total interest |
|---|---|---|---|---|
| ₹5,00,000 | 10% | 60 months | ₹10,623.52 | ₹1,37,411.34 |
| ₹1,00,000 | 12% | 12 months | ₹8,884.88 | ₹6,618.55 |
| ₹10,00,000 | 8.5% | 240 months | ₹8,678.23 | ₹10,82,775.76 |
| ₹50,000 | 0% | 10 months | ₹5,000.00 | ₹0.00 |

## Decisions

- **Logic is separate from the UI.** `src/lib/` holds plain functions for the maths, parsing and validation, and formatting, so they can be tested without a browser. The component only connects state to them.
- **"Web component."** React was preferred, so the calculator is a React component. `src/element.jsx` also registers `<emi-calculator>`, which renders the same component inside a shadow root, so it can go on any page without CSS clashes. Attributes set the starting values, and CSS variables (`--emi-accent` and others) re-theme it. See `embed.html`.
- **Validation timing.** An error appears when you leave a field, not while you're still typing, then updates live while you fix it. Fields use `aria-invalid` and `aria-describedby`, and the result is an `aria-live` region.
- **Text inputs instead of `type="number"`**, so people can type 5,00,000 with commas and avoid the scroll-wheel and `e` quirks of number inputs. `inputMode` still brings up the numeric keypad on phones.
- **Switching Years ↔ Months converts the value** (5 years becomes 60 months) instead of quietly changing the loan.
- **Container query layout.** The card goes side by side when the card itself is wider than 700px, whatever the page width. That matters for something meant to be embedded.
- **No libraries beyond React.** Styling is plain CSS.

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # unit tests (Vitest)
npm run build   # production build in dist/
```

## Project structure

```
src/
  lib/emi.js                 EMI maths
  lib/validate.js            parsing, validation rules and messages
  lib/format.js              ₹ formatting, lakh/crore, "2 years 4 months"
  lib/*.test.js              unit tests
  components/EmiCalculator/  React component and its CSS
  element.jsx                <emi-calculator> custom element
  App.jsx                    demo page
embed.html                   plain-HTML page that uses <emi-calculator>
```

## With more time

- A year-by-year amortisation schedule.
- Prepayment, and "how much can I borrow for this EMI".
- Browser tests for the validation flow (React Testing Library or Playwright).
