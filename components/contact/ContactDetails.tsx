/** Contact cards (call / email / how we work) + photo, left of the quote form. */
import { CONTACT } from '@/lib/site';
import { vars } from '@/lib/utils';

export function ContactDetails() {
  return (
    <div className="ct-details">
      <div className="ct-card" data-reveal="up-md" style={vars({ '--d': '0s' })}>
        <span className="contact-row__icon"><img src="/assets/icon-phone.svg" alt="" /></span>
        <div className="ct-card__text">
          <p className="ct-card__label">Call us</p>
          <p className="ct-card__value ct-card__value--pair">
            {CONTACT.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>)}
          </p>
          <p className="ct-card__note">Mon–Sat · we return missed calls the same day</p>
        </div>
      </div>
      <a className="ct-card" href={`mailto:${CONTACT.email}`} data-reveal="up-md" style={vars({ '--d': '.1s' })}>
        <span className="contact-row__icon"><img src="/assets/icon-mail.svg" alt="" /></span>
        <span className="ct-card__text">
          <span className="ct-card__label">Email</span>
          <span className="ct-card__value">{CONTACT.email}</span>
          <span className="ct-card__note">We reply within one business day</span>
        </span>
      </a>
      <div className="ct-card" data-reveal="up-md" style={vars({ '--d': '.2s' })}>
        <span className="contact-row__icon"><img src="/assets/icon-layers-box.svg" alt="" /></span>
        <div className="ct-card__text">
          <p className="ct-card__label">How we work</p>
          <p className="ct-card__value">Supply only · Supply &amp; install · Trade</p>
          <p className="ct-card__note">Showroom and site visits by appointment</p>
        </div>
      </div>
      <div className="ct-details__img" data-reveal="up-md" style={vars({ '--d': '.3s' })}>
        <img src="/assets/about-cat-hybrid.webp" alt="Bright apartment living room with a pale grey oak hybrid floor" loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
