'use client';

/** "Share this story": Instagram profile + a Facebook share link for the current page URL (set on the client). */
import { useEffect, useState, type CSSProperties } from 'react';
import { SOCIAL } from '@/lib/site';
import { cx } from '@/lib/utils';

const FB_SHARER = 'https://www.facebook.com/sharer/sharer.php';

type Props = { inline?: boolean; reveal?: boolean; style?: CSSProperties };

export function ShareLinks({ inline, reveal, style }: Props) {
  const [fbHref, setFbHref] = useState(FB_SHARER);
  useEffect(() => { setFbHref(`${FB_SHARER}?u=${encodeURIComponent(window.location.href)}`); }, []);

  return (
    <div className={cx('ins-share', inline && 'ins-share--inline')} data-reveal={reveal ? 'up-md' : undefined} style={style}>
      <span>Share this story</span>
      <a href={SOCIAL.instagram} target="_blank" rel="noopener" aria-label="Westgate Floors on Instagram"><img src="/assets/article-instagram.svg" alt="" /></a>
      <a href={fbHref} target="_blank" rel="noopener" aria-label="Share on Facebook" data-ins-fb=""><img src="/assets/article-facebook.svg" alt="" /></a>
    </div>
  );
}
