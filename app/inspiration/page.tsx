import '@/styles/pages/inspiration.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Split } from '@/components/motion/Split';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { FEATURED, HERO_IMAGE, MORE } from '@/components/inspiration/data';
import { FeaturedColour } from '@/components/inspiration/FeaturedColour';
import { HeroWipe } from '@/components/inspiration/HeroWipe';
import { InsArticle } from '@/components/inspiration/InsArticle';
import { ReadingProgress } from '@/components/inspiration/ReadingProgress';
import { ShareLinks } from '@/components/inspiration/ShareLinks';
import { StickyAside } from '@/components/inspiration/StickyAside';
import { StoryToc } from '@/components/inspiration/StoryToc';
import { vars } from '@/lib/utils';

const TITLE = 'Light Oak Kitchen & Living — Inspiration — Westgate Floors';
const DESCRIPTION = 'How an open-plan family kitchen and living room came together in one calm Light Natural Oak hybrid floor.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/inspiration' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/inspiration', type: 'article', images: [{ url: HERO_IMAGE }] },
};

export default function InspirationPage() {
  return (
    <>
      <ReadingProgress />

      <main className="ins">
        {/* ================= BREADCRUMB + HEAD ================= */}
        <nav className="ins-crumbs" aria-label="Breadcrumb" data-reveal="left" data-hero-reveal="">
          <Link href="/">Home</Link><Icon name="chevron-r" /><Link href="/#inspirations">Inspirations</Link><Icon name="chevron-r" /><span aria-current="page">Kitchen</span>
        </nav>

        <header className="ins-head">
          <div className="ins-head__title">
            <div className="ins-tags" data-reveal="" data-hero-reveal="" style={vars({ '--d': '.1s' })}>
              <span className="ins-tag ins-tag--accent">Kitchen</span><span className="ins-tag">Residential · 2026</span>
            </div>
            <Split as="h1" className="ins-head__h1" mode="chars" hero>Light Oak Kitchen &amp; Living</Split>
          </div>
          <div className="ins-head__intro">
            <p className="ins-head__lead" data-reveal="" data-hero-reveal="" style={vars({ '--d': '.35s' })}>An open-plan family kitchen and living room, finished in one calm, light oak floor that copes with spills, scuffs and a very excited dog.</p>
            <dl className="ins-meta" data-reveal="" data-hero-reveal="" style={vars({ '--d': '.45s' })}>
              <div><dt>Room</dt><dd>Kitchen &amp; living</dd></div>
              <div><dt>Floor</dt><dd><Link href={FEATURED.href}>{FEATURED.name}</Link></dd></div>
              <div><dt>Area</dt><dd>86 m² hybrid</dd></div>
              <div><dt>Read time</dt><dd>4 min read</dd></div>
            </dl>
          </div>
        </header>

        {/* ================= HERO IMAGE (scroll-linked wipe) ================= */}
        <div className="ins-hero">
          <HeroWipe />
        </div>

        {/* ================= ARTICLE BODY ================= */}
        <section className="ins-body">
          <StickyAside>
            <FeaturedColour />
            <StoryToc />
            <ShareLinks reveal style={vars({ '--d': '.2s' })} />
          </StickyAside>
          <InsArticle />
        </section>

        {/* ================= MORE INSPIRATIONS ================= */}
        <section className="ins-more">
          <div className="section-head">
            <div className="section-head__text">
              <span className="eyebrow" data-reveal="left">(More inspirations)</span>
              <Split as="h2" className="t-h2" mode="words">Keep exploring.</Split>
            </div>
            <Button href="/#inspirations" className="btn--outline btn--sm ins-more__all" data-reveal="" style={vars({ '--d': '.2s' })}>View all inspirations</Button>
          </div>
          <div className="ins-cards">
            {MORE.map((c, k) => (
              <Link key={c.title} className="project-card" href="/inspiration" data-reveal="up-md" style={vars({ '--d': k ? `.${k}s` : '0s' })}>
                <div className="project-card__img"><img src={c.img} alt={c.alt} loading="lazy" decoding="async" /><span className="tag">{c.tag}</span></div>
                <div className="project-card__meta">
                  <div className="project-card__meta-text">
                    <h3 className="t-h4">{c.title}</h3>
                    <p className="t-caption">{c.meta}<span className="ins-d">{c.metaD}</span> · {c.year}</p>
                  </div>
                  <span className="round-btn"><Icon name="arrow-ur" size={20} /></span>
                </div>
              </Link>
            ))}
          </div>
          <div className="ins-more__all-m"><Button href="/#inspirations" className="btn--outline btn--sm">View all inspirations</Button></div>
        </section>

        {/* ================= CTA ================= */}
        <section className="ins-cta">
          <div className="ins-cta__banner">
            <div className="ins-cta__text">
              <span className="eyebrow eyebrow--dark" data-reveal="left">(Love this look?)</span>
              <Split as="h2" className="t-h2" mode="words">Bring this look home.</Split>
              <p className="t-body-m" data-reveal="" style={vars({ '--d': '.2s' })}>Tell us about your space and we will send a tailored quote<span className="ins-d"> for {FEATURED.name}</span>, usually within one business day.</p>
            </div>
            <div className="ins-cta__actions" data-reveal="" style={vars({ '--d': '.3s' })}>
              <Button href={FEATURED.quoteHref} className="btn--secondary btn--sm">Request a quote</Button>
              <Button href="/products" className="btn--sm ins-btn-ghost">Browse all colours</Button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
