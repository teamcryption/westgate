import { SOCIAL } from '@/lib/site';

/** Floating WhatsApp button (bottom-right on every page). */
export function WhatsAppFab() {
  return (
    <a className="wa-fab" href={SOCIAL.whatsapp} target="_blank" rel="noopener" aria-label="Chat with Westgate Floors on WhatsApp">
      <img src="/assets/icon-whatsapp-fab.svg" alt="" width={28} height={28} />
    </a>
  );
}
