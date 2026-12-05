import type { CSSProperties } from 'react';
import { cx } from '@/lib/utils';

/** Mask-based icon from globals.css: <Icon name="arrow" />, <Icon name="chevron" size={16} /> → <i class="ico ico--16 ico-chevron"> */
export function Icon({ name, size, className, style }: { name: string; size?: 16 | 18 | 20; className?: string; style?: CSSProperties }) {
  return <i className={cx('ico', size && `ico--${size}`, `ico-${name}`, className)} style={style} aria-hidden="true" />;
}
