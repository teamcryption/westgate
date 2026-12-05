import '@/styles/pages/about.css';
import type { Metadata } from 'next';
import { AboutIntro, AboutServe, AboutStock, AboutWhy } from '@/components/about/AboutSections';
import { PageHero } from '@/components/about/PageHero';
import { CtaBand } from '@/components/about/shared';
import { QUOTE_HREF, SITE_NAME } from '@/lib/site';

const HERO_IMAGE = '/assets/about-hero.webp';
const DESCRIPTION = 'Westgate Floors is a flooring supplier serving homeowners, builders, renovators and professional installers with a curated range of hybrid, engineered timber, herringbone and laminate floors.';

export const metadata: Metadata = {
  title: { absolute: 'About Westgate Floors — Curated Hybrid, Timber & Laminate Flooring' },
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Westgate Floors — Curated Hybrid, Timber & Laminate Flooring',
    description: DESCRIPTION,
    url: '/about',
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_AU',
    images: [{ url: HERO_IMAGE, alt: 'Open-plan living and dining room with a pale grey hybrid floor' }],
  },
};

export default function AboutPage() {
  return (
    <main className="ab-page">
      <PageHero
        prefix="ab"
        label="About Westgate Floors"
        crumb="About"
        title="About Westgate Floors"
        lead="A flooring supplier serving homeowners, builders, renovators and professional installers."
        image={{ src: HERO_IMAGE, alt: 'Open-plan living and dining room with a pale grey hybrid floor' }}
      />
      <AboutIntro />
      <AboutServe />
      <AboutStock />
      <AboutWhy />
      <CtaBand
        prefix="ab"
        title="Ready to choose your floor?"
        text={{
          d: 'Tell us the room, the subfloor and your budget — we’ll help you pick the right board and quote supply or supply & install.',
          m: 'Tell us the room, the subfloor and your budget — we’ll help you pick the right board.',
        }}
        actions={[
          { href: QUOTE_HREF, label: 'Get a free quote', className: 'btn--secondary' },
          { href: '/products', label: 'View products', className: 'ab-btn-ghost' },
        ]}
      />
    </main>
  );
}
