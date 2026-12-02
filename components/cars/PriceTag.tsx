'use client';

import { formatGBP, formatGBPPence } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useFinance } from '@/components/providers/FinanceProvider';

/** A plain pounds amount, for places that always show the cash price (admin tables, form previews). */
export function Money({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn('num', className)}>{formatGBP(amount)}</span>;
}

type PriceCar = {
  price_gbp: number;
  finance_available: boolean;
  deposit_percent: number;
  status?: string;
};

/**
 * The price block of a car. Follows the Cash | Per month switch:
 * - cash mode: big cash price, small "or £x a month" line when the car is on finance
 * - finance mode: big monthly payment, small cash price and deposit
 * Cars that are not on finance always show the cash price.
 */
export function CarPrice({ car, size = 'md', className }: { car: PriceCar; size?: 'md' | 'lg'; className?: string }) {
  const { mode, breakdown } = useFinance();
  const fin = breakdown(car);
  const sold = car.status === 'sold';
  const big = size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl';
  const showMonthly = Boolean(fin) && mode === 'finance' && !sold;

  return (
    <div className={cn('min-w-0', className)} aria-live="polite">
      <div key={showMonthly ? 'finance' : 'cash'} className="animate-fade-in">
        {showMonthly && fin ? (
          <>
            <p className={cn('font-display font-extrabold leading-none tracking-tight text-foreground num', big)}>
              {formatGBPPence(fin.monthly)}
              <span className="ml-1 text-sm font-semibold text-muted-foreground">a month</span>
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {formatGBP(car.price_gbp)} cash price, {fin.depositPercent}% deposit, 0% interest
            </p>
          </>
        ) : (
          <>
            <p
              className={cn(
                'font-display font-extrabold leading-none tracking-tight num',
                big,
                sold ? 'text-muted-foreground line-through decoration-2' : 'text-foreground',
              )}
            >
              {formatGBP(car.price_gbp)}
            </p>
            {fin && !sold ? (
              <p className="mt-1.5 text-xs font-semibold text-primary">
                or {formatGBPPence(fin.monthly)} a month at 0% interest
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
