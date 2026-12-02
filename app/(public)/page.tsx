import Link from 'next/link';
import { BadgeCheck, CalendarClock, CarFront, MessageCircle, Percent, Phone, ShieldCheck, ShieldPlus, Wallet } from 'lucide-react';
import { BODY_TYPES, MONTHLY_BUDGETS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { getSiteContent, t } from '@/lib/site-content';
import { getFinanceSettings } from '@/lib/site-settings';
import { calcFinance } from '@/lib/finance';
import { formatGBP, formatGBPPence } from '@/lib/money';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { LIST_SELECT, loadCatalog, type CarCardData } from '@/lib/cars-query';
import { buttonVariants } from '@/components/ui/Button';
import { CarCard } from '@/components/cars/CarCard';
import { SearchCard } from '@/components/cars/SearchCard';
import { Reveal } from '@/components/home/Reveal';
import { HeroScene } from '@/components/home/HeroScene';
import { ScrollRow } from '@/components/home/ScrollRow';
import { SpotlightCard } from '@/components/home/SpotlightCard';
import { FinanceCalculator } from '@/components/home/FinanceCalculator';
import { CountUp } from '@/components/home/CountUp';

export const dynamic = 'force-dynamic';

interface StockRow {
  body_type: string;
  price_gbp: number;
  finance_available: boolean;
  deposit_percent: number;
}

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{title}</h2>
      <span aria-hidden="true" className="mt-4 block h-1.5 w-20 -skew-x-[18deg] bg-primary" />
      {subtitle ? <p className="mt-4 text-base text-muted-foreground sm:text-lg">{subtitle}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const supabase = createClient();
  const [content, settings, catalog, featuredResult, stockResult] = await Promise.all([
    getSiteContent(),
    getFinanceSettings(),
    loadCatalog(supabase),
    supabase
      .from('cars')
      .select(LIST_SELECT)
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(8),
    supabase
      .from('cars')
      .select('body_type,price_gbp,finance_available,deposit_percent', { count: 'exact' })
      .eq('status', 'published')
      .limit(1000),
  ]);

  const featured = (featuredResult.data ?? []) as unknown as CarCardData[];
  const stock = (stockResult.data ?? []) as StockRow[];
  const stockCount = stockResult.count ?? stock.length;

  // Monthly payments from the same formula the database uses.
  const monthlies = stock
    .filter((c) => settings.enabled && c.finance_available && c.price_gbp >= settings.minPrice)
    .map((c) => calcFinance(c.price_gbp, c.deposit_percent).monthly);
  const cheapestMonthly = monthlies.length ? Math.min(...monthlies) : 0;
  const underBudget = (amount: number) => monthlies.filter((m) => m <= amount).length;

  const bodyCounts = new Map<string, number>();
  stock.forEach((c) => bodyCounts.set(c.body_type, (bodyCounts.get(c.body_type) ?? 0) + 1));
  const bodies = BODY_TYPES.filter((b) => (bodyCounts.get(b.value) ?? 0) > 0);

  const phone = t(content, 'contact_phone').trim();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const siteName = t(content, 'site_name');

  const sentences = t(content, 'home_hero_title').split(/(?<=[.!?])\s+/).filter(Boolean);
  const heroLine1 = sentences[0] ?? '';
  const heroLine2 = sentences.slice(1).join(' ');

  const perks = [
    { icon: BadgeCheck, title: t(content, 'home_perk1_title'), text: t(content, 'home_perk1_text') },
    { icon: Percent, title: t(content, 'home_perk2_title'), text: t(content, 'home_perk2_text') },
    { icon: CalendarClock, title: t(content, 'home_perk3_title'), text: t(content, 'home_perk3_text') },
    { icon: CarFront, title: t(content, 'home_perk4_title'), text: t(content, 'home_perk4_text') },
  ];

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative -mt-16 overflow-hidden bg-hero pb-32 pt-28 text-hero-foreground sm:pb-36 sm:pt-32 lg:pb-44">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60rem_38rem_at_78%_18%,rgba(70,70,255,0.38),transparent_62%),radial-gradient(42rem_26rem_at_8%_100%,rgba(255,30,40,0.24),transparent_60%)]"
        />
        <div aria-hidden="true" className="hero-grid absolute inset-0" />
        <div aria-hidden="true" className="absolute -left-32 top-28 h-28 w-[70%] animate-slash-in bg-gradient-to-r from-primary/70 via-primary/25 to-transparent opacity-70" />
        <div aria-hidden="true" className="absolute -left-20 top-[17.5rem] hidden h-3 w-[45%] animate-slash-in bg-gradient-to-r from-white/50 to-transparent [animation-delay:150ms] sm:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-1.5 font-display text-sm font-bold ring-1 ring-white/15 backdrop-blur">
              <span aria-hidden="true" className="h-2.5 w-5 -skew-x-[18deg] bg-primary" />
              {t(content, 'site_tagline')}
            </p>
            <h1 className="mt-6 font-display text-[2.7rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {heroLine1}
              {heroLine2 ? (
                <span className="relative mt-1 block w-fit">
                  <span aria-hidden="true" className="absolute -inset-x-1.5 inset-y-1 -z-10 -skew-x-[18deg] bg-primary sm:-inset-x-3" />
                  <span className="relative px-1">{heroLine2}</span>
                </span>
              ) : null}
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{t(content, 'home_hero_subtitle')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/cars" className={buttonVariants({ size: 'lg', className: 'w-full shadow-glow sm:w-auto' })}>
                {t(content, 'home_hero_cta_primary')}
              </Link>
              {settings.enabled ? (
                <Link
                  href="/finance"
                  className={buttonVariants({ size: 'lg', variant: 'outline', className: 'w-full border-white/25 bg-white/10 text-white hover:bg-white/20 sm:w-auto' })}
                >
                  {t(content, 'home_hero_cta_secondary')}
                </Link>
              ) : null}
            </div>
          </div>
          <HeroScene monthly={cheapestMonthly} />
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 max-w-7xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
        <Reveal>
          <SearchCard options={catalog} buttonLabel={t(content, 'home_search_button')} />
        </Reveal>
      </div>

      {/* ------------------------------ Perks ------------------------------ */}
      <section aria-label="Why our finance is different" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {perks.map((perk, i) => (
            <Reveal key={perk.title} delay={i * 80}>
              <li className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <span className="slant inline-flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-glow">
                  <perk.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-foreground sm:text-lg">{perk.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{perk.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ----------------------------- Featured ----------------------------- */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title={t(content, 'home_featured_title')} subtitle={t(content, 'home_featured_subtitle')} />
          <Link href="/cars" className={buttonVariants({ variant: 'outline', className: 'md:mr-28' })}>
            View all {stockCount > 0 ? `${stockCount} ` : ''}cars
          </Link>
        </div>
        <div className="mt-10">
          {featured.length > 0 ? (
            <ScrollRow label="cars">
              {featured.map((car, i) => (
                <div key={car.id} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%] xl:w-[24%]">
                  <CarCard car={car} priority={i < 2} />
                </div>
              ))}
            </ScrollRow>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-foreground">New stock is on its way</p>
              <p className="mt-1 text-sm text-muted-foreground">Cars will appear here as soon as they are listed. Call us to hear what is coming in.</p>
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------- Finance ----------------------------- */}
      {settings.enabled ? (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading title={t(content, 'home_finance_title')} subtitle={t(content, 'home_finance_text')} />
          </Reveal>
          <Reveal className="mt-10" delay={100}>
            <FinanceCalculator
              title={t(content, 'finance_example_title')}
              legal={t(content, 'finance_legal')}
              ctaLabel={t(content, 'home_finance_cta')}
              defaultDeposit={settings.defaultDepositPercent}
            />
          </Reveal>
        </section>
      ) : null}

      {/* -------------------------- Monthly budgets -------------------------- */}
      {settings.enabled ? (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <SectionHeading title={t(content, 'home_budget_title')} subtitle={t(content, 'home_budget_subtitle')} />
          <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {MONTHLY_BUDGETS.map((amount, i) => {
              const count = underBudget(amount);
              return (
                <Reveal key={amount} delay={i * 70}>
                  <li>
                    <SpotlightCard className="rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
                      <Link
                        href={`/cars?max_monthly=${amount}&sort=monthly_asc`}
                        className="block rounded-2xl p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
                      >
                        <span className="text-xs font-bold text-muted-foreground">Up to</span>
                        <span className="mt-1 block font-display text-3xl font-extrabold leading-none text-foreground num sm:text-4xl">{formatGBP(amount)}</span>
                        <span className="mt-1 block text-sm font-semibold text-primary">a month</span>
                        <span className="mt-4 block text-xs text-muted-foreground">
                          {count > 0 ? `${count} ${count === 1 ? 'car' : 'cars'} available` : 'See what we have'}
                        </span>
                      </Link>
                    </SpotlightCard>
                  </li>
                </Reveal>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* ----------------------------- Body types ----------------------------- */}
      {bodies.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <SectionHeading title={t(content, 'home_bodies_title')} />
          <ul className="mt-8 flex flex-wrap gap-3">
            {bodies.map((b) => (
              <li key={b.value}>
                <Link
                  href={`/cars?body=${b.value}`}
                  className="group inline-flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3 text-sm font-bold text-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {b.label}
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground num">
                    {bodyCounts.get(b.value)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ------------------------------ Why us ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <SectionHeading title={t(content, 'home_why_title')} />
        <div className="mt-10 grid gap-4 lg:grid-cols-4 lg:grid-rows-2">
          <Reveal className="lg:col-span-2 lg:row-span-2">
            <SpotlightCard className="relative flex h-full min-h-[18rem] flex-col justify-between overflow-hidden rounded-3xl bg-hero p-7 text-hero-foreground shadow-lift sm:p-9">
              <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 select-none font-display text-[11rem] font-extrabold leading-none text-white/[0.06] sm:text-[15rem]">
                12
              </span>
              <ShieldCheck className="relative h-10 w-10 text-primary" aria-hidden="true" />
              <div className="relative mt-16">
                <h3 className="font-display text-3xl font-extrabold sm:text-4xl">{t(content, 'home_why1_title')}</h3>
                <p className="mt-3 max-w-sm text-base text-white/75">{t(content, 'home_why1_text')}</p>
              </div>
            </SpotlightCard>
          </Reveal>
          {[
            { icon: ShieldPlus, title: t(content, 'home_why2_title'), text: t(content, 'home_why2_text'), span: '' },
            { icon: Wallet, title: t(content, 'home_why3_title'), text: t(content, 'home_why3_text'), span: '' },
            { icon: CarFront, title: t(content, 'home_why4_title'), text: t(content, 'home_why4_text'), span: 'lg:col-span-2' },
          ].map((item, i) => (
            <Reveal key={item.title} delay={(i + 1) * 90} className={item.span}>
              <SpotlightCard className="h-full rounded-3xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lift sm:p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <item.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-xl font-extrabold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------- Stats ------------------------------- */}
      {stockCount > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-label="Stock">
          <p className="text-center text-sm text-muted-foreground">
            <CountUp value={stockCount} className="font-display text-2xl font-extrabold text-foreground num" /> cars in stock right now
            {cheapestMonthly > 0 ? (
              <>
                , finance from <span className="font-display text-lg font-extrabold text-foreground num">{formatGBPPence(cheapestMonthly)}</span> a month
              </>
            ) : null}
          </p>
        </section>
      ) : null}

      {/* ----------------------------- Call to action ----------------------------- */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-hero px-6 py-12 text-hero-foreground shadow-lift sm:px-12 sm:py-16">
            <div aria-hidden="true" className="absolute -right-20 top-0 h-full w-1/2 -skew-x-[18deg] bg-gradient-to-l from-primary/80 to-primary/0" />
            <div aria-hidden="true" className="road-line absolute inset-x-0 bottom-6 h-[3px] animate-road opacity-30" />
            <div className="relative max-w-2xl">
              <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">{t(content, 'home_cta_title')}</h2>
              <p className="mt-4 text-base text-white/75 sm:text-lg">{t(content, 'home_cta_text')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {phone ? (
                  <a href={telLink(phone)} className={buttonVariants({ size: 'lg', className: 'bg-white text-hero hover:bg-white/90' })}>
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span className="num">{formatPhoneUk(phone)}</span>
                  </a>
                ) : null}
                {whatsapp ? (
                  <a
                    href={whatsappLink(whatsapp, `Hi ${siteName}, I would like to ask about a car.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ size: 'lg', variant: 'outline', className: 'border-white/30 bg-white/10 text-white hover:bg-white/20' })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
