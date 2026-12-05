'use client';

/**
 * "How it works" (Home + Services): the dark card pins to the viewport while the steps light up one
 * by one and the progress bar fills, then the page scrolls on. If the card is taller than the screen
 * (small phones) it isn't pinned; the step nearest the middle of the screen lights up instead.
 * Re-laid out on load and when the width (or the height, by >120px) changes. Off for reduced motion.
 *
 * State classes (is-stepping / is-pinned / is-active / is-done) are set with classList: the steps
 * also carry data-reveal, whose .is-in (added by MotionManager) a React className would overwrite.
 *
 *   <HowItWorks steps={STEPS}><SectionHead … /></HowItWorks>
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { useFrame, useSite } from '@/components/providers/SiteProvider';
import { clamp, cx, prefersReducedMotion, vars } from '@/lib/utils';

export type Step = { title: string; text: string };

type Props = { steps: Step[]; className?: string; id?: string; children: ReactNode };

export function HowItWorks({ steps, className, id = 'process', children }: Props) {
  const { invalidate, lenis } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const st = useRef({ enabled: false, pinned: false, idx: -1 });
  // latest lenis for the once-per-mount listeners below
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useEffect(() => {
    const section = sectionRef.current, card = cardRef.current;
    if (!section || !card || prefersReducedMotion()) return;

    const layout = () => {
      section.style.height = '';
      section.classList.remove('is-pinned');
      const vh = window.innerHeight;
      st.current.pinned = card.offsetHeight <= vh - 32;
      if (st.current.pinned) {
        section.classList.add('is-pinned');
        // one viewport for the card itself + ~60vh of scroll per step
        section.style.height = `${Math.round(vh + stepRefs.current.length * vh * 0.6)}px`;
        stepRefs.current.forEach((el) => el?.classList.add('is-in'));
      }
      lenisRef.current?.resize();
      invalidate();
    };

    st.current.enabled = true;
    section.classList.add('is-stepping');
    layout();
    let vw = window.innerWidth, vh = window.innerHeight;
    const onResize = () => {
      const vhChanged = Math.abs(window.innerHeight - vh) > 120;
      vh = window.innerHeight;
      if (window.innerWidth !== vw) { vw = window.innerWidth; layout(); } else if (vhChanged) layout();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('load', layout);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', layout);
      st.current.enabled = false;
      section.classList.remove('is-stepping', 'is-pinned');
      section.style.height = '';
    };
  }, [invalidate]);

  const setStep = (i: number, p: number) => {
    progressRef.current?.style.setProperty('--how-p', p.toFixed(4));
    if (i === st.current.idx) return;
    st.current.idx = i;
    stepRefs.current.forEach((el, k) => {
      el?.classList.toggle('is-active', k === i);
      el?.classList.toggle('is-done', k < i);
    });
  };

  useFrame((_y, vh) => {
    const section = sectionRef.current;
    if (!st.current.enabled || !section) return;
    const n = stepRefs.current.length;
    if (st.current.pinned) {
      const r = section.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      setStep(Math.min(n - 1, Math.floor(p * n * 0.999)), p);
    } else {
      let best = 0, bd = Infinity;
      stepRefs.current.forEach((el, k) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - vh * 0.5);
        if (d < bd) { bd = d; best = k; }
      });
      setStep(best, (best + 1) / n);
    }
  });

  return (
    <section ref={sectionRef} className={cx('how', className)} id={id}>
      <div ref={cardRef} className="how__card">
        {children}
        <div className="steps">
          {steps.map((s, i) => (
            <div
              key={s.title}
              ref={(el) => { stepRefs.current[i] = el; }}
              className="step"
              data-reveal="up-md"
              style={vars({ '--d': `${i / 10}s` })}
            >
              <p className="step__num">{String(i + 1).padStart(2, '0')}</p>
              <div className="step__text"><h3 className="t-h4">{s.title}</h3><p className="t-body-s">{s.text}</p></div>
            </div>
          ))}
        </div>
        <div ref={progressRef} className="how__progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
