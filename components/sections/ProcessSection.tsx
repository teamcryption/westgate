/** "How it works" section shared by Home and Services: heading + the four steps, pinned by HowItWorks. */
import { HowItWorks, type Step } from '@/components/motion/HowItWorks';
import { Button } from '@/components/ui/Button';
import { SectionHead } from '@/components/ui/SectionHead';
import { QUOTE_HREF } from '@/lib/site';
import { vars } from '@/lib/utils';

const STEPS: Step[] = [
  { title: 'Free consultation', text: 'Tell us about your space and get a fast, no-obligation quote within 24 hours.' },
  { title: 'Measure & samples', text: 'We measure on site, check your subfloor and bring samples so you can see colours in your own light.' },
  { title: 'Expert installation', text: 'Our installers prep, level and lay every plank with precision, care and minimal disruption.' },
  { title: 'Clean & handover', text: 'We fit trims, clean up thoroughly and walk you through care tips. Enjoy your new floors.' },
];

export function ProcessSection({ className }: { className?: string }) {
  return (
    <HowItWorks steps={STEPS} className={className}>
      <SectionHead
        eyebrow="How it Works"
        dark
        title="Four simple steps. No surprises."
        body="Getting new floors is easy. We keep the process simple, transparent and stress-free — from first quote to final clean."
        aside={<Button href={QUOTE_HREF} className="btn--secondary" data-reveal="" style={vars({ '--d': '.3s' })}>Book a measure &amp; quote</Button>}
      />
    </HowItWorks>
  );
}
