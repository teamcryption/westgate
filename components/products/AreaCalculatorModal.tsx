'use client';

/**
 * "Calculate your area" — a modal on desktop, a bottom sheet on mobile (≤767px).
 * Rooms are React state; the total can be sent to the box calculator ("Use X m²").
 * While open: scroll is locked, the rest of the page is inert, focus is trapped in the panel,
 * Enter jumps to the next field, Escape closes, and the sheet can be dragged down to dismiss.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cx, prefersReducedMotion } from '@/lib/utils';
import { useCalculator } from './CalculatorContext';
import { fmt2, toNum } from './calc';
import { MOBILE_QUERY, useMediaQuery } from './useMediaQuery';

type Room = { id: number; name: string; len: string; wid: string };
type RoomField = 'name' | 'len' | 'wid';

/** the rooms shown in the design */
const SEED: Room[] = [
  { id: 0, name: 'Living room', len: '5.40', wid: '4.20' },
  { id: 1, name: 'Hallway', len: '3.00', wid: '1.10' },
  { id: 2, name: 'Bedroom 2', len: '3.20', wid: '' },
];
const DISMISS_DRAG_PX = 90;
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FOCUSABLE = 'button:not([disabled]), input, [href], [tabindex]:not([tabindex="-1"])';

const roomArea = (r: Room) => toNum(r.len) * toNum(r.wid);
const isInvalid = (v: string) => v.trim() !== '' && !toNum(v);

/** Makes everything outside `keep` inert (siblings of it and of each ancestor up to <body>). */
function inertOutside(keep: HTMLElement): () => void {
  const changed: Element[] = [];
  for (let el: HTMLElement = keep; el.parentElement && el !== document.body; el = el.parentElement) {
    for (const sib of Array.from(el.parentElement.children)) {
      if (sib === el || sib.hasAttribute('inert') || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sib.tagName)) continue;
      sib.setAttribute('inert', '');
      changed.push(sib);
    }
  }
  return () => changed.forEach((el) => el.removeAttribute('inert'));
}

export function AreaCalculatorModal() {
  const { modalOpen, closeModal, setArea, openerRef, inputWrapRef } = useCalculator();
  const { lockScroll } = useSite();
  const mobile = useMediaQuery(MOBILE_QUERY);

  const [rooms, setRooms] = useState<Room[]>(SEED);
  const roomsRef = useRef(rooms);
  useLayoutEffect(() => { roomsRef.current = rooms; });
  const nextId = useRef(SEED.length);
  const entering = useRef(new Set<number>());
  const removing = useRef(new Set<number>());
  const focusRoom = useRef<number | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dragY = useRef<number | null>(null);

  let total = 0;
  let measured = 0;
  for (const r of rooms) {
    const a = roomArea(r);
    if (a) { total += a; measured++; }
  }
  total = Math.round(total * 100) / 100;
  const plural = measured === 1 ? '' : 's';
  const totalNote = mobile ? `${measured} room${plural} measured` : `${measured} room${plural} measured · 10% wastage can be added next`;
  const useLabel = mobile ? `Use ${fmt2(total)} m²` : `Use ${fmt2(total)} m² in calculator`;

  /* ---------- rooms ---------- */
  const update = (id: number, field: RoomField, value: string) =>
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));

  const newRoom = (): Room => ({ id: nextId.current++, name: '', len: '', wid: '' });

  const addRoom = () => {
    const room = newRoom();
    entering.current.add(room.id);
    focusRoom.current = room.id;
    setRooms((prev) => [...prev, room]);
  };

  const removeRoom = (id: number, row: HTMLElement | null) => {
    if (removing.current.has(id)) return;
    removing.current.add(id);
    const done = () => {
      removing.current.delete(id);
      const prev = roomsRef.current;
      const i = prev.findIndex((r) => r.id === id);
      const neighbour = prev[i + 1] ?? prev[i - 1];
      let rest = prev.filter((r) => r.id !== id);
      if (!rest.length) rest = [newRoom()];
      focusRoom.current = neighbour && rest.includes(neighbour) ? neighbour.id : rest[0].id;
      setRooms(rest);
    };
    if (prefersReducedMotion() || !row) { done(); return; }
    row.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(16px)' }],
      { duration: 250, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = done;
  };

  // focus the first field of a room that was just added / that took the place of a removed one
  useLayoutEffect(() => {
    const id = focusRoom.current;
    if (id === null) return;
    focusRoom.current = null;
    listRef.current?.querySelector<HTMLInputElement>(`[data-room="${id}"] input`)?.focus();
  }, [rooms]);

  const rowRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const id = Number(el.dataset.room);
    if (!entering.current.delete(id) || prefersReducedMotion()) return;
    el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE_OUT });
  }, []);

  /* ---------- open / close ---------- */
  useEffect(() => {
    if (!modalOpen) return;
    const modal = modalRef.current;
    const panel = panelRef.current;
    if (!modal || !panel) return;
    const lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const unlock = lockScroll();
    const restoreInert = inertOutside(modal);
    panel.scrollTop = 0;
    const timer = window.setTimeout(() => {
      const inputs = Array.from(listRef.current?.querySelectorAll('input') ?? []);
      (inputs.find((i) => !i.value.trim()) ?? inputs[0])?.focus({ preventScroll: true });
    }, prefersReducedMotion() ? 0 : 120);

    const focusables = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (e.key === 'Enter' && target?.matches('.pdp-room input')) {
        e.preventDefault();
        const f = focusables();
        f[f.indexOf(target) + 1]?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    // drag the sheet down to dismiss (the drag starts in onPanelPointerDown)
    const onMove = (e: PointerEvent) => {
      if (dragY.current !== null) panel.style.transform = `translateY(${Math.max(0, e.clientY - dragY.current)}px)`;
    };
    const onUp = (e: PointerEvent) => {
      if (dragY.current === null) return;
      const dy = e.clientY - dragY.current;
      dragY.current = null;
      panel.style.transition = '';
      panel.style.transform = '';
      if (dy > DISMISS_DRAG_PX) closeModal();
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dragY.current = null;
      restoreInert();
      unlock();
      const back = lastFocus && lastFocus !== document.body && lastFocus.isConnected ? lastFocus : openerRef.current;
      back?.focus({ preventScroll: true });
    };
  }, [modalOpen, closeModal, lockScroll, openerRef]);

  const onPanelPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const panel = e.currentTarget;
    const t = e.target instanceof Element ? e.target : null;
    if (!mobile || !t) return;
    const onGrab = t.classList.contains('pdp-modal__grab');
    const onHead = panel.scrollTop === 0 && t.closest('.pdp-modal__head') && !t.closest('button');
    if (onGrab || onHead) { dragY.current = e.clientY; panel.style.transition = 'none'; }
  };

  const applyTotal = () => {
    if (!total) return;
    setArea(fmt2(total));
    closeModal();
    inputWrapRef.current?.animate(
      [{ boxShadow: '0 0 0 6px rgba(153,88,46,.25)' }, { boxShadow: '0 0 0 0 rgba(153,88,46,0)' }],
      { duration: 900, easing: 'ease-out' },
    );
  };

  return (
    <div
      ref={modalRef}
      className={cx('pdp-modal', modalOpen && 'is-open')}
      id="areaCalc"
      role="dialog"
      aria-modal="true"
      aria-labelledby="areaCalcTitle"
      aria-describedby="areaCalcDesc"
      aria-hidden={!modalOpen}
    >
      <div className="pdp-modal__scrim" onClick={closeModal} />
      <div ref={panelRef} className="pdp-modal__panel" data-lenis-prevent onPointerDown={onPanelPointerDown}>
        <span className="pdp-modal__grab" aria-hidden="true" />
        <div className="pdp-modal__head">
          <div className="pdp-modal__titles">
            <h2 className="pdp-modal__title" id="areaCalcTitle">Calculate your area</h2>
            <p className="pdp-modal__desc" id="areaCalcDesc">
              <span className="only-d">Measure each room in metres. For L-shaped spaces, split them into rectangles and add each one.</span>
              <span className="only-m">Measure each room in metres. Split L-shaped spaces into rectangles.</span>
            </p>
          </div>
          <button className="pdp-modal__close" type="button" aria-label="Close calculator" onClick={closeModal}><Icon name="x" /></button>
        </div>
        <div className="pdp-rooms">
          <div className="pdp-rooms__cols only-d" aria-hidden="true"><span>Room / area</span><span>Length (m)</span><span>Width (m)</span><span>Area</span><span /></div>
          <div className="pdp-rooms__list" ref={listRef}>
            {rooms.map((r) => {
              const a = roomArea(r);
              return (
                <div key={r.id} ref={rowRef} className="pdp-room" data-room={r.id}>
                  <input className="pdp-room__name" type="text" aria-label="Room name" placeholder="Room name" value={r.name} onChange={(e) => update(r.id, 'name', e.target.value)} />
                  <input className="pdp-room__len" type="text" inputMode="decimal" aria-label="Length in metres" placeholder={mobile ? 'Length (m)' : 'e.g. 4.0'} aria-invalid={isInvalid(r.len)} value={r.len} onChange={(e) => update(r.id, 'len', e.target.value)} />
                  <span className="pdp-room__x" aria-hidden="true">×</span>
                  <input className="pdp-room__wid" type="text" inputMode="decimal" aria-label="Width in metres" placeholder={mobile ? 'Width (m)' : 'e.g. 3.0'} aria-invalid={isInvalid(r.wid)} value={r.wid} onChange={(e) => update(r.id, 'wid', e.target.value)} />
                  <p className={cx('pdp-room__area', !a && 'is-empty')}>{a ? `${fmt2(a)} m²` : '—'}</p>
                  <button className="pdp-room__rm" type="button" aria-label="Remove room" onClick={(e) => removeRoom(r.id, e.currentTarget.closest<HTMLElement>('.pdp-room'))}>
                    <img src="/assets/pdp-icon-trash.svg" alt="" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <button className="pdp-addroom" type="button" onClick={addRoom}><img src="/assets/pdp-icon-plus.svg" alt="" />Add another room</button>
        <div className="pdp-total">
          <div><p className="pdp-total__t">Total floor area</p><p className="pdp-total__s">{totalNote}</p></div>
          <p className="pdp-total__v" aria-live="polite">{fmt2(total)} m²</p>
        </div>
        <div className="pdp-modal__actions">
          <Button className="btn--outline" icon={null} onClick={closeModal}>Cancel</Button>
          <Button className="pdp-use" icon={null} disabled={!total} onClick={applyTotal}>{useLabel}</Button>
        </div>
      </div>
    </div>
  );
}
