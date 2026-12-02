'use client';

import { useRef } from 'react';
import { BadgeCheck, CalendarClock, Percent } from 'lucide-react';
import { CarMark } from '@/components/layout/Logo';
import { formatGBPPence } from '@/lib/money';

/**
 * The hero artwork: the logo's rear-view car, large, with pulsing tail lights, a red glow on the
 * "road" and a few floating finance chips. The scene tilts gently toward the pointer.
 */
export function HeroScene({ monthly }: { monthly: number }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
  }
  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  const chip =
    'absolute inline-flex items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white shadow-lift ring-1 ring-white/20 backdrop-blur-md sm:text-sm';

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto aspect-[4/3] w-full max-w-[34rem] [perspective:1100px]"
    >
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{ transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' }}
      >
        {/* glow on the road */}
        <div aria-hidden="true" className="absolute bottom-[12%] left-1/2 h-24 w-[88%] -translate-x-1/2 rounded-[50%] bg-primary/45 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-[14%] left-1/2 h-px w-[96%] -translate-x-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <div aria-hidden="true" className="road-line absolute bottom-[8%] left-0 right-0 h-[3px] animate-road opacity-60 [mask-image:linear-gradient(to_right,transparent,#000_20%,#000_80%,transparent)]" />

        <div className="absolute inset-x-[2%] top-[12%] animate-drift">
          <CarMark className="h-auto w-full text-white drop-shadow-[0_0_40px_rgba(120,130,255,0.35)]" />
        </div>

        <div className={`${chip} -left-1 top-[6%] animate-drift [animation-delay:-2s] sm:left-0`}>
          <Percent className="h-4 w-4 text-primary" aria-hidden="true" /> 0% interest
        </div>
        <div className={`${chip} -right-1 top-[52%] animate-drift [animation-delay:-4s] sm:right-0`}>
          <CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" /> 12 months to pay
        </div>
        <div className={`${chip} bottom-[22%] left-[2%] animate-drift [animation-delay:-1s]`}>
          <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" /> 12 months MOT
        </div>
        {monthly > 0 ? (
          <div className={`${chip} bottom-[4%] right-[4%] animate-drift bg-primary/90 [animation-delay:-5s]`}>
            from <span className="num font-display text-base">{formatGBPPence(monthly)}</span> a month
          </div>
        ) : null}
      </div>
    </div>
  );
}
