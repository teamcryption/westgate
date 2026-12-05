'use client';

/**
 * Services FAQ accordion: one answer open at a time, aria-expanded on the questions and
 * ArrowUp / ArrowDown / Home / End move focus between questions.
 * .sv-faq__item carries data-reveal, so its is-open class is toggled via classList (a constant
 * className keeps React from overwriting the .is-in class MotionManager adds).
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CopyText } from '@/components/about/DeviceText';
import { vars } from '@/lib/utils';
import type { FaqEntry } from './data';

const DEFAULT_OPEN = 0;

export function FaqList({ items }: { items: FaqEntry[] }) {
  const [open, setOpen] = useState<number>(DEFAULT_OPEN);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = items.length;
    let j: number | null = null;
    if (e.key === 'ArrowDown') j = (i + 1) % n;
    else if (e.key === 'ArrowUp') j = (i - 1 + n) % n;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = n - 1;
    if (j === null) return;
    e.preventDefault();
    buttons.current[j]?.focus();
  };

  return (
    <div className="sv-faq__list" data-faq="">
      {items.map((item, i) => (
        <FaqItem
          key={i}
          index={i}
          entry={item}
          open={open === i}
          onToggle={() => setOpen((cur) => (cur === i ? -1 : i))}
          onKeyDown={(e) => onKeyDown(e, i)}
          buttonRef={(node) => { buttons.current[i] = node; }}
        />
      ))}
    </div>
  );
}

function FaqItem({ index, entry, open, onToggle, onKeyDown, buttonRef }: {
  index: number;
  entry: FaqEntry;
  open: boolean;
  onToggle: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef: (node: HTMLButtonElement | null) => void;
}) {
  const item = useRef<HTMLDivElement>(null);
  useEffect(() => { item.current?.classList.toggle('is-open', open); }, [open]);

  const n = index + 1;
  return (
    <div
      ref={item}
      className={index === DEFAULT_OPEN ? 'sv-faq__item is-open' : 'sv-faq__item'}
      data-reveal="up-md"
      style={vars({ '--d': index ? `${+(index * 0.08).toFixed(2)}s` : '0s' })}
    >
      <h3>
        <button
          ref={buttonRef}
          className="sv-faq__q"
          type="button"
          id={`faq-q${n}`}
          aria-expanded={open}
          aria-controls={`faq-a${n}`}
          onClick={onToggle}
          onKeyDown={onKeyDown}
        >
          <span><CopyText prefix="sv" copy={entry.q} /></span>
          <span className="sv-faq__toggle" aria-hidden="true">
            <img className="sv-faq__plus" src="/assets/services-icon-plus.svg" alt="" />
            <img className="sv-faq__minus" src="/assets/services-icon-minus.svg" alt="" />
          </span>
        </button>
      </h3>
      <div className="sv-faq__a" id={`faq-a${n}`} role="region" aria-labelledby={`faq-q${n}`}>
        <div><p><CopyText prefix="sv" copy={entry.a} /></p></div>
      </div>
    </div>
  );
}
