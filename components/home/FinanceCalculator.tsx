'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DEFAULT_DEPOSIT_PERCENT, DEPOSIT_STEP, FINANCE_TERM_MONTHS, MAX_DEPOSIT_PERCENT, MIN_DEPOSIT_PERCENT } from '@/lib/constants';
import { calcFinance } from '@/lib/finance';
import { formatGBP, formatGBPPence } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useAnimatedNumber } from '@/components/home/useAnimatedNumber';
import { buttonVariants } from '@/components/ui/Button';

const MIN_PRICE = 1500;
const MAX_PRICE = 30000;
const PRICE_STEP = 100;
/** The example on the Foyce Motors poster. */
const POSTER_PRICE = 6495;

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl">
      <div className={cn('flex flex-1 items-center px-4 py-3.5 text-sm sm:text-base', strong ? 'bg-white/15 font-bold' : 'bg-white/[0.07] text-white/85')}>{label}</div>
      <div
        className={cn(
          'slant flex min-w-[8.5rem] items-center justify-end px-6 py-3.5 font-display text-lg font-extrabold num sm:min-w-[10rem] sm:text-xl',
          strong ? 'bg-primary shadow-glow' : 'bg-primary/90',
        )}
      >
        {value}
      </div>
    </div>
  );
}

/** Interactive version of the poster's finance example. Always navy, in light and dark mode. */
export function FinanceCalculator({
  title,
  legal,
  ctaLabel,
  defaultDeposit = DEFAULT_DEPOSIT_PERCENT,
}: {
  title: string;
  legal: string;
  ctaLabel: string;
  defaultDeposit?: number;
}) {
  const [price, setPrice] = useState(POSTER_PRICE);
  const [percent, setPercent] = useState(defaultDeposit);
  const fin = calcFinance(price, percent);

  const deposit = useAnimatedNumber(fin.deposit);
  const balance = useAnimatedNumber(fin.balance);
  const monthly = useAnimatedNumber(fin.monthly);
  const priceShown = useAnimatedNumber(fin.price, 250);

  const pricePct = ((price - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
  const depositPct = ((percent - MIN_DEPOSIT_PERCENT) / (MAX_DEPOSIT_PERCENT - MIN_DEPOSIT_PERCENT)) * 100;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-hero text-hero-foreground shadow-lift">
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-[#2b2bff]/30 blur-3xl" />

      <div className="relative flex flex-wrap items-stretch gap-0 p-5 pb-0 sm:p-8 sm:pb-0">
        <div className="skew-slab bg-brand px-6 py-2.5 shadow-lift ring-1 ring-white/10">
          <h2 className="font-display text-xl font-extrabold sm:text-3xl">{title.split(' ')[0]}</h2>
        </div>
        {title.split(' ').length > 1 ? (
          <div className="skew-slab bg-primary px-6 py-2.5 shadow-glow">
            <span className="font-display text-xl font-extrabold sm:text-3xl">{title.split(' ').slice(1).join(' ')}</span>
          </div>
        ) : null}
      </div>

      <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
        <div className="space-y-8">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="calc-price" className="text-sm font-semibold text-white/80">
                Cash price
              </label>
              <output htmlFor="calc-price" className="font-display text-2xl font-extrabold num">
                {formatGBP(priceShown)}
              </output>
            </div>
            <input
              id="calc-price"
              type="range"
              className="range mt-4"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={PRICE_STEP}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              style={{ ['--pct' as string]: `${pricePct}%` }}
              aria-valuetext={formatGBP(price)}
            />
            <div className="mt-2 flex justify-between text-xs text-white/50">
              <span>{formatGBP(MIN_PRICE)}</span>
              <span>{formatGBP(MAX_PRICE)}</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="calc-deposit" className="text-sm font-semibold text-white/80">
                Deposit
              </label>
              <output htmlFor="calc-deposit" className="font-display text-2xl font-extrabold num">
                {percent}%
              </output>
            </div>
            <input
              id="calc-deposit"
              type="range"
              className="range mt-4"
              min={MIN_DEPOSIT_PERCENT}
              max={MAX_DEPOSIT_PERCENT}
              step={DEPOSIT_STEP}
              value={percent}
              onChange={(e) => setPercent(Number(e.target.value))}
              style={{ ['--pct' as string]: `${depositPct}%` }}
              aria-valuetext={`${percent} percent`}
            />
            <div className="mt-2 flex justify-between text-xs text-white/50">
              <span>{MIN_DEPOSIT_PERCENT}%</span>
              <span>{MAX_DEPOSIT_PERCENT}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPrice(POSTER_PRICE);
              setPercent(DEFAULT_DEPOSIT_PERCENT);
            }}
            className="text-xs font-semibold text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Reset to the poster example
          </button>
        </div>

        <div className="space-y-2">
          <p className="font-display text-sm font-bold text-white/70">Example vehicle</p>
          <Row label="Cash price" value={formatGBP(fin.price)} />
          <Row label={`Deposit (${fin.depositPercent}%)`} value={formatGBP(deposit)} />
          <Row label="Balance" value={formatGBP(balance)} />
          <Row label={`Repayment (${FINANCE_TERM_MONTHS} months)`} value={formatGBPPence(monthly)} strong />
          <div className="sr-only" role="status" aria-live="polite">
            Deposit {formatGBP(fin.deposit)}, balance {formatGBP(fin.balance)}, {formatGBPPence(fin.monthly)} a month for {FINANCE_TERM_MONTHS} months.
          </div>
          <div className="pt-4">
            <Link
              href={`/cars?finance=1&max_monthly=${Math.ceil(fin.monthly)}&sort=monthly_asc`}
              className={buttonVariants({ size: 'lg', className: 'w-full shadow-glow sm:w-auto' })}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </div>

      {legal ? <p className="relative border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-white/55 sm:px-8">{legal}</p> : null}
    </div>
  );
}
