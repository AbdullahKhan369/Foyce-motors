import {
  DEFAULT_DEPOSIT_PERCENT,
  FINANCE_TERM_MONTHS,
  MAX_DEPOSIT_PERCENT,
  MIN_DEPOSIT_PERCENT,
} from '@/lib/constants';

/**
 * Foyce Motors finance example (0% interest, no credit checks, up to 12 months).
 *
 * The formula is the one printed on the poster, checked with a 6,495 car at 30%:
 *   deposit = price x percent, rounded to the nearest whole pound (half up)  -> 1,949
 *   balance = price - deposit (the ROUNDED deposit)                         -> 4,546
 *   monthly = balance / 12, rounded to the nearest penny (half up)          -> 378.83
 *
 * All maths is done with integers so it is exact. The database computes the same
 * values in generated columns on `cars` (see supabase/schema.sql); `lib/finance.test.ts`
 * pins both to the poster numbers.
 */
export interface FinanceBreakdown {
  /** Cash price, whole pounds. */
  price: number;
  depositPercent: number;
  /** Whole pounds. */
  deposit: number;
  /** Whole pounds. */
  balance: number;
  months: number;
  /** Monthly payment in pounds, two decimals. */
  monthly: number;
  /** Monthly payment in pence (integer). */
  monthlyPence: number;
}

export function clampDepositPercent(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DEPOSIT_PERCENT;
  return Math.min(MAX_DEPOSIT_PERCENT, Math.max(MIN_DEPOSIT_PERCENT, Math.round(value)));
}

export function calcFinance(
  priceGbp: number,
  depositPercent: number = DEFAULT_DEPOSIT_PERCENT,
  months: number = FINANCE_TERM_MONTHS,
): FinanceBreakdown {
  const price = Math.max(0, Math.round(Number.isFinite(priceGbp) ? priceGbp : 0));
  const percent = clampDepositPercent(depositPercent);
  const term = Math.max(1, Math.round(months));
  // Half-up rounding in integer maths: floor((x + 0.5)).
  const deposit = Math.floor((price * percent + 50) / 100);
  const balance = price - deposit;
  const monthlyPence = Math.floor((balance * 200 + term) / (2 * term));
  return {
    price,
    depositPercent: percent,
    deposit,
    balance,
    months: term,
    monthly: monthlyPence / 100,
    monthlyPence,
  };
}

/**
 * Highest cash price whose monthly payment stays at or under `monthlyBudget` for a given
 * deposit percentage. Used for "what can I afford" hints, never for the real listing filter
 * (that uses the stored per-car monthly_payment column).
 */
export function maxPriceForMonthly(monthlyBudget: number, depositPercent: number = DEFAULT_DEPOSIT_PERCENT): number {
  const percent = clampDepositPercent(depositPercent);
  const budget = Math.max(0, monthlyBudget);
  let price = Math.floor((budget * FINANCE_TERM_MONTHS * 100) / (100 - percent));
  while (calcFinance(price + 1, percent).monthly <= budget) price += 1;
  while (price > 0 && calcFinance(price, percent).monthly > budget) price -= 1;
  return price;
}
