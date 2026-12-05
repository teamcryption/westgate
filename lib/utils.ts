export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Join class names, skipping falsy values: cx('btn', active && 'is-active') */
export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** CSS custom properties in a style prop, typed: style={vars({ '--d': '.1s' })} */
export const vars = (v: Record<`--${string}`, string | number>) => v as React.CSSProperties;
