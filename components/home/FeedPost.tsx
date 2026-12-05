/**
 * One Instagram-style post card of the "Selected work" feed (built-in and live posts alike).
 * `load` is false until the section comes near the screen, so the photos cost nothing on first load.
 * `clone` marks the copies the endless carousel renders on both sides (hidden from assistive tech).
 */
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/utils';
import type { FeedPostData } from './feedPosts';

type FeedPostProps = { post: FeedPostData; active: boolean; clone: boolean; load: boolean; index: number };

const TYPE_ICON = {
  video: { src: '/assets/icon-play.svg', alt: 'Video post', className: undefined },
  carousel: { src: '/assets/icon-layers-white.svg', alt: 'Carousel post', className: 'is-16' },
  photo: { src: '/assets/icon-layers-white.svg', alt: 'Photo post', className: undefined },
} as const;

export function FeedPost({ post, active, clone, load, index }: FeedPostProps) {
  const tab = clone ? -1 : undefined;
  const type = TYPE_ICON[post.kind];
  const mediaInner = (
    <>
      <img src={load ? post.image : undefined} alt={post.alt} decoding="async" />
      <span className="post__handle"><img src="/assets/icon-instagram-sm.svg" alt="" loading="lazy" decoding="async" />westgatefloors</span>
      <span className="post__type"><img className={type.className} src={type.src} alt={type.alt} loading="lazy" decoding="async" /></span>
      <p className="post__caption">{post.caption}</p>
      {post.sound && <span className="post__sound"><img src="/assets/icon-volume.svg" alt="" loading="lazy" decoding="async" /></span>}
    </>
  );
  const { chip } = post;

  return (
    <article className={cx('post', active && 'is-active')} data-i={index} aria-hidden={clone || undefined}>
      {post.permalink ? (
        <a className="post__media" href={post.permalink} target="_blank" rel="noopener" aria-label="Open this post on Instagram" tabIndex={tab}>
          {mediaInner}
        </a>
      ) : (
        <div className="post__media">{mediaInner}</div>
      )}
      {chip.kind === 'product' ? (
        <Link className="chip" href={chip.href} tabIndex={tab}>
          <img src={load ? chip.swatch : undefined} alt="" />
          <span className="chip__text"><span className="t-strong">{chip.name}</span><span className="t-caption">{chip.caption}</span></span>
          <Icon name="arrow-ur" size={18} />
        </Link>
      ) : (
        <a className="chip" href={chip.href} target="_blank" rel="noopener" tabIndex={tab}>
          <img src="/assets/icon-instagram-btn.svg" alt="" style={{ objectFit: 'contain', padding: 10, background: 'var(--bg-inverse)' }} />
          <span className="chip__text"><span className="t-strong">View on Instagram</span><span className="t-caption">@westgatefloors</span></span>
          <Icon name="arrow-ur" size={18} />
        </a>
      )}
    </article>
  );
}
