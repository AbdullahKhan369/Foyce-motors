import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { cacheRequest } from '@/lib/server-cache';
import { DEFAULT_DEPOSIT_PERCENT, DEFAULT_MIN_FINANCE_PRICE } from '@/lib/constants';
import { clampDepositPercent } from '@/lib/finance';

export interface FinanceSettings {
  enabled: boolean;
  defaultDepositPercent: number;
  minPrice: number;
}

export const FINANCE_SETTINGS_FALLBACK: FinanceSettings = {
  enabled: true,
  defaultDepositPercent: DEFAULT_DEPOSIT_PERCENT,
  minPrice: DEFAULT_MIN_FINANCE_PRICE,
};

/** Site-wide finance switches (admin: Finance page). Falls back to the poster defaults. */
export const getFinanceSettings = cacheRequest(async (): Promise<FinanceSettings> => {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('finance_enabled, default_deposit_percent, min_finance_price')
      .eq('id', 1)
      .maybeSingle();
    if (error || !data) return FINANCE_SETTINGS_FALLBACK;
    return {
      enabled: Boolean(data.finance_enabled),
      defaultDepositPercent: clampDepositPercent(Number(data.default_deposit_percent)),
      minPrice: Math.max(0, Number(data.min_finance_price) || 0),
    };
  } catch {
    return FINANCE_SETTINGS_FALLBACK;
  }
});
