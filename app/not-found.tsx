import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main style={{ minHeight: '70svh', display: 'grid', placeContent: 'center', textAlign: 'center', gap: 16, padding: '160px 24px 80px' }}>
      <span className="eyebrow" style={{ justifySelf: 'center' }}>(404)</span>
      <h1 className="t-h2">This page doesn’t exist.</h1>
      <p className="t-body-m c-secondary">It may have moved — try our flooring range or get in touch.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button href="/products">View all products</Button>
        <Button href="/contact" className="btn--outline" icon={null}>Contact us</Button>
      </div>
    </main>
  );
}
