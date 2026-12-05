'use client';

/** Home "Request a free quote" form → email (see useQuoteForm). */
import { useQuoteForm } from '@/components/forms/useQuoteForm';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CONTACT } from '@/lib/site';
import { FLOORING_TYPES } from './data';

export function QuoteForm() {
  const q = useQuoteForm();
  return (
    <form ref={q.formRef} onSubmit={q.onSubmit} onInput={q.onInput} className="form-card" data-reveal="up-lg" data-quote-form="" noValidate>
      <div className="form-card__head">
        <h3 className="t-h3">Request a free quote</h3>
        <p className="t-body-s">No obligation. We reply within 24 hours.</p>
      </div>
      <div className="form-row">
        <div className={q.fieldClass('name')}><label htmlFor="q-name">Full name</label><input id="q-name" name="name" placeholder="Your full name" autoComplete="name" required /></div>
        <div className={q.fieldClass('phone')}><label htmlFor="q-phone">Phone</label><input id="q-phone" name="phone" type="tel" placeholder="Your phone number" autoComplete="tel" required /></div>
      </div>
      <div className="form-row">
        <div className="field"><label htmlFor="q-suburb">Suburb</label><input id="q-suburb" name="suburb" placeholder="Your suburb" autoComplete="address-level2" /></div>
        <div className="field">
          <label htmlFor="q-type">Flooring type</label>
          <div className="select-wrap">
            <select id="q-type" name="type">{FLOORING_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <Icon name="chevron" />
          </div>
        </div>
      </div>
      <div className="form-row form-row--pair">
        <div className="field"><label htmlFor="q-length">Length (m)</label><input id="q-length" name="length" inputMode="decimal" placeholder="Your home length" /></div>
        <div className="field"><label htmlFor="q-width">Width (m)</label><input id="q-width" name="width" inputMode="decimal" placeholder="Your home width" /></div>
      </div>
      <div className="field"><label htmlFor="q-details">Project details</label><textarea id="q-details" name="details" placeholder="Tell us about the rooms, approximate size and the look you love…" /></div>
      <Button type="submit" className="btn--block">Send my request</Button>
      <p className="form-success" role="status">Thanks — your request is on its way. We’ll be in touch within 24 hours.</p>
      <p className="form-error" role="alert">
        Sorry — we couldn’t send that just now. <a href={q.mailto}>Email your request to us</a> or call {CONTACT.phones[0].display}.
      </p>
      <input className="hp-field" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="t-caption">By submitting, you agree to our privacy policy. We never share your details.</p>
    </form>
  );
}
