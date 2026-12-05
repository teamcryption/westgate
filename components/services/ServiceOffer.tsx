import { CopyText } from '@/components/about/DeviceText';
import { CheckList } from '@/components/about/shared';
import { WipeMedia } from '@/components/motion/WipeMedia';
import { Split } from '@/components/motion/Split';
import { Button } from '@/components/ui/Button';
import { cx, vars } from '@/lib/utils';
import type { Offer } from './data';

/** One service row: wipe-in photo + numbered copy, tick list and CTA. */
export function ServiceOffer({ offer }: { offer: Offer }) {
  return (
    <article className={cx('sv-offer', offer.reverse && 'sv-offer--rev')} id={offer.id}>
      <WipeMedia className="sv-offer__media" src={offer.image.src} alt={offer.image.alt} />
      <div className="sv-offer__content">
        <span className="sv-offer__num" data-reveal="left">{offer.num}</span>
        <Split as="h3" mode="words" className="t-h2">{offer.title}</Split>
        <p className="sv-offer__desc" data-reveal="" style={vars({ '--d': '.2s' })}><CopyText prefix="sv" copy={offer.desc} /></p>
        <CheckList prefix="sv" items={offer.points} start={0.25} />
        <Button href={offer.cta.href} className={cx(offer.cta.className, 'sv-btn')} data-reveal="" style={vars({ '--d': '.4s' })}>
          {offer.cta.label}
        </Button>
      </div>
    </article>
  );
}
