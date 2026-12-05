/**
 * Splits text into word (and optionally character) spans for the rise-in animations in globals.css
 * (.split-word / .split-char with --wi / --ci delays). Rendered on the server, so there is no
 * layout shift and no client-side DOM rewriting. Nested elements (<em>, <br/>, spans) are kept.
 *
 *   <Split as="h2" className="t-h2" mode="words">Floors made for real life.</Split>
 *   <Split as="h1" mode="chars" hero>About Westgate Floors</Split>
 */
import { Children, cloneElement, isValidElement, type ElementType, type ReactNode, type ReactElement, type CSSProperties } from 'react';

type SplitProps = {
  as?: ElementType;
  mode?: 'words' | 'chars';
  /** hero headings are revealed by the page intro instead of on scroll */
  hero?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children: ReactNode;
} & Record<`data-${string}`, string | boolean | undefined>;

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    if (node.type === 'br') return ' ';
    return textOf(node.props.children);
  }
  return '';
}

export function Split({ as: Tag = 'div', mode = 'words', hero, className, style, id, children, ...rest }: SplitProps) {
  const counter = { w: 0, c: 0 };
  let key = 0;

  const splitText = (text: string): ReactNode[] =>
    text.split(/(\s+)/).filter(Boolean).map((part) => {
      if (/^\s+$/.test(part)) return ' ';
      const wi = counter.w++;
      return (
        <span key={key++} className="split-word" aria-hidden="true" style={{ '--wi': wi } as CSSProperties}>
          {mode === 'chars'
            ? Array.from(part).map((ch) => (
              <span key={key++} className="split-char" style={{ '--ci': counter.c++ } as CSSProperties}>{ch}</span>
            ))
            : part}
        </span>
      );
    });

  const walk = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (typeof child === 'string' || typeof child === 'number') return splitText(String(child));
      if (isValidElement<{ children?: ReactNode }>(child) && child.props.children != null) {
        return cloneElement(child as ReactElement<{ children?: ReactNode }>, undefined, walk(child.props.children));
      }
      return child;
    });

  const label = textOf(children).replace(/\s+/g, ' ').trim();
  return (
    <Tag id={id} className={className} style={style} data-split={mode} data-hero-split={hero ? '' : undefined} aria-label={label} {...rest}>
      {walk(children)}
    </Tag>
  );
}
