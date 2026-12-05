import type { Metadata } from 'next';
import {
  AboutSection, HeroSection, HowSection, InspirationsSection, QuoteSection, ReviewsSection, ServicesSection,
  WhySection, WorkSection,
} from '@/components/home/HomeSections';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Westgate Floors — Hybrid, Timber & Laminate Flooring' },
  description: 'Premium hybrid, engineered timber and laminate flooring — supplied and expertly installed by Westgate Floors.',
  alternates: { canonical: '/' },
  // page openGraph replaces the layout's, so repeat its fields
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_AU', url: '/', images: ['/assets/hero.webp'] },
};

export default function Home() {
  return (
    <main>
      {/* the hero photo is the LCP image: fetch the right size for the screen straight away (React hoists these into <head>) */}
      <link rel="preload" as="image" href="/assets/hero.webp" media="(min-width: 768px)" fetchPriority="high" />
      <link rel="preload" as="image" href="/assets/hero-mobile.webp" media="(max-width: 767px)" fetchPriority="high" />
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
