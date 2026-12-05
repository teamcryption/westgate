/** About page sections (server components). */
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { vars } from '@/lib/utils';
import { CopyText, DeviceText } from './DeviceText';
import { AUDIENCES, CATEGORIES, WHY_POINTS } from './data';
import { CheckList, SectionHead } from './shared';
import { WipeMedia } from '@/components/motion/WipeMedia';

export function AboutIntro() {
  return (
    <section className="ab-intro">
      <SectionHead className="ab-intro__head" eyebrow="(Who we are)" title="Floors we would choose for our own homes." />
      <div className="ab-intro__body">
        <p className="ab-intro__lead" data-reveal="" style={vars({ '--d': '.2s' })}>
          <DeviceText
            prefix="ab"
            d="We specialise in a curated selection of flooring types — engineered timber, herringbone, laminate and hybrid flooring. Rather than offering every product on the market, we have handpicked options we would personally choose for our own homes."
            m="We specialise in a curated selection — engineered timber, herringbone, laminate and hybrid flooring — handpicked options we would personally choose for our own homes."
          />
        </p>
        <p className="t-body-m c-secondary" data-reveal="" style={vars({ '--d': '.3s' })}>
          <DeviceText
            prefix="ab"
            d="Each one is carefully evaluated for durability, ease of installation and the final aesthetic once furniture is in place. We provide consistent pricing, clear delivery timelines and direct, accurate information on stock availability — so you can quote your clients with complete confidence. We are ready to assist whenever you need us."
            m="Each one is evaluated for durability, ease of installation and the final look once furniture is in place. We provide consistent pricing, clear delivery timelines and accurate stock information — so you can quote your clients with complete confidence."
          />
        </p>
      </div>
    </section>
  );
}

export function AboutServe() {
  return (
    <section className="ab-serve">
      <SectionHead className="ab-head" eyebrow="(Who we serve)" title="One supplier for every kind of project." titleStyle={{ maxWidth: 820 }} />
      <div className="ab-serve__grid">
        {AUDIENCES.map((a, i) => (
          <div key={a.title} className="ab-serve-card" data-reveal="up-md" style={vars({ '--d': i ? `.${i}s` : '0s' })}>
            <div className="icon-box"><img src={a.icon} alt="" /></div>
            <div className="ab-serve-card__text">
              <h3 className="t-h4">{a.title}</h3>
              <p className="t-body-s"><CopyText prefix="ab" copy={a.text} /></p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutStock() {
  return (
    <section className="ab-stock">
      <div className="ab-stock__head">
        <SectionHead className="ab-head" style={{ maxWidth: 663 }} eyebrow="(What we stock)" title="A curated range, not an endless catalogue." />
        <Button href="/products" className="btn--outline ab-stock__btn" data-reveal="" style={vars({ '--d': '.3s' })}>Browse hybrid flooring</Button>
      </div>
      <div className="ab-stock__grid">
        {CATEGORIES.map((c, i) => (
          <Link key={c.title} className="ab-cat" href={c.href} data-reveal="up-lg" style={vars({ '--d': i ? `.${i}s` : '0s' })}>
            <img className="ab-cat__img" src={c.img} alt={c.alt} loading="lazy" decoding="async" />
            <h3 className="ab-cat__title">{c.title}</h3>
            <span className="ab-cat__meta"><DeviceText prefix="ab" d={c.meta.d} m={c.meta.m} /><img src="/assets/about-arrow-r16.svg" alt="" /></span>
          </Link>
        ))}
      </div>
      <Button href="/products" className="btn--outline ab-stock__btn-m" data-reveal="">Browse hybrid flooring</Button>
    </section>
  );
}

export function AboutWhy() {
  return (
    <section className="ab-why">
      <div className="ab-why__card">
        <WipeMedia className="ab-why__media" src="/assets/about-why.webp" alt="Modern dark kitchen with a grey oak-look hybrid floor" />
        <SectionHead className="ab-why__content" dark eyebrow="(Why choose Westgate)" title="Quality you can feel, support you can count on.">
          <CheckList prefix="ab" items={WHY_POINTS} />
        </SectionHead>
      </div>
    </section>
  );
}
