import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Split } from '@/components/motion/Split';
import { AreaCalculatorModal } from '@/components/products/AreaCalculatorModal';
import { BoxCalculator } from '@/components/products/BoxCalculator';
import { CalculatorProvider } from '@/components/products/CalculatorContext';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductGallery } from '@/components/products/ProductGallery';
import { SpecList } from '@/components/products/SpecList';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import {
  PRODUCTS, aboutBullets, defaultThick, getProduct, getRelated, plankSize, productMeta, productSpecs,
  productSubtitle, quoteHref, rangeFacts, thickBadge,
} from '@/lib/products';
import { productHref } from '@/lib/site';
import { vars } from '@/lib/utils';
import '@/styles/pages/products.css';
import '@/styles/pages/product.css';

type Params = { slug: string };
type PageProps = { params: Promise<Params> };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const { title, description } = productMeta(product);
  const image = product.photos[0];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: productHref(product.slug) },
    openGraph: { title, description, url: productHref(product.slug), images: [{ url: image.src, alt: image.alt }] },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const badge = thickBadge(p);
  const { box, availability } = rangeFacts(p);

  return (
    <main>
      <CalculatorProvider>
        <div className="cat-main pdp">
          {/* ================= BREADCRUMB ================= */}
          <nav className="pdp-crumbs crumbs" aria-label="Breadcrumb" data-reveal data-hero-reveal>
            <Link href="/">Home</Link><Icon name="chevron-r" /><Link href="/products">Hybrid Flooring</Link><Icon name="chevron-r" /><span aria-current="page">{p.name}</span>
          </nav>

          {/* ================= PRODUCT MAIN ================= */}
          <section className="pdp-main" aria-label={p.name}>
            <ProductGallery
              name={p.name}
              photos={p.photos}
              badge={<span className="pdp-badge"><span className="only-d">Available in {badge}</span><span className="only-m">{badge}</span></span>}
            />

            <div className="pdp-info">
              <div className="pdp-title">
                <span className="eyebrow" data-reveal="left" data-hero-reveal style={vars({ '--d': '.15s' })}>(Hybrid SPC · {p.code})</span>
                <Split as="h1" mode="chars" hero className="pdp-title__h" style={vars({ '--base': '.1s' })}>{p.name}</Split>
                <p className="pdp-title__sub" data-reveal data-hero-reveal style={vars({ '--d': '.35s' })}>{productSubtitle(p)}</p>
              </div>

              <BoxCalculator thickness={defaultThick(p)} plankSize={plankSize(p)} box={box} availability={availability}>
                <Button href={quoteHref(p)} className="btn--block pdp-add">Add to quote request</Button>
              </BoxCalculator>

              <div className="pdp-note" data-reveal data-hero-reveal style={vars({ '--d': '.55s' })}>
                <img src="/assets/pdp-icon-info.svg" alt="" />
                <p>No prices online — add this floor to your quote request and our team will send you pricing, stock availability and delivery details.</p>
              </div>
              <p className="pdp-delivery" data-reveal data-hero-reveal style={vars({ '--d': '.6s' })}>
                <img src="/assets/pdp-icon-truck.svg" alt="" /><span>Need delivery?</span>
                <Link href="/contact"><span className="only-d">Request a delivery quote</span><span className="only-m">Request a quote</span></Link>
              </p>
            </div>
          </section>

          {/* ================= DETAILS ================= */}
          <section className="pdp-details" aria-label="About this flooring">
            <div className="pdp-about">
              <span className="eyebrow" data-reveal="left">(About this flooring)</span>
              <Split as="h2" className="t-h2">{p.about.heading}</Split>
              <p className="t-body-m" data-reveal style={vars({ '--d': '.2s' })}>{p.about.body}</p>
              <ul className="pdp-bullets">
                {aboutBullets(p).map((text, i) => (
                  <li key={text} data-reveal style={vars({ '--d': `${(0.1 + i * 0.05).toFixed(2)}s` })}>
                    <span className="pdp-bullets__check"><img src="/assets/pdp-icon-check.svg" alt="" loading="lazy" decoding="async" /></span>{text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pdp-specs" data-reveal="up-md" style={vars({ '--d': '.15s' })}>
              <h3 className="t-h4">Product info</h3>
              <SpecList specs={productSpecs(p)} />
            </div>
          </section>

          {/* ================= YOU MAY ALSO LIKE ================= */}
          <section className="pdp-related" aria-label="You may also like">
            <div className="section-head">
              <div className="section-head__text">
                <span className="eyebrow" data-reveal="left">(You may also like)</span>
                <Split as="h2" className="t-h2">{p.relatedHeading}</Split>
              </div>
              <Button href="/products" className="btn--outline only-d" data-reveal style={vars({ '--d': '.3s' })}>View all products</Button>
            </div>
            <div className="pdp-related__grid">
              {getRelated(p).map((r, i) => <ProductCard key={r.slug} product={r} index={i} />)}
            </div>
            <Button href="/products" className="btn--outline btn--block only-m pdp-related__all" iconClassName="ico--20">View all products</Button>
          </section>
        </div>

        {/* ================= AREA CALCULATOR (modal / bottom sheet) ================= */}
        <AreaCalculatorModal />
      </CalculatorProvider>
    </main>
  );
}
