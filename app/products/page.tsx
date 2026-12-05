import type { Metadata } from 'next';
import Link from 'next/link';
import { Split } from '@/components/motion/Split';
import { ProductCatalogue } from '@/components/products/ProductCatalogue';
import { Button } from '@/components/ui/Button';
import { QUOTE_HREF } from '@/lib/site';
import { vars } from '@/lib/utils';
import '@/styles/pages/products.css';

const TITLE = 'Hybrid Flooring — Product Catalogue | Westgate Floors';
const DESCRIPTION = 'Ten waterproof SPC hybrid floors with a 2mm IXPE acoustic underlay, in 7mm and 8mm — supply only or supply & install.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/products' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/products', images: [{ url: '/assets/catalogue-hero.webp' }] },
};

type Feature = { icon: string; title: [desktop: string, mobile?: string]; text: [desktop: string, mobile: string] };

const FEATURES: Feature[] = [
  { icon: 'droplets', title: ['100% waterproof'], text: ['Ideal for kitchens, bathrooms and laundries in everyday Australian homes.', 'Ideal for kitchens, bathrooms and laundries.'] },
  { icon: 'shield', title: ['Scratch & wear resistant', 'Scratch resistant'], text: ['Excellent resistance against scratches, pets and heavy daily foot traffic.', 'Handles pets and heavy daily foot traffic.'] },
  { icon: 'volume', title: ['Acoustic underlay'], text: ['2mm IXPE underlay for a soft feel underfoot and effective sound reduction.', '2mm IXPE for a soft, quiet feel underfoot.'] },
  { icon: 'puzzle', title: ['Click-lock install'], text: ['Reliable click-lock fitting system for a simple, fast and tidy installation.', 'Simple, fast and tidy installation.'] },
];

/** desktop / mobile copy pair */
function Responsive({ d, m }: { d: string; m: string }) {
  return <><span className="only-d">{d}</span><span className="only-m">{m}</span></>;
}

export default function ProductsPage() {
  return (
    <main>
      <div className="cat-main">
        {/* ================= PAGE HERO ================= */}
        <section className="cat-hero" aria-label="Hybrid Flooring">
          <div className="cat-hero__card">
            <div className="cat-hero__media">
              <img src="/assets/catalogue-hero.webp" alt="Dining nook with a pedestal table on light oak hybrid flooring behind fluted glass" fetchPriority="high" />
            </div>
            <nav className="crumbs" aria-label="Breadcrumb" data-reveal data-hero-reveal style={vars({ '--d': '.1s' })}>
              <Link href="/">Home</Link><img src="/assets/catalogue-chevron-right.svg" alt="" /><span aria-current="page">Hybrid Flooring</span>
            </nav>
            <Split as="h1" mode="chars" hero className="cat-hero__title">Hybrid Flooring</Split>
            <p className="cat-hero__lead" data-reveal data-hero-reveal style={vars({ '--d': '.45s' })}>
              <Responsive
                d="Waterproof SPC hybrid floors made from 100% virgin SPC with a 2mm IXPE acoustic underlay. Ten modern colours in 7mm and 8mm — supply only or supply & install."
                m="Waterproof SPC hybrid floors with a 2mm IXPE acoustic underlay. Ten modern colours in 7mm and 8mm."
              />
            </p>
          </div>
        </section>

        {/* ================= TOOLBAR + GRID ================= */}
        <ProductCatalogue />

        {/* ================= WHY HYBRID ================= */}
        <section className="cat-why" aria-label="Why Westgate hybrid">
          <div className="cat-why__card">
            <div className="cat-why__head">
              <div className="cat-why__heading">
                <span className="eyebrow" data-reveal="left">(Why Westgate hybrid)</span>
                <Split as="h2" className="t-h2">Built for real Australian homes.</Split>
              </div>
              <p className="cat-why__note" data-reveal style={vars({ '--d': '.2s' })}>7mm (5mm SPC + 2mm IXPE) and 8mm (6mm SPC + 2mm IXPE) constructions.</p>
            </div>
            <div className="cat-why__grid">
              {FEATURES.map((f, i) => (
                <div key={f.icon} className="cat-feat" data-reveal="up-md" style={vars({ '--d': i ? `.${i}s` : '0s' })}>
                  <div className="icon-box"><img src={`/assets/catalogue-${f.icon}.svg`} alt="" loading="lazy" decoding="async" /></div>
                  <h3 className="t-h4">{f.title[1] ? <Responsive d={f.title[0]} m={f.title[1]} /> : f.title[0]}</h3>
                  <p className="t-body-s"><Responsive d={f.text[0]} m={f.text[1]} /></p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className="cat-cta" aria-label="Request samples">
          <div className="cat-cta__card">
            <div className="cat-cta__text">
              <span className="eyebrow eyebrow--dark" data-reveal="left">(Not sure yet?)</span>
              <Split as="h2" className="t-h2">See the colours in your own light.</Split>
              <p className="t-body-m" data-reveal style={vars({ '--d': '.2s' })}>
                Request free samples or send us your room sizes — we’ll recommend the right board and quote supply or supply &amp; install.
              </p>
            </div>
            <div className="cat-cta__actions">
              <Button href="/contact" className="btn--secondary" data-reveal style={vars({ '--d': '.3s' })}>Request free samples</Button>
              <Button href={QUOTE_HREF} className="btn--ghost-light" data-reveal style={vars({ '--d': '.4s' })}>Get a quote</Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
