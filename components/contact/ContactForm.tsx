'use client';

/**
 * Contact quote form (FormSubmit via useQuoteForm) with the contact-page extras:
 *  - email format check on submit, and on blur of a non-empty email
 *  - ?product=Light%20Natural%20Oak preselects the product (case-insensitive prefix match)
 *  - shorter details placeholder on phones (≤767px)
 */
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { emailLooksValid, useQuoteForm } from '@/components/forms/useQuoteForm';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CONTACT } from '@/lib/site';
import { matchProduct, PRODUCT_DEFAULT, PRODUCT_OPTIONS, ROLE_OPTIONS, SERVICE_DEFAULT, SERVICE_OPTIONS } from './data';

const DETAILS_PLACEHOLDER = 'Tell us about the rooms, current subfloor and the look you love…';
const DETAILS_PLACEHOLDER_M = 'Tell us about the rooms and the look you love…';

/** a non-empty but malformed email is invalid (an empty one is caught by `required`) */
const validateEmail = (form: HTMLFormElement): string[] => {
  const v = (form.elements.namedItem('email') as HTMLInputElement | null)?.value ?? '';
  return v.trim() && !emailLooksValid(v) ? ['email'] : [];
};

/** Reads ?product=… — kept in its own Suspense boundary so the form itself still renders statically. */
function ProductPreselect({ select }: { select: RefObject<HTMLSelectElement | null> }) {
  const wanted = useSearchParams().get('product');
  useEffect(() => {
    const match = wanted ? matchProduct(wanted) : undefined;
    if (match && select.current) select.current.value = match;
  }, [wanted, select]);
  return null;
}

export function ContactForm() {
  const q = useQuoteForm({ validate: validateEmail });
  const product = useRef<HTMLSelectElement>(null);
  const [placeholder, setPlaceholder] = useState(DETAILS_PLACEHOLDER);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const set = () => setPlaceholder(mq.matches ? DETAILS_PLACEHOLDER_M : DETAILS_PLACEHOLDER);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  return (
    <form ref={q.formRef} onSubmit={q.onSubmit} onInput={q.onInput} className="form-card ct-form" data-reveal="up-lg" data-quote-form="" noValidate>
      <Suspense fallback={null}><ProductPreselect select={product} /></Suspense>
      <div className="form-card__head">
        <h2 className="t-h3">Request a free quote</h2>
        <p className="t-body-s">No obligation. We reply within 24 hours.</p>
      </div>
      <div className="form-row">
        <div className={q.fieldClass('name')}><label htmlFor="c-name">Full name</label><input id="c-name" name="name" placeholder="Your full name" autoComplete="name" required /><span className="ct-error">Please enter your name</span></div>
        <div className={q.fieldClass('phone')}><label htmlFor="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" placeholder="04XX XXX XXX" autoComplete="tel" required /><span className="ct-error">Please enter a phone number</span></div>
      </div>
      <div className="form-row">
        <div className={q.fieldClass('email')}>
          <label htmlFor="c-email">Email</label>
          <input
            id="c-email" name="email" type="email" placeholder="you@email.com" autoComplete="email" required data-ct-email=""
            onBlur={(e) => { const v = e.currentTarget.value; if (v.trim() && !emailLooksValid(v)) q.markInvalid('email'); }}
          />
          <span className="ct-error">Please enter a valid email</span>
        </div>
        <div className="field"><label htmlFor="c-suburb">Suburb</label><input id="c-suburb" name="suburb" placeholder="Your suburb" autoComplete="address-level2" /></div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-role">I am a…</label>
          <div className="select-wrap"><select id="c-role" name="role">{ROLE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select><Icon name="chevron" size={20} /></div>
        </div>
        <div className="field">
          <label htmlFor="c-service">Service</label>
          <div className="select-wrap"><select id="c-service" name="service" defaultValue={SERVICE_DEFAULT}>{SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select><Icon name="chevron" size={20} /></div>
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-product">Product of interest</label>
          <div className="select-wrap"><select id="c-product" name="product" data-ct-product="" ref={product} defaultValue={PRODUCT_DEFAULT}>{PRODUCT_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select><Icon name="chevron" size={20} /></div>
        </div>
        <div className="field"><label htmlFor="c-area">Approx. area (m²)</label><input id="c-area" name="area" inputMode="decimal" placeholder="e.g. 45" /></div>
      </div>
      <div className="field"><label htmlFor="c-details">Project details</label><textarea id="c-details" name="details" placeholder={placeholder} data-ct-placeholder-m={DETAILS_PLACEHOLDER_M} /></div>
      <label className="ct-check">
        <input type="checkbox" name="samples" defaultChecked />
        <span className="ct-check__box"><img src="/assets/contact-check.svg" alt="" /></span>
        <span>Send me free samples<span className="ct-hide-m"> of the products I’m interested in</span></span>
      </label>
      <Button type="submit" className="btn--block ct-submit">Send my request</Button>
      <p className="form-success" role="status">Thanks — your request is on its way. We’ll be in touch within 24 hours.</p>
      <p className="form-error" role="alert">Sorry — we couldn’t send that just now. <a href={q.mailto}>Email your request to us</a> or call {CONTACT.phones[0].display}.</p>
      <input className="hp-field" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="t-caption">By submitting, you agree to our privacy policy. We never share your details.</p>
    </form>
  );
}
