import '@/styles/pages/contact.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactDetails } from '@/components/contact/ContactDetails';
import { ContactForm } from '@/components/contact/ContactForm';
import { Split } from '@/components/motion/Split';
import { Icon } from '@/components/ui/Icon';
import { vars } from '@/lib/utils';

const TITLE = 'Contact — Westgate Floors';
const DESCRIPTION = 'Call, email or request a free flooring quote from Westgate Floors — supply only, supply & install, or trade supply.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/contact' },
};

export default function ContactPage() {
  return (
    <main className="ct">
      {/* ================= INTRO ================= */}
      <section className="ct-intro" aria-label="Contact Westgate Floors">
        <div className="ct-intro__head">
          <nav className="ct-crumbs" aria-label="Breadcrumb" data-reveal="left" data-hero-reveal="">
            <Link href="/">Home</Link><Icon name="chevron-r" /><span aria-current="page">Contact</span>
          </nav>
          <Split as="h1" className="ct-intro__title" mode="chars" hero>Let’s talk floors.</Split>
        </div>
        <p className="ct-intro__lead" data-reveal="" data-hero-reveal="" style={vars({ '--d': '.35s' })}>Tell us about your space and we’ll come back with a clear quote — supply only, supply &amp; install, or trade supply.</p>
      </section>

      {/* ================= DETAILS + FORM ================= */}
      <section className="ct-main" id="quote">
        <ContactDetails />
        <ContactForm />
      </section>
    </main>
  );
}
