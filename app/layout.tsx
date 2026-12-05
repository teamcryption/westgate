import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque } from 'next/font/google';
import type { ReactNode } from 'react';
import { MotionManager } from '@/components/motion/MotionManager';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { WhatsAppFab } from '@/components/layout/WhatsAppFab';
import { SiteProvider } from '@/components/providers/SiteProvider';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '@/styles/globals.css';

// self-hosted by Next (no request to Google at runtime), swapped in without blocking the first paint.
// Variable font incl. the optical-size axis: big headings get the tighter display cut (as the design).
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-bricolage',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Westgate Floors — Hybrid, Timber & Laminate Flooring', template: '%s | Westgate Floors' },
  description: 'Premium hybrid, engineered timber and laminate flooring — supplied and expertly installed by Westgate Floors.',
  applicationName: SITE_NAME,
  icons: { icon: { url: '/assets/logo-symbol.svg', type: 'image/svg+xml' } },
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_AU' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f0ed' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <head>
        {/* motion styles only apply once JS is running — set before first paint */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <SiteProvider>
          <SiteHeader />
          <MobileMenu />
          {children}
          <SiteFooter />
          <WhatsAppFab />
          <MotionManager />
        </SiteProvider>
      </body>
    </html>
  );
}
