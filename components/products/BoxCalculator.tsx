'use client';

/**
 * "Calculate your needs" card: area + wastage → boxes / planks / coverage.
 * Collapsible (the open state is toggled with classList because the card carries data-reveal).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion, vars } from '@/lib/utils';
import { BOX, PLANK_SIZE, WASTAGE } from '@/lib/products';
import { useCalculator } from './CalculatorContext';
import { boxesFor, toNum } from './calc';

/** Result value that replays the .is-bump animation whenever its text changes. */
function BumpValue({ value }: { value: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const prev = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || prev.current === value) return;
    prev.current = value;
    if (prefersReducedMotion()) return;
    el.classList.remove('is-bump');
    void el.offsetWidth; // restart the CSS animation
    el.classList.add('is-bump');
  }, [value]);
  return <p ref={ref}>{value}</p>;
}

type BoxCalculatorProps = {
  /** "7mm" — shown under the card title */
  thickness: string;
  availability: { desktop: string; mobile: string };
  /** the "Add to quote request" button */
  children: ReactNode;
};

export function BoxCalculator({ thickness, availability, children }: BoxCalculatorProps) {
  const { area, setArea, openModal, openerRef, inputWrapRef } = useCalculator();
  const [open, setOpen] = useState(true);
  const [wastage, setWastage] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { cardRef.current?.classList.toggle('is-open', open); }, [open]);

  const out = boxesFor(toNum(area), { boxM2: BOX.m2, planksPerBox: BOX.planks, wastage: wastage ? WASTAGE : 0 });

  return (
    <div ref={cardRef} className="pdp-calc-card is-open" data-calc-card data-reveal="up-md" data-hero-reveal style={vars({ '--d': '.45s' })}>
      <button className="pdp-calc-card__head" type="button" aria-expanded={open} aria-controls="calcBody" onClick={() => setOpen((o) => !o)}>
        <span className="icon-box"><img src="/assets/pdp-icon-calculator.svg" alt="" /></span>
        <span className="pdp-calc-card__titles"><span className="pdp-calc-card__t">Calculate your needs</span><span className="pdp-calc-card__s">Sold by the box · {thickness}</span></span>
        <img className="pdp-calc-card__chev" src="/assets/pdp-chevron-down.svg" alt="" />
      </button>
      <div className="pdp-calc-card__body" id="calcBody"><div>
        <div className="pdp-boxinfo">
          <div><p>Plank size</p><p>{PLANK_SIZE}</p></div>
          <div><p>Per box</p><p><span className="only-d">{BOX.planks} planks · {BOX.m2} m²</span><span className="only-m">{BOX.planks} · {BOX.m2} m²</span></p></div>
        </div>
        <div className="pdp-area">
          <p className="pdp-avail"><img src="/assets/pdp-dot.svg" alt="" /><span className="only-d">{availability.desktop}</span><span className="only-m">{availability.mobile}</span></p>
          <label className="pdp-area__label" htmlFor="areaInput">Area to cover (m²)</label>
          <div className="pdp-area__row">
            <div className="pdp-input" ref={inputWrapRef}>
              <input id="areaInput" type="number" inputMode="decimal" min="0" step="0.01" value={area} aria-describedby="areaNote" onChange={(e) => setArea(e.target.value)} />
              <span>m²</span>
            </div>
            <button ref={openerRef} className="pdp-measure" type="button" aria-haspopup="dialog" aria-controls="areaCalc" onClick={openModal}>
              <img src="/assets/pdp-icon-ruler.svg" alt="" />Calculate your area
            </button>
          </div>
          <p className="pdp-area__note" id="areaNote">Your order is rounded up to the nearest full box to avoid shortages.</p>
        </div>
        <label className="pdp-check">
          <input type="checkbox" checked={wastage} onChange={(e) => setWastage(e.target.checked)} />
          <span className="pdp-check__box"><img src="/assets/pdp-icon-check-light.svg" alt="" /></span>Add {Math.round(WASTAGE * 100)}% extra for cuts and wastage
        </label>
        <div className="pdp-results" aria-live="polite">
          <div><p>Boxes</p><BumpValue value={out.boxes} /></div>
          <div><p>Planks</p><BumpValue value={out.planks} /></div>
          <div><p>Coverage</p><BumpValue value={out.coverage} /></div>
        </div>
        {children}
      </div></div>
    </div>
  );
}
