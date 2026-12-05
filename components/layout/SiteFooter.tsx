'use client';

/** Footer: the content drifts up from behind the page and the big wordmark rises out of its mask. */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@/components/providers/SiteProvider';
import { Button } from '@/components/ui/Button';
import { CONTACT, QUOTE_HREF, SOCIAL } from '@/lib/site';
import { clamp, lerp, vars } from '@/lib/utils';
import { Logo } from './Logo';

const COLUMNS: Array<{ title: string; links: Array<[string, string]> }> = [
  { title: 'Products', links: [['Hybrid flooring', '/products'], ['Engineered timber', '/products'], ['Herringbone', '/products'], ['Laminate', '/products']] },
  { title: 'Services', links: [['Supply only', '/services'], ['Supply & installation', '/services'], ['Trade supply', '/services']] },
  { title: 'Company', links: [['About us', '/about'], ['Product catalogue', '/products'], ['Contact', '/contact']] },
];

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLImageElement>(null);
  const near = useRef(false);
  const cur = useRef({ footer: 0, word: 0 });
  const [enabled, setEnabled] = useState(false);

  // only measure while the footer is on (or close to) the screen
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setEnabled(true);
    const el = footerRef.current;
    if (!el || !('IntersectionObserver' in window)) { near.current = true; return; }
    const io = new IntersectionObserver(([e]) => { near.current = e.isIntersecting; }, { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useFrame((_, vh) => {
    const footer = footerRef.current, inner = innerRef.current, word = wordRef.current;
    if (!near.current || !footer || !inner) return;
    let easing = false;
    const r = footer.getBoundingClientRect();
    const p = clamp((vh - r.top) / Math.min(r.height, vh));
    cur.current.footer = lerp(cur.current.footer, p, 0.14);
    if (Math.abs(cur.current.footer - p) > 0.0005) easing = true;
    inner.style.transform = `translate3d(0, ${(-(1 - cur.current.footer) * 100).toFixed(2)}px, 0)`;
    if (word?.parentElement) {
      const mr = word.parentElement.getBoundingClientRect();
      const q = clamp((vh - mr.top) / (mr.height + vh * 0.25));
      cur.current.word = lerp(cur.current.word, q, 0.14);
      if (Math.abs(cur.current.word - q) > 0.0005) easing = true;
      word.style.transform = `translate3d(0, ${((1 - cur.current.word) * 85).toFixed(2)}%, 0)`;
    }
    return easing;
  }, enabled);

  return (
    <footer className="site-footer" ref={footerRef}>
      <div className="footer-card">
        <div className="footer-card__inner" ref={innerRef}>
          <div className="footer-top">
            <div className="footer-brand" data-reveal="">
              <Logo variant="footer" />
              <p className="t-body-m">Curated hybrid, engineered timber, herringbone and laminate flooring for homeowners, builders, renovators and installers.</p>
              <Button href={QUOTE_HREF} className="btn--secondary">Get a Quote</Button>
            </div>
            <div className="footer-cols">
              {COLUMNS.map((col, i) => (
                <div key={col.title} className="footer-col" data-reveal="" style={vars({ '--d': `${(i + 1) * 0.05}s` })}>
                  <p className="t-strong">{col.title}</p>
                  <ul className="t-body-s">{col.links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
                </div>
              ))}
              <div className="footer-col" data-reveal="" style={vars({ '--d': '.2s' })}>
                <p className="t-strong">Contact</p>
                <ul className="t-body-s">
                  {CONTACT.phones.map((p) => <li key={p.tel}><a href={`tel:${p.tel}`}>{p.display}</a></li>)}
                  <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="footer-mark" aria-hidden="true">
            <img className="footer-mark__word" src="/assets/footer-big-wordmark.svg" alt="" ref={wordRef} />
            <img className="footer-mark__lines" src="/assets/footer-big-lines.svg" alt="" />
          </div>
          <div className="footer-divider" />
          <div className="footer-bottom">
            <p className="t-caption">© {new Date().getFullYear()} Westgate Floors. All rights reserved.</p>
            <div className="socials">
              <a href={SOCIAL.instagram} target="_blank" rel="noopener" aria-label="Instagram"><img src="/assets/icon-instagram.svg" alt="" /></a>
              <a href={SOCIAL.facebook} target="_blank" rel="noopener" aria-label="Facebook"><img src="/assets/icon-facebook.svg" alt="" width={20} height={20} /></a>
              <a href={SOCIAL.whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp"><img src="/assets/icon-whatsapp.svg" alt="" width={20} height={20} /></a>
            </div>
            <div className="legal t-nav"><a href="#">Privacy policy</a><a href="#">Terms</a><a href="/sitemap.xml">Sitemap</a></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
