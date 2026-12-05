'use client';

/**
 * Shared state between the box calculator (in the product info column) and the
 * "Calculate your area" modal (rendered at the end of <main>): the area value and the modal.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';

type CalculatorContextValue = {
  area: string;
  setArea: (v: string) => void;
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  /** the "Calculate your area" button — focus returns here if nothing else had focus */
  openerRef: RefObject<HTMLButtonElement | null>;
  /** the area input wrapper (.pdp-input) — flashed after "Use X m²" */
  inputWrapRef: RefObject<HTMLDivElement | null>;
};

const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside <CalculatorProvider>');
  return ctx;
}

export function CalculatorProvider({ initialArea = '24', children }: { initialArea?: string; children: ReactNode }) {
  const [area, setArea] = useState(initialArea);
  const [modalOpen, setModalOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const inputWrapRef = useRef<HTMLDivElement>(null);
  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const value = useMemo(
    () => ({ area, setArea, modalOpen, openModal, closeModal, openerRef, inputWrapRef }),
    [area, modalOpen, openModal, closeModal],
  );
  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}
