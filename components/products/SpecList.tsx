import type { Spec } from '@/lib/products';

/** "Product info" definition list (rows marked desktopOnly are hidden on mobile, as in the design). */
export function SpecList({ specs }: { specs: Spec[] }) {
  return (
    <dl>
      {specs.map((s) => (
        <div key={s.label} className={s.desktopOnly ? 'only-d' : undefined}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
