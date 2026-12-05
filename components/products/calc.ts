/** Number parsing / formatting shared by the box calculator and the area modal. */

/** Parses "4,2" or "4.2"; anything not a positive finite number → 0 */
export const toNum = (v: string) => {
  const n = parseFloat(v.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const fmt2 = (n: number) => n.toFixed(2);

export type BoxResult = { boxes: string; planks: string; coverage: string };

export function boxesFor(area: number, opts: { boxM2: number; planksPerBox: number; wastage: number }): BoxResult {
  if (!area) return { boxes: '—', planks: '—', coverage: '—' };
  const boxes = Math.ceil((area * (1 + opts.wastage)) / opts.boxM2 - 1e-9);
  return { boxes: String(boxes), planks: String(boxes * opts.planksPerBox), coverage: `${fmt2(boxes * opts.boxM2)} m²` };
}
