/**
 * Building blocks shared by the About and Services pages. Each takes the page's CSS prefix
 * ("ab" / "sv") so the class names match the page stylesheet unchanged.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Split } from '@/components/motion/Split';
import { vars } from '@/lib/utils';
import { CopyText, type Copy } from './DeviceText';

/** "(Eyebrow)" + word-split h2 */
export function SectionHead({ className, eyebrow, title, dark, style, titleStyle, children }: {
  className: string;
  eyebrow: string;
  title: ReactNode;
  dark?: boolean;
  style?: CSSProperties;
  titleStyle?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div className={className} style={style}>
      <span className={dark ? 'eyebrow eyebrow--dark' : 'eyebrow'} data-reveal="left">{eyebrow}</span>
      <Split as="h2" mode="words" className="t-h2" style={titleStyle}>{title}</Split>
      {children}
    </div>
  );
}

/** Tick list: <ul class="ab-check"> / <ul class="sv-check"> */
export function CheckList({ prefix, items, start = 0, step = 0.05 }: {
  prefix: string;
  items: Copy[];
  /** reveal delay of the first item, in seconds */
  start?: number;
  step?: number;
}) {
  return (
    <ul className={`${prefix}-check`}>
      {items.map((item, i) => (
        <li key={i} data-reveal="" style={vars({ '--d': `${+(start + i * step).toFixed(2)}s` })}>
          <span className={`${prefix}-check__icon`}><img src="/assets/about-icon-check.svg" alt="" /></span>
          <span><CopyText prefix={prefix} copy={item} /></span>
        </li>
      ))}
    </ul>
  );
}

export type CtaAction = { href: string; label: string; className: string };

/** Dark closing band with eyebrow, heading, copy and two buttons. */
export function CtaBand({ prefix, title, text, actions }: {
  prefix: string;
  title: ReactNode;
  text: Copy;
  actions: CtaAction[];
}) {
  return (
    <section className={`${prefix}-cta`}>
      <div className={`${prefix}-cta__card`}>
        <div className={`${prefix}-cta__text`}>
          <span className="eyebrow eyebrow--dark" data-reveal="left">(Get started)</span>
          <Split as="h2" mode="words" className="t-h2">{title}</Split>
          <p className="t-body-m" data-reveal="" style={vars({ '--d': '.2s' })}><CopyText prefix={prefix} copy={text} /></p>
        </div>
        <div className={`${prefix}-cta__actions`}>
          {actions.map((a, i) => (
            <Button key={a.href + a.label} href={a.href} className={a.className} data-reveal="" style={vars({ '--d': `.${3 + i}s` })}>
              {a.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
