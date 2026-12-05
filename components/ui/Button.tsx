/**
 * The site's pill button. The label is rendered twice — the CSS hover rolls the second copy up.
 *
 *   <Button href="/products">View all products</Button>
 *   <Button href="/contact" className="btn--outline btn--block" icon={null}>Request samples</Button>
 *   <Button type="submit" className="btn--block">Send request</Button>
 */
import Link from 'next/link';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/utils';
import { Icon } from './Icon';

type Common = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** icon class after "ico-" (default "arrow"); null for no icon */
  icon?: string | null;
  iconClassName?: string;
};
type AsLink = Common & { href: string; external?: boolean } & Omit<ComponentProps<'a'>, 'href' | 'children' | 'className' | 'style'>;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<'button'>, 'children' | 'className' | 'style'>;

export function ButtonLabel({ children }: { children: ReactNode }) {
  return <span className="btn__label"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
}

export function Button(props: AsLink | AsButton) {
  const { children, className, style, icon = 'arrow', iconClassName } = props;
  const inner = (
    <>
      <ButtonLabel>{children}</ButtonLabel>
      {icon && <Icon name={icon} className={iconClassName} />}
    </>
  );
  if (props.href !== undefined) {
    const { href, external, children: _c, className: _cl, style: _s, icon: _i, iconClassName: _ic, ...rest } = props;
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      return <a className={cx('btn', className)} style={style} href={href} {...rest}>{inner}</a>;
    }
    return <Link className={cx('btn', className)} style={style} href={href} {...rest}>{inner}</Link>;
  }
  const { children: _c, className: _cl, style: _s, icon: _i, iconClassName: _ic, href: _h, type = 'button', ...rest } = props;
  return <button className={cx('btn', className)} style={style} type={type} {...rest}>{inner}</button>;
}
