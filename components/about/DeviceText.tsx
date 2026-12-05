import type { ReactNode } from 'react';

/**
 * Desktop / mobile copy pair: the page CSS shows `${prefix}-d` on desktop and `${prefix}-m` on phones.
 *   <DeviceText prefix="ab" d="The long sentence." m="Short one." />
 */
export function DeviceText({ prefix, d, m }: { prefix: string; d: ReactNode; m: ReactNode }) {
  return <><span className={`${prefix}-d`}>{d}</span><span className={`${prefix}-m`}>{m}</span></>;
}

/** Copy that is either the same on every screen (string / node) or differs desktop vs mobile. */
export type Copy = ReactNode | { d: ReactNode; m: ReactNode };

function isPair(c: Copy): c is { d: ReactNode; m: ReactNode } {
  return typeof c === 'object' && c !== null && !Array.isArray(c) && 'd' in c && 'm' in c && !('$$typeof' in c);
}

/** Render a Copy value with the page's desktop/mobile classes. */
export function CopyText({ prefix, copy }: { prefix: string; copy: Copy }) {
  return isPair(copy) ? <DeviceText prefix={prefix} d={copy.d} m={copy.m} /> : <>{copy}</>;
}
