'use client';

/**
 * Inner-page hero banner (About, Services): breadcrumb, letter-rise title, lead and a parallax photo.
 * MotionManager adds .is-shown to [data-page-hero] (banner opens from an inset) after each route change.
 *
 *   <PageHero prefix="ab" label="About Westgate Floors" crumb="About" title="About Westgate Floors"
 *     lead="…" image={{ src: '/assets/about-hero.webp', alt: '…' }} />
 * Classes follow the page CSS: `${prefix}-hero`, `${prefix}-hero__banner`, `${prefix}-crumbs`, …
 */
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { usePageHeroParallax } from '@/components/motion/hooks';
import { Split } from '@/components/motion/Split';
import { vars } from '@/lib/utils';

type PageHeroProps = {
  /** CSS prefix of the page: "ab" (About) or "sv" (Services) */
  prefix: string;
  /** aria-label of the section */
  label: string;
  /** current page name in the breadcrumb */
  crumb: string;
  title: ReactNode;
  lead: ReactNode;
  /** reveal delay of the lead, e.g. ".45s" */
  leadDelay?: string;
  image: { src: string; alt: string };
};

export function PageHero({ prefix, label, crumb, title, lead, leadDelay = '.45s', image }: PageHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  usePageHeroParallax(heroRef, mediaRef);

  return (
    <section ref={heroRef} className={`${prefix}-hero`} aria-label={label} data-page-hero="">
      <div className={`${prefix}-hero__banner`}>
        <div ref={mediaRef} className={`${prefix}-hero__media`} data-page-hero-media="">
          <img src={image.src} alt={image.alt} fetchPriority="high" />
        </div>
        <div className={`${prefix}-hero__content`}>
          <nav className={`${prefix}-crumbs`} aria-label="Breadcrumb" data-reveal="" data-hero-reveal="" style={vars({ '--d': '.1s' })}>
            <Link href="/">Home</Link><img src="/assets/about-chev.svg" alt="" /><span aria-current="page">{crumb}</span>
          </nav>
          <Split as="h1" mode="chars" hero className={`${prefix}-hero__title`}>{title}</Split>
          <p className={`${prefix}-hero__lead`} data-reveal="" data-hero-reveal="" style={vars({ '--d': leadDelay })}>{lead}</p>
        </div>
      </div>
    </section>
  );
}
