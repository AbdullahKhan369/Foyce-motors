import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, CalendarClock, CarFront, Percent } from 'lucide-react';
import { getSiteContent, t } from '@/lib/site-content';
import { getFinanceSettings } from '@/lib/site-settings';
import { buttonVariants } from '@/components/ui/Button';
import { PageHero } from '@/components/layout/PageHero';
import { FinanceCalculator } from '@/components/home/FinanceCalculator';
import { Reveal } from '@/components/home/Reveal';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: t(content, 'finance_title'), description: t(content, 'finance_subtitle') };
}

export default async function FinancePage() {
  const [content, settings] = await Promise.all([getSiteContent(), getFinanceSettings()]);
  if (!settings.enabled) notFound();

  const perks = [
    { icon: BadgeCheck, title: t(content, 'home_perk1_title'), text: t(content, 'home_perk1_text') },
    { icon: Percent, title: t(content, 'home_perk2_title'), text: t(content, 'home_perk2_text') },
    { icon: CalendarClock, title: t(content, 'home_perk3_title'), text: t(content, 'home_perk3_text') },
    { icon: CarFront, title: t(content, 'home_perk4_title'), text: t(content, 'home_perk4_text') },
  ];
  const steps = [1, 2, 3].map((n) => ({
    title: t(content, `finance_step${n}_title`),
    text: t(content, `finance_step${n}_text`),
  }));

  return (
    <>
      <PageHero title={t(content, 'finance_title')} subtitle={t(content, 'finance_subtitle')}>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/cars?finance=1&sort=monthly_asc" className={buttonVariants({ size: 'lg', className: 'shadow-glow' })}>
            Cars on finance
          </Link>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <FinanceCalculator
            title={t(content, 'finance_example_title')}
            legal={t(content, 'finance_legal')}
            ctaLabel={t(content, 'home_finance_cta')}
            defaultDeposit={settings.defaultDepositPercent}
          />
        </Reveal>

        <section aria-labelledby="perks-heading">
          <h2 id="perks-heading" className="sr-only">
            What you get
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {perks.map((perk) => (
              <li key={perk.title} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <span className="slant inline-flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-glow">
                  <perk.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-foreground sm:text-lg">{perk.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{perk.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t(content, 'finance_how_title')}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-1.5 w-20 -skew-x-[18deg] bg-primary" />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 100}>
                <li className="relative h-full rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-7">
                  <span className="slant inline-flex h-12 w-16 items-center justify-center bg-brand font-display text-xl font-extrabold text-brand-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        <section aria-labelledby="finance-enquiry-heading" className="grid gap-8 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="finance-enquiry-heading" className="font-display text-2xl font-extrabold text-foreground">
              {t(content, 'enquiry_title')}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(content, 'enquiry_text')}</p>
          </div>
          <EnquiryForm
            source="finance"
            defaultMessage="I would like to talk about finance."
            successTitle={t(content, 'enquiry_success_title')}
            successText={t(content, 'enquiry_success_text')}
          />
        </section>
      </div>
    </>
  );
}
