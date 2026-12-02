'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { PRICE_MODE_COOKIE } from '@/lib/constants';
import { calcFinance, type FinanceBreakdown } from '@/lib/finance';
import type { FinanceSettings } from '@/lib/site-settings';
import type { PriceMode } from '@/types/database';

interface FinanceContextValue {
  settings: FinanceSettings;
  /** What the person prefers to see as the big price. Always 'cash' when finance is switched off. */
  mode: PriceMode;
  setMode: (mode: PriceMode) => void;
  /** Whether a car is offered on finance right now (site switch, car switch and minimum price). */
  isFinanceable: (car: { finance_available: boolean; price_gbp: number }) => boolean;
  /** The breakdown for a car, or null when it is not on finance. */
  breakdown: (car: { finance_available: boolean; price_gbp: number; deposit_percent: number }) => FinanceBreakdown | null;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({
  settings,
  initialMode,
  children,
}: {
  settings: FinanceSettings;
  initialMode: PriceMode;
  children: ReactNode;
}) {
  const [mode, setModeState] = useState<PriceMode>(initialMode);

  const setMode = useCallback((next: PriceMode) => {
    document.cookie = `${PRICE_MODE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setModeState(next);
  }, []);

  const value = useMemo<FinanceContextValue>(() => {
    const isFinanceable: FinanceContextValue['isFinanceable'] = (car) =>
      settings.enabled && car.finance_available && car.price_gbp >= settings.minPrice;
    return {
      settings,
      mode: settings.enabled ? mode : 'cash',
      setMode,
      isFinanceable,
      breakdown: (car) => (isFinanceable(car) ? calcFinance(car.price_gbp, car.deposit_percent) : null),
    };
  }, [settings, mode, setMode]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used inside <FinanceProvider>.');
  return context;
}
