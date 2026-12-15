import type { Metadata } from 'next';
import {
  AboutSection, HeroSection, HowSection, InspirationsSection, QuoteSection, ReviewsSection, ServicesSection,
  WhySection, WorkSection,
} from '@/components/home/HomeSections';
import { HERO } from '@/lib/hero';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Westgate Floors — Hybrid, Timber & Laminate Flooring' },
  description: 'Premium hybrid, engineered timber and laminate flooring — supplied and expertly installed by Westgate Floors.',
  alternates: { canonical: '/' },
  // page openGraph replaces the layout's, so repeat its fields
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_AU', url: '/', images: [HERO.fallback] },
};

export default function Home() {
  return (
    <main>
      {/* the hero photo is the LCP image: fetch the right size for the screen straight away (React hoists these into <head>) */}
      <link rel="preload" as="image" imageSrcSet={HERO.desktop.srcSet} imageSizes={HERO.desktop.sizes} media={HERO.desktop.media} fetchPriority="high" />
      <link rel="preload" as="image" imageSrcSet={HERO.mobile.srcSet} imageSizes={HERO.mobile.sizes} media={HERO.mobile.media} fetchPriority="high" />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <WhySection />
      <HowSection />
      <InspirationsSection />
      <WorkSection />
      <ReviewsSection />
      <QuoteSection />
    </main>
  );
}
