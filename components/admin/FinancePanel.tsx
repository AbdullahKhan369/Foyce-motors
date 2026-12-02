'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { DEPOSIT_STEP, FINANCE_TERM_MONTHS, MAX_DEPOSIT_PERCENT, MIN_DEPOSIT_PERCENT } from '@/lib/constants';
import { calcFinance } from '@/lib/finance';
import { formatGBP, formatGBPPence } from '@/lib/money';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/ui/Toast';

export interface FinanceSettingsRow {
  finance_enabled: boolean;
  default_deposit_percent: number;
  min_finance_price: number;
}

export function FinancePanel({ initial }: { initial: FinanceSettingsRow }) {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();
  const [enabled, setEnabled] = useState(initial.finance_enabled);
  const [deposit, setDeposit] = useState(String(initial.default_deposit_percent));
  const [minPrice, setMinPrice] = useState(String(initial.min_finance_price));
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const depositNumber = Number(deposit);
  const depositOk = Number.isInteger(depositNumber) && depositNumber >= MIN_DEPOSIT_PERCENT && depositNumber <= MAX_DEPOSIT_PERCENT;
  const minOk = /^\d+$/.test(minPrice);
  const example = calcFinance(6495, depositOk ? depositNumber : 30);

  async function save() {
    if (!depositOk) return setError(`Deposit must be a whole number between ${MIN_DEPOSIT_PERCENT} and ${MAX_DEPOSIT_PERCENT}.`);
    if (!minOk) return setError('Minimum price must be a whole number of pounds.');
    setError(null);
    setSaving(true);
    const { error: err } = await supabase
      .from('site_settings')
      .update({ finance_enabled: enabled, default_deposit_percent: depositNumber, min_finance_price: Number(minPrice) })
      .eq('id', 1);
    setSaving(false);
    if (err) {
      setError('Could not save. Please try again.');
      toast({ title: 'Could not save the finance settings', variant: 'error' });
      return;
    }
    toast({ title: 'Finance settings saved', variant: 'success' });
    router.refresh();
  }

  async function applyToAll() {
    if (!depositOk) return setError('Enter a valid default deposit first.');
    if (!window.confirm(`Set the deposit of EVERY car to ${depositNumber}%? This replaces any deposit set on individual cars.`)) return;
    setApplying(true);
    const { error: err } = await supabase.from('cars').update({ deposit_percent: depositNumber }).gte('price_gbp', 0);
    setApplying(false);
    if (err) {
      toast({ title: 'Could not update the cars', variant: 'error' });
      return;
    }
    toast({ title: `All cars now use a ${depositNumber}% deposit`, variant: 'success' });
    router.refresh();
  }

  return (
    <>
      <PageHeader
        title="Finance"
        description={`0% interest over ${FINANCE_TERM_MONTHS} monthly payments. Each car can have its own deposit when you add or edit it. These are the site-wide settings.`}
        actions={
          <Button type="button" onClick={() => void save()} loading={saving}>
            <Save className="h-4 w-4" aria-hidden="true" /> Save
          </Button>
        }
      />
      {error ? (
        <p role="alert" className="mb-4 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Switch checked={enabled} onChange={setEnabled} label="Show finance on the website (monthly prices, finance page, calculator)" />
            <Field label="Default deposit (%)" htmlFor="fin-deposit" hint="Used for new cars added by staff. Admins can change it per car.">
              <Input id="fin-deposit" type="number" min={MIN_DEPOSIT_PERCENT} max={MAX_DEPOSIT_PERCENT} step={DEPOSIT_STEP} value={deposit} onChange={(e) => setDeposit(e.target.value)} className="w-32" />
            </Field>
            <Field label="Minimum car price for finance (£)" htmlFor="fin-min" hint="Cars cheaper than this show the cash price only.">
              <Input id="fin-min" inputMode="numeric" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ''))} className="w-40" />
            </Field>
            <div className="border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={() => void applyToAll()} loading={applying}>
                Apply this deposit to all cars
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How a customer sees it</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p className="text-muted-foreground">A £6,495 car with this deposit:</p>
            <dl className="divide-y divide-border rounded-xl border border-border">
              {[
                ['Cash price', formatGBP(example.price)],
                [`Deposit (${example.depositPercent}%)`, formatGBP(example.deposit)],
                ['Balance', formatGBP(example.balance)],
                [`Repayment (${FINANCE_TERM_MONTHS} months)`, formatGBPPence(example.monthly)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-bold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">
              The deposit is rounded to the nearest pound and the balance is split into {FINANCE_TERM_MONTHS} equal payments, the same way as the poster (£6,495 at 30% gives £1,949 deposit and £378.83 a month).
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
