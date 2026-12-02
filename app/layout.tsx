import type { Metadata, Viewport } from 'next';
import { Figtree, Saira } from 'next/font/google';
import { cookies } from 'next/headers';
import './globals.css';
import { PRICE_MODE_COOKIE } from '@/lib/constants';
import { getSiteContent, t } from '@/lib/site-content';
import { getFinanceSettings } from '@/lib/site-settings';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { FinanceProvider } from '@/components/providers/FinanceProvider';
import { ToastProvider } from '@/components/ui/Toast';
import type { PriceMode } from '@/types/database';

const figtree = Figtree({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// Saira has a width axis. The display face uses its widest setting to echo the logo.
const saira = Saira({ subsets: ['latin'], variable: '--font-display', display: 'swap', axes: ['wdth'] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

function metadataBase(): URL {
  try {
    return new URL(siteUrl);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  const name = t(content, 'site_name');
  const description = t(content, 'seo_description');
  return {
    metadataBase: metadataBase(),
    title: { default: t(content, 'seo_title'), template: `%s | ${name}` },
    description,
    applicationName: name,
    openGraph: {
      type: 'website',
      locale: 'en_GB',
      siteName: name,
      title: t(content, 'seo_title'),
      description,
      images: [{ url: '/brand/foyce-logo-on-navy.png', alt: name }],
    },
    twitter: { card: 'summary_large_image', title: t(content, 'seo_title'), description },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#010066' },
    { media: '(prefers-color-scheme: dark)', color: '#05061f' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieMode = cookies().get(PRICE_MODE_COOKIE)?.value;
  const initialMode: PriceMode = cookieMode === 'finance' ? 'finance' : 'cash';
  const settings = await getFinanceSettings();

  return (
    <html lang="en-GB" suppressHydrationWarning className={`${figtree.variable} ${saira.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <ToastProvider>
            <FinanceProvider settings={settings} initialMode={initialMode}>
              {children}
            </FinanceProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
