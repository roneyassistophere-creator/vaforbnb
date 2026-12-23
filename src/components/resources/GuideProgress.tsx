"use client";

import { createContext, useContext, useEffect, useState } from "react";

/**
 * "Mark chapter as done": remembered on the visitor's own device only
 * (localStorage), never sent anywhere. If storage is blocked it still works
 * for the visit, and the page works fully without it.
 */
type Ctx = { done: string[]; toggle: (id: string) => void; total: number; unit: string };
const ProgressContext = createContext<Ctx | null>(null);

const read = (key: string): string[] => {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};

export function GuideProgress({ storageKey, ids, unit, children }: { storageKey: string; ids: string[]; unit: string; children: React.ReactNode }) {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    // Read after hydration, so the server and first client render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDone(read(storageKey).filter((id) => ids.includes(id)));
  }, [storageKey, ids.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id: string) =>
    setDone((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage blocked: keep it for this visit only.
      }
      return next;
    });
  return <ProgressContext.Provider value={{ done, toggle, total: ids.length, unit }}>{children}</ProgressContext.Provider>;
}

export function ProgressCount() {
  const c = useContext(ProgressContext);
  if (!c) return null;
  return (
    <p className="m-0 text-[14px] font-bold text-body" role="status" aria-live="polite" data-progress-count>
      {c.done.length} of {c.total} {c.unit}s done
    </p>
  );
}

export function DoneButton({ id }: { id: string }) {
  const c = useContext(ProgressContext);
  if (!c) return null;
  const on = c.done.includes(id);
  return (
    <button type="button" aria-pressed={on} onClick={() => c.toggle(id)} className={`inline-flex min-h-11 items-center gap-2 self-start rounded-[16px] border-2 px-4 text-[14.5px] font-bold ${on ? "border-green bg-green-50 text-green" : "border-sand-border bg-white text-ink"}`} data-done-button={id}>
      <span aria-hidden="true" className={`flex size-5 items-center justify-center rounded-[4px] border-2 ${on ? "border-green bg-green text-white" : "border-ink"}`}>
        {on ? "✓" : ""}
      </span>
      {on ? `${c.unit[0].toUpperCase()}${c.unit.slice(1)} done` : `Mark ${c.unit} as done`}
    </button>
  );
}
