"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Inputs } from "@/lib/tools/cleaning-fee";

type Ctx = { inputs: Inputs | null; valid: boolean; setResult: (i: Inputs | null, valid: boolean) => void; onProfit: (() => void) | null; setOnProfit: (f: (() => void) | null) => void };
const Context = createContext<Ctx>({ inputs: null, valid: false, setResult: () => {}, onProfit: null, setOnProfit: () => {} });

/** Shares the current inputs with "What this means" (rendered after the server-side all-in pricing card). */
export function CleaningProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ inputs: Inputs | null; valid: boolean }>({ inputs: null, valid: false });
  const [onProfit, setProfit] = useState<(() => void) | null>(null);
  const setResult = useCallback((inputs: Inputs | null, valid: boolean) => setState({ inputs, valid }), []);
  const setOnProfit = useCallback((f: (() => void) | null) => setProfit(() => f), []);
  const value = useMemo(() => ({ ...state, setResult, onProfit, setOnProfit }), [state, setResult, onProfit, setOnProfit]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useCleaning = () => useContext(Context);
