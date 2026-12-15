'use client';

/**
 * Floating header: hides on scroll down, returns on scroll up.
 * "Hybrid Flooring" opens the products mega menu — on hover with a mouse (a click then goes to
 * /products), on touch the first tap opens it and a second tap follows the link.
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useFrame, useSite } from '@/components/providers/SiteProvider';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { MENU_PRODUCTS, NAV, PRODUCT_COUNT, QUOTE_HREF, productHref } from '@/lib/site';
import { cx, vars } from '@/lib/utils';
import { Logo } from './Logo';

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

export function SiteHeader() {
  const pathname = usePathname();
  const { ui, setMega, setMenu } = useSite();
  const headerRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);
  const closeTimer = useRef<number | undefined>(undefined);
  const [canHover, setCanHover] = useState(false);
  // mega-menu photos are only fetched once they are about to be seen (or warmed on desktop when idle)
  const [megaWarm, setMegaWarm] = useState(false);

  useEffect(() => {
    const hover = window.matchMedia('(hover: hover)').matches;
    setCanHover(hover);
    if (!hover || !window.matchMedia('(min-width: 1024px)').matches) return;
    const warm = () => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (idle) idle(() => setMegaWarm(true), { timeout: 4000 }); else setTimeout(() => setMegaWarm(true), 2500);
    };
    if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm, { once: true });
  }, []);
  useEffect(() => { if (ui.megaOpen) setMegaWarm(true); }, [ui.megaOpen]);

  // hide on scroll down / show on scroll up
  useFrame((y) => {
    const el = headerRef.current;
    if (!el) return;
    el.classList.toggle('is-scrolled', y > 20);
    if (!ui.megaOpen && !ui.menuOpen) {
      if (y > 240 && y > lastY.current + 2) el.classList.add('is-hidden');
      else if (y < lastY.current - 2 || y <= 240) el.classList.remove('is-hidden');
    }
    lastY.current = y;
  });

  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMegaSoon = () => { closeTimer.current = window.setTimeout(() => setMega(false), 220); };
  const onMegaToggleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (canHover) { setMega(false); return; }       // mouse: the link goes to /products
    if (ui.megaOpen) return;                          // touch, second tap: follow the link
    e.preventDefault();                               // touch, first tap: open the dropdown
    openMega();
  };

  return (
    <>
      <header className="site-header" id="siteHeader" ref={headerRef}>
        <div className="header-bar">
          <Logo />
          <nav className="main-nav" aria-label="Main">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              if (item.mega) {
                return (
                  <Link
                    key={item.href}
                    className={cx('nav-link', active && 'is-active')}
                    href={item.href}
                    aria-expanded={ui.megaOpen}
                    aria-controls="megaMenu"
                    onClick={onMegaToggleClick}
                    onMouseEnter={canHover ? openMega : undefined}
                    onMouseLeave={canHover ? closeMegaSoon : undefined}
                  >
                    {item.label} <Icon name="chevron" size={16} />
                  </Link>
                );
              }
              return (
                <Link key={item.href} className={cx('nav-link', active && 'is-active')} href={item.href} aria-current={active && item.href !== '/' ? 'page' : undefined}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="header-actions">
            <Button href={QUOTE_HREF} className="btn--primary-lg">Get a Quote</Button>
            <Link className="header-quote-sm" href={QUOTE_HREF}>Quote</Link>
            <button className="menu-toggle" type="button" aria-label="Open menu" aria-controls="mobileMenu" aria-expanded={ui.menuOpen} onClick={() => setMenu(true)}>
              <span /><span /><span />
            </button>
          </div>
        </div>

        {/* Products mega menu */}
        <div
          className={cx('mega', ui.megaOpen && 'is-open')}
          id="megaMenu"
          onMouseEnter={canHover ? () => clearTimeout(closeTimer.current) : undefined}
          onMouseLeave={canHover ? closeMegaSoon : undefined}
        >
          <div className="mega__intro">
            <div className="mega__intro-text">
              <span className="eyebrow">(Product Catalogue)</span>
              <p className="t-h3">Hybrid Flooring</p>
              <p className="t-body-s c-secondary">{PRODUCT_COUNT} waterproof SPC hybrid floors with a 2mm IXPE acoustic underlay — in 7mm and 9mm.</p>
            </div>
            <div className="mega__intro-actions">
              <Button href="/products" className="btn--block" onClick={() => setMega(false)}>View all products</Button>
              <Button href="/contact" className="btn--outline btn--block" icon={null} onClick={() => setMega(false)}>Request samples</Button>
            </div>
          </div>
          <div className="mega__grid" data-lenis-prevent="">
            {MENU_PRODUCTS.map((p, i) => (
              <Link key={p.slug} className="mega-card" style={vars({ '--i': Math.min(i, 11) })} href={productHref(p.slug)} onClick={() => setMega(false)}>
                <div className="mega-card__img">
                  <img src={megaWarm ? `/assets/mega/prod-${p.slug}.webp` : undefined} alt={p.megaAlt} />
                  <img className="mega-card__sw" src={megaWarm ? `/assets/prod-sw-${p.slug}.webp` : undefined} alt="" />
                </div>
                <div className="mega-card__info"><p className="t-strong">{p.name}</p><p className="t-caption c-secondary">{p.code} · {p.thickness}</p></div>
                <div className="mega-card__foot">View product <Icon name="arrow" size={16} /></div>
              </Link>
            ))}
          </div>
        </div>
      </header>
      <div className={cx('scrim', ui.megaOpen && 'is-on')} onClick={() => setMega(false)} />
    </>
  );
}
