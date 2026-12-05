'use client';

/**
 * Quote form → email. Requests go to the Westgate inbox through FormSubmit (no server needed).
 * The very first request sends an "Activate form" email to that inbox — click it once.
 * If sending fails, the visitor gets a ready-to-send email link instead, so no lead is lost.
 *
 * Usage (uncontrolled inputs, so typing never re-renders the form):
 *   const q = useQuoteForm({ validate: (data, form) => ... });
 *   <form ref={q.formRef} onSubmit={q.onSubmit} onInput={q.onInput} className="form-card" data-reveal="up-lg" noValidate>
 *     <div className={q.fieldClass('name', 'field')}> <input name="name" required /> </div>
 *     ...
 *     <p className="form-error">Couldn’t send — <a href={q.mailto}>email us instead</a></p>
 *   </form>
 * Required fields are marked with the native `required` attribute; the hook flags empty ones
 * with .is-invalid on their wrapper (fieldClass) and focuses the first.
 */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { CONTACT } from '@/lib/site';
import { cx } from '@/lib/utils';

const ENDPOINT = `https://formsubmit.co/ajax/${CONTACT.email}`;
const LABELS: Record<string, string> = {
  name: 'Name', phone: 'Phone', email: 'Email', suburb: 'Suburb', type: 'Flooring type', role: 'I am a', service: 'Service',
  product: 'Product', area: 'Approx. area (m²)', length: 'Length (m)', width: 'Width (m)', details: 'Project details', samples: 'Send samples',
};

export type QuoteStatus = 'idle' | 'sending' | 'sent' | 'failed';

export const emailLooksValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function mailtoFor(data: Record<string, string>) {
  const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent('Quote request — Westgate Floors website')}&body=${encodeURIComponent(body)}`;
}

type Options = {
  /** extra checks: return the names of invalid fields (empty array = ok) */
  validate?: (form: HTMLFormElement) => string[];
};

export function useQuoteForm({ validate }: Options = {}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<QuoteStatus>('idle');
  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const [mailto, setMailto] = useState(`mailto:${CONTACT.email}`);

  const collect = (form: HTMLFormElement) => {
    const out: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      const s = String(v).trim();
      if (!k.startsWith('_') && s) out[LABELS[k] || k] = k === 'samples' ? 'Yes' : s;
    });
    return out;
  };

  const onSubmit = useCallback((e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (status === 'sending') return;
    const required = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[required]'));
    const bad = new Set(required.filter((i) => !i.value.trim()).map((i) => i.name));
    validate?.(form).forEach((n) => bad.add(n));
    setInvalid(bad);
    if (bad.size) {
      const first = required.find((i) => bad.has(i.name)) || form.querySelector<HTMLElement>(`[name="${[...bad][0]}"]`);
      first?.focus();
      setStatus('idle');
      return;
    }
    if ((form.elements.namedItem('_honey') as HTMLInputElement | null)?.value) return; // bot

    const data = collect(form);
    const payload: Record<string, string> = {
      ...data,
      _subject: `New quote request — ${data.Name || 'website'}${data.Suburb ? ` (${data.Suburb})` : ''}`,
      _template: 'table',
      _captcha: 'false',
      Page: window.location.href.split('#')[0],
    };
    if (data.Email) payload._replyto = data.Email;
    setStatus('sending');
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
      .then((r) => r.json().then((j) => r.ok && String(j.success) === 'true'))
      .catch(() => false)
      .then((sent) => {
        if (sent) { setStatus('sent'); form.reset(); return; }
        setMailto(mailtoFor(data));
        setStatus('failed');
      });
  }, [status, validate]);

  // status classes go straight onto the <form> (is-sending / is-sent / is-failed) so its className
  // prop stays static — the form also carries data-reveal, whose .is-in React must not overwrite
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    form.classList.remove('is-sending', 'is-sent', 'is-failed');
    if (status !== 'idle') form.classList.add(`is-${status}`);
    const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
    if (submit) submit.disabled = status === 'sending';
  }, [status]);

  // clear a field's error as soon as it has a value
  const onInput = useCallback((e: FormEvent<HTMLFormElement>) => {
    const t = e.target as HTMLInputElement;
    if (t.name && t.value.trim()) setInvalid((s) => { if (!s.has(t.name)) return s; const n = new Set(s); n.delete(t.name); return n; });
  }, []);

  return {
    formRef,
    status,
    mailto,
    onSubmit,
    onInput,
    isInvalid: (name: string) => invalid.has(name),
    markInvalid: (name: string) => setInvalid((s) => new Set(s).add(name)),
    /** class for a field wrapper: fieldClass('email', 'field field--half') */
    fieldClass: (name: string, base = 'field') => cx(base, invalid.has(name) && 'is-invalid'),
  };
}
