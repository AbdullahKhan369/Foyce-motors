'use client';

import { FINANCE_TERM_MONTHS } from '@/lib/constants';
import { formatGBP, formatGBPPence } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useFinance } from '@/components/providers/FinanceProvider';

type FinanceCar = { price_gbp: number; finance_available: boolean; deposit_percent: number };

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-stretch overflow-hidden rounded-lg">
      <div className={cn('flex-1 px-3.5 py-3 text-sm', strong ? 'bg-white/15 font-bold text-white' : 'bg-white/[0.07] text-white/85')}>{label}</div>
      <div
        className={cn(
          'slant flex min-w-[7.5rem] items-center justify-end px-5 py-3 font-display text-base font-extrabold num sm:text-lg',
          strong ? 'bg-primary text-primary-foreground shadow-glow' : 'bg-primary/90 text-primary-foreground',
        )}
      >
        {value}
      </div>
    </div>
  );
}

/** The poster's finance table for one car: cash price, deposit, balance, 12 monthly payments. */
export function FinanceBox({ car, title, disclaimer }: { car: FinanceCar; title: string; disclaimer: string }) {
  const { breakdown } = useFinance();
  const fin = breakdown(car);
  if (!fin) return null;

  return (
    <section aria-label={title} className="relative overflow-hidden rounded-2xl bg-hero p-5 text-hero-foreground shadow-lift">
      <div aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rotate-12 bg-primary/25 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold">{title}</h2>
        <span className="slant bg-primary py-1 pl-5 pr-4 text-xs font-bold text-primary-foreground">0% interest</span>
      </div>

      <p className="relative mt-4 font-display text-4xl font-extrabold leading-none tracking-tight num sm:text-5xl">
        {formatGBPPence(fin.monthly)}
        <span className="ml-1.5 text-sm font-semibold text-white/60">a month</span>
      </p>
      <p className="relative mt-1.5 text-sm text-white/70">for {fin.months} months after your deposit</p>

      <div className="relative mt-5 space-y-1.5">
        <Row label="Cash price" value={formatGBP(fin.price)} />
        <Row label={`Deposit (${fin.depositPercent}%)`} value={formatGBP(fin.deposit)} />
        <Row label="Balance" value={formatGBP(fin.balance)} />
        <Row label={`Repayment (${FINANCE_TERM_MONTHS} months)`} value={formatGBPPence(fin.monthly)} strong />
      </div>

      {disclaimer ? <p className="relative mt-4 text-xs leading-relaxed text-white/55">{disclaimer}</p> : null}
    </section>
  );
}
