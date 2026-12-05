/**
 * The repeated section heading: "(Eyebrow)" label sliding in, word-rise h2 and an optional lead.
 *   <SectionHead eyebrow="Our Services" title="Flooring for every room." body="…" aside={<Button …/>} />
 */
import type { CSSProperties, ReactNode } from 'react';
import { Split } from '@/components/motion/Split';
import { cx, vars } from '@/lib/utils';

type SectionHeadTextProps = {
  eyebrow: string;
  /** light eyebrow for dark cards */
  dark?: boolean;
  title: ReactNode;
  titleStyle?: CSSProperties;
  body?: ReactNode;
  style?: CSSProperties;
};

export function SectionHeadText({ eyebrow, dark, title, titleStyle, body, style }: SectionHeadTextProps) {
  return (
    <div className="section-head__text" style={style}>
      <span className={cx('eyebrow', dark && 'eyebrow--dark')} data-reveal="left">({eyebrow})</span>
      <Split as="h2" mode="words" className="t-h2" style={titleStyle}>{title}</Split>
      {body && <p className="t-body-m" data-reveal="" style={vars({ '--d': '.2s' })}>{body}</p>}
    </div>
  );
}

export function SectionHead({ aside, ...text }: SectionHeadTextProps & { aside?: ReactNode }) {
  return (
    <div className="section-head">
      <SectionHeadText {...text} />
      {aside}
    </div>
  );
}
