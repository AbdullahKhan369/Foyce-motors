import Link from 'next/link';
import { SITE_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';
import {
  FULL_VIEWBOX,
  MARK_RED_PATH,
  MARK_VIEWBOX,
  MARK_WHITE_PATH,
  TAG_RED_PATH,
  TAG_WHITE_PATH,
  WORD_PATH,
  WORD_VIEWBOX,
} from '@/components/brand/logo-paths';

const heights = {
  sm: 'h-[15px]',
  md: 'h-[19px] sm:h-[22px]',
  lg: 'h-[26px] sm:h-[32px]',
} as const;

const RED = '#ff1a1a';

/** Wordmark only. Letters use currentColor, so it turns white on navy and navy on white. */
export function Wordmark({ className }: { className?: string }) {
  const { x, y, w, h } = WORD_VIEWBOX;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={cn('w-auto', className)} role="img" aria-label={SITE_NAME} fill="currentColor">
      <path fillRule="evenodd" d={WORD_PATH} />
    </svg>
  );
}

/** The rear-view car on its own. The outline uses currentColor, the tail lights are always red. */
export function CarMark({ className, lights = true }: { className?: string; lights?: boolean }) {
  const { x, y, w, h } = MARK_VIEWBOX;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={cn('w-auto', className)} role="img" aria-label="" fill="currentColor">
      <path fillRule="evenodd" d={MARK_WHITE_PATH} />
      {lights ? <path fillRule="evenodd" d={MARK_RED_PATH} fill={RED} className="animate-light-pulse" /> : null}
    </svg>
  );
}

/** Full lockup: car, wordmark and tagline. */
export function FullLogo({ className }: { className?: string }) {
  const { x, y, w, h } = FULL_VIEWBOX;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={cn('w-auto', className)} role="img" aria-label={`${SITE_NAME}. Drive the difference`} fill="currentColor">
      <path fillRule="evenodd" d={MARK_WHITE_PATH} />
      <path fillRule="evenodd" d={MARK_RED_PATH} fill={RED} />
      <path fillRule="evenodd" d={WORD_PATH} />
      <path fillRule="evenodd" d={TAG_WHITE_PATH} />
      <path fillRule="evenodd" d={TAG_RED_PATH} fill={RED} />
    </svg>
  );
}

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  /** false: show the square F icon instead of the wordmark (for tight spaces). */
  showName?: boolean;
  name?: string;
  href?: string | null;
  /** Force white letters (for use on the navy hero/footer). */
  onDark?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showName = true, name = SITE_NAME, href = '/', onDark = false, className }: LogoProps) {
  const content = showName ? (
    <Wordmark className={cn(heights[size], onDark ? 'text-white' : 'text-foreground')} />
  ) : (
    <img src="/brand/foyce-favicon.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" />
  );

  const classes = cn('inline-flex items-center', className);
  if (href === null) return <span className={classes}>{content}</span>;
  return (
    <Link
      href={href}
      className={cn(classes, 'rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background')}
      aria-label={name}
    >
      {content}
    </Link>
  );
}
