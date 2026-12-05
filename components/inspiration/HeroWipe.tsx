/** Story hero photo: wipes open with scroll (shared WipeMedia) + the featured-colour tag. */
import Link from 'next/link';
import { WipeMedia } from '@/components/motion/WipeMedia';
import { FEATURED, HERO_IMAGE } from './data';

export function HeroWipe() {
  return (
    <WipeMedia
      className="ins-hero__media"
      src={HERO_IMAGE}
      alt="Light oak kitchen with a stone waterfall island, timber stools and the living room beyond"
      priority
    >
      <Link className="ins-hero__tag" href={FEATURED.href}>
        <img src="/assets/article-layers.svg" alt="" width={16} height={16} />
        {FEATURED.name} · {FEATURED.code}<span className="ins-d">{' '}throughout</span>
      </Link>
    </WipeMedia>
  );
}
