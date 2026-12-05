/**
 * The shared product card — catalogue grid and "You may also like" on product pages.
 * Markup mirrors the legacy .pcard so styles/pages/products.css applies unchanged.
 */
import Link from 'next/link';
import type { Ref } from 'react';
import { ButtonLabel } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cardDims, type Product } from '@/lib/products';
import { productHref } from '@/lib/site';
import { vars } from '@/lib/utils';

type ProductCardProps = {
  product: Product;
  /** position in its grid — staggers the reveal in rows of three */
  index: number;
  hidden?: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

export function ProductCard({ product: p, index, hidden, ref }: ProductCardProps) {
  return (
    <Link
      ref={ref}
      className="pcard"
      href={productHref(p.slug)}
      hidden={hidden}
      data-reveal="up-md"
      style={vars({ '--d': `${((index % 3) / 10).toFixed(1)}s` })}
      data-thick={p.thick.join(' ')}
      data-tone={p.tone}
      data-name={p.name}
      data-order={p.order}
    >
      <div className="pcard__img">
        <img src={p.card.image} alt={`${p.name} hybrid floor in a living space`} loading="lazy" decoding="async" />
        {p.card.swatchMobile ? (
          <picture className="pcard__sw">
            <source media="(max-width: 767px)" srcSet={p.card.swatchMobile} />
            <img src={p.card.swatch} alt="" loading="lazy" decoding="async" />
          </picture>
        ) : (
          <span className="pcard__sw"><img src={p.card.swatch} alt="" loading="lazy" decoding="async" /></span>
        )}
      </div>
      <div className="pcard__info">
        <p className="pcard__code">{p.code}</p>
        <h3 className="pcard__name">{p.name}</h3>
        <p className="pcard__spec"><span>{cardDims(p)}</span><span className="pcard__spec-x"> · {p.construction}</span></p>
      </div>
      <span className="btn btn--block"><ButtonLabel>View product</ButtonLabel><Icon name="arrow" /></span>
    </Link>
  );
}
