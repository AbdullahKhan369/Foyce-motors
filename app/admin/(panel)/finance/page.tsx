import type { Metadata } from 'next';
import { FinancePanel } from '@/components/admin/FinancePanel';
import { ErrorNotice } from '@/components/admin/ErrorNotice';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Finance' };

export default async function AdminFinancePage() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('site_settings')
    .select('finance_enabled, default_deposit_percent, min_finance_price')
    .eq('id', 1)
    .maybeSingle();
  if (error || !data) {
    return <ErrorNotice title="Could not load the finance settings" message="The site_settings row is missing or unreadable. Check that supabase/schema.sql was run completely." />;
  }
  return <FinancePanel initial={data} />;
}
