/** "(Featured colour)" product callout — sidebar card on desktop, compact inline card on tablet / mobile. */
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { FEATURED } from './data';

export function FeaturedColour({ inline }: { inline?: boolean }) {
  if (inline) {
    return (
      <div className="ins-feature ins-feature--inline" data-reveal="up-md">
        <span className="eyebrow">(Featured colour)</span>
        <Link className="ins-feature__row" href={FEATURED.href}>
          <img src={FEATURED.image} alt="" loading="lazy" decoding="async" />
          <span><span className="ins-feature__title">{FEATURED.name}</span><span className="t-caption c-secondary">{FEATURED.code} · 9mm SPC hybrid</span></span>
        </Link>
        <Button href={FEATURED.quoteHref} className="btn--block btn--sm">Add to quote request</Button>
        <Button href="/products" className="btn--outline btn--block btn--sm">View colour</Button>
      </div>
    );
  }
  return (
    <div className="ins-feature" data-reveal="up-md">
      <span className="eyebrow">(Featured colour)</span>
      <Link className="ins-feature__swatch" href="/products">
        <img src={FEATURED.image} alt={`${FEATURED.name} plank texture`} loading="lazy" decoding="async" />
      </Link>
      <div className="ins-feature__name"><p className="t-h4">{FEATURED.name}</p><span className="ins-code">{FEATURED.code}</span></div>
      <p className="t-body-s c-secondary">9mm SPC hybrid · 1500 × 228 mm · 100% waterproof · Unilin click</p>
      <Button href={FEATURED.quoteHref} className="btn--block btn--sm">Add to quote request</Button>
      <Button href="/products" className="btn--outline btn--block btn--sm">View colour</Button>
    </div>
  );
}
