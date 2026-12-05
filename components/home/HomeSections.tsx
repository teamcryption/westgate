/**
 * Home page sections (server components). Interactive parts are small client islands:
 * HeroMedia (parallax), WipeMedia (service photos), HowItWorks (pinned steps),
 * InstagramFeed (carousel), ReviewCarousel (mobile dots) and QuoteForm.
 */
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Split } from '@/components/motion/Split';
import { Button, ButtonLabel } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CONTACT, SOCIAL } from '@/lib/site';
import { vars } from '@/lib/utils';
import { FEATURES, PROJECTS, REVIEWS, SERVICES, type Service } from './data';
import { HeroMedia } from './HeroMedia';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { InstagramFeed } from './InstagramFeed';
import { QuoteForm } from './QuoteForm';
import { ReviewCarousel } from './ReviewCarousel';
import { SectionHead, SectionHeadText } from '@/components/ui/SectionHead';
import { Stars } from './Stars';
import { WipeMedia } from '@/components/motion/WipeMedia';

const delay = (d: string) => vars({ '--d': d });

export function HeroSection() {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="hero__card">
        <HeroMedia />
        <div className="hero__content">
          <Split as="h1" mode="chars" hero className="hero__title">Transform Your Space with Beautiful Flooring.</Split>
          <div className="hero__support">
            <Split as="p" mode="chars" hero className="hero__lead" style={vars({ '--rise': '24px', '--step': '6ms', '--base': '.25s' })}>
              Add warmth and durability to any room with premium hybrid flooring that blends natural wood looks with modern strength.
            </Split>
            <Button href="/products" className="btn--secondary" data-reveal="" data-hero-reveal="" style={delay('.7s')}>Explore Our Flooring</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section className="about" aria-label="About Westgate" data-about="">
      <div className="about__pin">
        <span className="eyebrow">(About Westgate)</span>
        <h2 className="about__statement" data-statement="">
          We combine skilled installation, premium hybrid flooring{' '}
          <span className="muted">and a customer-first approach to deliver floors that look beautiful and last for years.</span>
        </h2>
      </div>
    </section>
  );
}

function ServiceRow({ service, num }: { service: Service; num: number }) {
  return (
    <article className="service-row" data-reveal="up-lg">
      <div className="service-row__content">
        <div className="service-row__text">
          <span className="service-row__num">({String(num).padStart(2, '0')})</span>
          <h3 className="t-h3">{service.title}</h3>
          <p className="t-body-m">{service.text}</p>
        </div>
        <Button href="/services" className="btn--outline">Learn more</Button>
      </div>
      <WipeMedia src={service.image} alt={service.alt} />
    </article>
  );
}

export function ServicesSection() {
  return (
    <section className="section services" id="services">
      <SectionHead
        eyebrow="Our Services"
        title="Flooring for every room and every lifestyle."
        titleStyle={{ maxWidth: 820 }}
        body="From open-plan living to busy commercial spaces, we supply and install precise, durable floors tailored to how you live and work."
        aside={<Button href="/services" className="btn--outline" data-reveal="" style={delay('.3s')}>View all services</Button>}
      />
      <div className="service-list">
        {SERVICES.map((s, i) => <ServiceRow key={s.title} service={s} num={i + 1} />)}
      </div>
    </section>
  );
}

export function WhySection() {
  return (
    <section className="section why">
      <SectionHead
        eyebrow="Why Westgate"
        title="More than flooring — a better foundation for everyday living."
        body="Every job is handled by experienced, qualified installers who sweat the details: level subfloors, tight joins, clean trims and a tidy site when we leave."
      />
      <div className="feature-grid">
        {FEATURES.map((f, i) => (
          <div key={f.title} className="feature-card" data-reveal="up-md" style={delay(`${i / 10}s`)}>
            <div className="icon-box"><img src={f.icon} alt="" loading="lazy" decoding="async" /></div>
            <div className="feature-card__text"><h3 className="t-h4">{f.title}</h3><p className="t-body-s">{f.text}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowSection() {
  return <ProcessSection />;
}

export function InspirationsSection() {
  return (
    <section className="section insp" id="inspirations">
      <SectionHead
        eyebrow="Inspirations"
        title="Get inspired by your rooms."
        aside={(
          <p className="t-body-m" data-reveal="" style={delay('.2s')}>
            A few of the homes and commercial spaces we have transformed with hybrid, timber and laminate flooring.
          </p>
        )}
      />
      <div className="project-grid">
        {PROJECTS.map((p, i) => (
          <Link key={p.title} className="project-card" href="/inspiration" data-reveal="up-lg" style={delay(i % 2 ? '.12s' : '0s')}>
            <div className="project-card__img">
              <img src={p.image} alt={p.alt} loading="lazy" decoding="async" />
              <span className="tag">{p.tag}</span>
            </div>
            <div className="project-card__meta">
              <div className="project-card__meta-text"><h3 className="t-h3">{p.title}</h3><p className="t-body-s">{p.meta}</p></div>
              <span className="round-btn"><Icon name="arrow-ur" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FollowButton(props: { 'data-reveal'?: string; style?: CSSProperties }) {
  return (
    <a className="btn btn--sm" href={SOCIAL.instagram} target="_blank" rel="noopener" {...props}>
      <img src="/assets/icon-instagram-btn.svg" alt="" width={20} height={20} loading="lazy" decoding="async" />
      <ButtonLabel>Follow @westgatefloors</ButtonLabel>
      <Icon name="arrow" />
    </a>
  );
}

export function WorkSection() {
  return (
    <section className="work" id="work">
      <SectionHead
        eyebrow="Selected work"
        title="Real floors, straight from our Instagram."
        style={{ maxWidth: 760 }}
        titleStyle={{ maxWidth: 602 }}
        aside={(
          <div className="work__desc">
            <p className="t-body-m" data-reveal="" style={delay('.2s')}>
              Fresh installs from our team and our customers. This feed updates automatically every time we post on Instagram.
            </p>
            <FollowButton data-reveal="" style={delay('.3s')} />
          </div>
        )}
      />
      <InstagramFeed />
      <div className="feed-follow-m"><FollowButton /></div>
    </section>
  );
}

export function ReviewsSection() {
  return (
    <section className="section reviews" id="reviews">
      <SectionHead
        eyebrow="Testimonials"
        title="What our clients say."
        aside={(
          <div className="rating" data-reveal="" style={delay('.2s')}>
            <p className="t-stat" data-count="4.9" data-decimals="1">4.9</p>
            <div className="rating__detail">
              <Stars value={5} />
              <p className="t-body-s">Based on 150+ Google reviews</p>
            </div>
          </div>
        )}
      />
      <ReviewCarousel reviews={REVIEWS} />
    </section>
  );
}

export function QuoteSection() {
  const [phone] = CONTACT.phones;
  return (
    <section className="section quote" id="quote">
      <div className="quote__info">
        <SectionHeadText
          eyebrow="Get a free quote"
          title="Let’s build something beautiful together."
          body="Tell us about your space and we’ll come back with a clear, fixed-price quote — usually within 24 hours."
        />
        <div className="contact-list">
          <a className="contact-row" href={`tel:${phone.tel}`} data-reveal="" style={delay('0s')}>
            <span className="contact-row__icon"><img src="/assets/icon-phone.svg" alt="" /></span>
            <span className="contact-row__text">
              <span className="t-nav">Call us</span>
              <span className="t-strong">{CONTACT.phones.map((p) => p.display).join('  ·  ')}</span>
            </span>
          </a>
          <a className="contact-row" href={`mailto:${CONTACT.email}`} data-reveal="" style={delay('.1s')}>
            <span className="contact-row__icon"><img src="/assets/icon-mail.svg" alt="" /></span>
            <span className="contact-row__text"><span className="t-nav">Email</span><span className="t-strong">{CONTACT.email}</span></span>
          </a>
          <div className="contact-row" data-reveal="" style={delay('.2s')}>
            <span className="contact-row__icon"><img src="/assets/icon-layers-box.svg" alt="" /></span>
            <span className="contact-row__text"><span className="t-nav">How we work</span><span className="t-strong">Supply only · Supply &amp; install · Trade supply</span></span>
          </div>
        </div>
      </div>
      <QuoteForm />
    </section>
  );
}
