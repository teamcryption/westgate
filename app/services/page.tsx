import '@/styles/pages/services.css';
import type { Metadata } from 'next';
import { DeviceText } from '@/components/about/DeviceText';
import { PageHero } from '@/components/about/PageHero';
import { CtaBand, SectionHead } from '@/components/about/shared';
import { OFFERS, FAQS } from '@/components/services/data';
import { FaqList } from '@/components/services/Faq';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { ServiceOffer } from '@/components/services/ServiceOffer';
import { Button } from '@/components/ui/Button';
import { CONTACT, QUOTE_HREF, SITE_NAME } from '@/lib/site';
import { vars } from '@/lib/utils';

const TITLE = 'Our Services — Supply, Installation & Trade Supply | Westgate Floors';
const DESCRIPTION = 'Supply only, supply & professional installation, or trade supply — choose the level of help that suits your flooring project.';
const HERO_IMAGE = { src: '/assets/services-hero.webp', alt: 'Hotel-style bedroom with a dark timber-look floor' };
const PHONE = CONTACT.phones[0];

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/services' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/services',
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_AU',
    images: [{ url: HERO_IMAGE.src, alt: HERO_IMAGE.alt }],
  },
};

export default function ServicesPage() {
  return (
    <main className="sv-page">
      <PageHero
        prefix="sv"
        label="Our Services"
        crumb="Services"
        title="Our Services"
        leadDelay=".4s"
        lead={
          <DeviceText
            prefix="sv"
            d="Supply only, supply & professional installation, or trade supply — choose the level of help that suits your project."
            m="Supply only, supply & professional installation, or trade supply — the help that suits your project."
          />
        }
        image={HERO_IMAGE}
      />

      <section className="sv-offers">
        <SectionHead className="sv-head" eyebrow="(How we can help)" title="Three ways to work with us." titleStyle={{ maxWidth: 820 }} />
        {OFFERS.map((offer) => <ServiceOffer key={offer.id} offer={offer} />)}
      </section>

      <ProcessSection className="sv-how" />

      <section className="sv-faq" id="faq">
        <SectionHead className="sv-faq__head" eyebrow="(FAQ)" title="Questions, answered.">
          <p className="t-body-m c-secondary" data-reveal="" style={vars({ '--d': '.2s' })}>
            Can’t find what you need? Call <a href={`tel:${PHONE.tel}`}>{PHONE.display}</a> or send us a message<span className="sv-d"> — we reply quickly</span>.
          </p>
          <Button href="/contact" className="btn--outline sv-faq__btn" data-reveal="" style={vars({ '--d': '.3s' })}>Contact us</Button>
        </SectionHead>
        <FaqList items={FAQS} />
      </section>

      <CtaBand
        prefix="sv"
        title="Let’s plan your new floors."
        text={{
          d: 'Send us your room sizes or book a measure — we’ll come back with a clear quote for supply only or supply & install.',
          m: 'Send us your room sizes or book a measure — we’ll come back with a clear quote.',
        }}
        actions={[
          { href: QUOTE_HREF, label: 'Book a measure & quote', className: 'btn--secondary' },
          { href: `tel:${PHONE.tel}`, label: `Call ${PHONE.display}`, className: 'sv-btn-ghost' },
        ]}
      />
    </main>
  );
}
