'use client';

import { DEFAULT_DEPOSIT_PERCENT, FINANCE_TERM_MONTHS } from '@/lib/constants';
import { calcFinance } from '@/lib/finance';
import { formatGBP, formatGBPPence } from '@/lib/money';

interface FinancePreviewProps {
  /** price in whole pounds as typed */
  price: string;
  /** deposit percentage as typed */
  deposit: string;
  financeAvailable: boolean;
}

/** Live preview of what the buyer sees: the poster's deposit, balance and monthly payment. */
export function FinancePreview({ price, deposit, financeAvailable }: FinancePreviewProps) {
  const pounds = Number(price);
  if (!price.trim() || !Number.isFinite(pounds) || pounds <= 0) {
    return <p className="text-xs text-muted-foreground">Enter the cash price in whole pounds to see the finance example.</p>;
  }
  if (!financeAvailable) {
    return <p className="text-xs text-muted-foreground">Finance is switched off for this car. Buyers will only see {formatGBP(pounds)}.</p>;
  }
  const fin = calcFinance(pounds, Number(deposit) || DEFAULT_DEPOSIT_PERCENT);
  return (
    <div className="overflow-hidden rounded-xl bg-hero text-hero-foreground" aria-live="polite">
      <dl className="grid grid-cols-2 gap-px bg-white/10 text-sm sm:grid-cols-4">
        {[
          ['Cash price', formatGBP(fin.price)],
          [`Deposit (${fin.depositPercent}%)`, formatGBP(fin.deposit)],
          ['Balance', formatGBP(fin.balance)],
          [`${FINANCE_TERM_MONTHS} x monthly`, formatGBPPence(fin.monthly)],
        ].map(([label, value], i) => (
          <div key={label} className={i === 3 ? 'bg-primary px-3 py-2.5' : 'bg-hero px-3 py-2.5'}>
            <dt className="text-xs text-white/70">{label}</dt>
            <dd className="font-display text-base font-extrabold num">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
