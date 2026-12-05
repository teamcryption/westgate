'use client';

/** Full-screen mobile menu. Scrolls on its own (data-lenis-prevent) so every link and CTA is reachable. */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CONTACT, MENU_PRODUCTS, NAV, PRODUCT_COUNT, QUOTE_HREF, SOCIAL, productHref } from '@/lib/site';
import { cx, vars } from '@/lib/utils';
import { Logo } from './Logo';

const chevron = { width: 22, height: 22 };

export function MobileMenu() {
  const { ui, setMenu } = useSite();
  const [productsOpen, setProductsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false); // swatches load the first time the menu opens
  useEffect(() => { if (ui.menuOpen) setLoaded(true); }, [ui.menuOpen]);
  const close = () => setMenu(false);

  return (
    <div className={cx('mobile-menu', ui.menuOpen && 'is-open')} id="mobileMenu" aria-hidden={!ui.menuOpen} data-lenis-prevent="" inert={!ui.menuOpen}>
      <div className="mobile-menu__top">
        <div className="mobile-menu__bar">
          <Logo />
          <button className="icon-btn-dark" type="button" aria-label="Close menu" onClick={close}>
            <Icon name="x" style={chevron} />
          </button>
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Mobile">
        {NAV.map((item, i) => item.mega ? (
          <div key={item.href} className={cx('mobile-nav__item mobile-nav__item--acc', productsOpen && 'is-expanded')} style={vars({ '--i': i })}>
            <button type="button" aria-expanded={productsOpen} onClick={() => setProductsOpen((o) => !o)}>
              {item.label} <Icon name="chevron" style={chevron} />
            </button>
            <div className="mobile-nav__panel"><div>
              <div className="m-products">
                {MENU_PRODUCTS.map((p) => (
                  <Link key={p.slug} className="m-product" href={productHref(p.slug)} onClick={close}>
                    <img src={loaded ? `/assets/mm-sw-${p.slug}.webp` : undefined} alt="" />
                    <span className="m-product__text"><span className="t-strong">{p.name}</span><span className="t-caption c-secondary">{p.code} · {p.thickness}</span></span>
                    <Icon name="arrow" size={18} />
                  </Link>
                ))}
              </div>
              <div className="m-products-all">
                <Button href="/products" className="btn--outline btn--block btn--sm" onClick={close}>View all {PRODUCT_COUNT} products</Button>
              </div>
            </div></div>
          </div>
        ) : (
          <div key={item.href} className="mobile-nav__item" style={vars({ '--i': i })}>
            <Link href={item.href} onClick={close}>{item.label} <Icon name="chevron-r" style={chevron} /></Link>
          </div>
        ))}
      </nav>

      <div className="mobile-menu__foot">
        <Button href={QUOTE_HREF} className="btn--block" style={{ padding: '14px 20px' }} iconClassName="ico--20" onClick={close}>Get a Quote</Button>
        <div className="mobile-menu__contact">
          <div className="mm-phones">
            <img src="/assets/icon-phone-muted.svg" alt="" />
            <a href={`tel:${CONTACT.phones[0].tel}`}>{CONTACT.phones[0].display}</a>
            <span aria-hidden="true">·</span>
            <a href={`tel:${CONTACT.phones[1].tel}`}>{CONTACT.phones[1].display}</a>
          </div>
          <a href={`mailto:${CONTACT.email}`}><img src="/assets/icon-mail-muted.svg" alt="" />{CONTACT.email}</a>
          <a href={SOCIAL.whatsapp} target="_blank" rel="noopener"><img src="/assets/icon-whatsapp-muted.svg" alt="" />WhatsApp us</a>
          <a href={SOCIAL.instagram} target="_blank" rel="noopener"><img src="/assets/icon-instagram-muted.svg" alt="" />@westgatefloors</a>
          <a href={SOCIAL.facebook} target="_blank" rel="noopener"><img src="/assets/icon-facebook-muted.svg" alt="" />Westgate Floors on Facebook</a>
        </div>
      </div>
    </div>
  );
}
