import Link from 'next/link';
import { cx } from '@/lib/utils';

/** Westgate logo: symbol + wordmark + lines. `variant="footer"` uses the light footer artwork. */
export function Logo({ variant = 'default', className }: { variant?: 'default' | 'footer'; className?: string }) {
  const p = variant === 'footer' ? '/assets/footer-logo-' : '/assets/logo-';
  return (
    <Link className={cx('logo', variant === 'footer' && 'logo--footer', className)} href="/" aria-label="Westgate Floors — home">
      <img className="logo__symbol" src={`${p}symbol.svg`} alt="" />
      <img className="logo__word" src={`${p}wordmark.svg`} alt="" />
      <img className="logo__lines" src={`${p}lines.svg`} alt="" />
    </Link>
  );
}
