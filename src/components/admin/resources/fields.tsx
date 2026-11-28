"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <fieldset className="m-0 grid min-w-0 gap-4 rounded-[18px] border border-line bg-white p-5" id={id}>
    <legend className="px-1 text-base font-extrabold">{title}</legend>
    {children}
  </fieldset>
);

export function Field({ id, label, hint, error, children, count }: { id: string; label: string; hint?: string; error?: string; children: ReactNode; count?: { n: number; max: number } }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[15px] font-bold">
          {label}
        </label>
        {count && (
          <span className={cn("text-[12px] font-bold", count.n > count.max ? "text-brand" : "text-muted")} data-counter={id} aria-live="polite">
            {count.n} / {count.max}
          </span>
        )}
      </div>
      {hint && <p className="m-0 text-[13px] text-muted">{hint}</p>}
      {children}
      {error && (
        <p className="m-0 text-sm font-bold text-brand" data-error={id}>
          {error}
        </p>
      )}
    </div>
  );
}

/** One item per line. */
export const linesToList = (v: string) => v.split("\n").map((x) => x.trim()).filter(Boolean);

/** Rows of two or three text inputs (FAQ, sources, Rules Hub anchors, changelog). */
export function RowsEditor<K extends string>({ id, rows, keys, labels, onChange, addLabel, wide }: { id: string; rows: Record<K, string>[]; keys: K[]; labels: Record<K, string>; onChange: (rows: Record<K, string>[]) => void; addLabel: string; wide?: K }) {
  const blank = Object.fromEntries(keys.map((k) => [k, ""])) as Record<K, string>;
  return (
    <div className="grid gap-2" data-rows={id}>
      {rows.map((r, i) => (
        <div key={i} className="grid gap-2 rounded-[12px] bg-cloud-2 p-2 md:grid-cols-[repeat(var(--n),minmax(0,1fr))_auto]" style={{ ["--n" as string]: keys.length }}>
          {keys.map((k) =>
            k === wide ? (
              <textarea key={k} aria-label={`${labels[k]} ${i + 1}`} className="field min-h-11 min-w-0" rows={2} value={r[k]} onChange={(e) => onChange(rows.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />
            ) : (
              <input key={k} aria-label={`${labels[k]} ${i + 1}`} className="field min-h-11 min-w-0" value={r[k]} onChange={(e) => onChange(rows.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />
            ),
          )}
          <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Remove row ${i + 1}`}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-outline min-h-11 justify-self-start" onClick={() => onChange([...rows, blank])} data-add={id}>
        {addLabel}
      </button>
    </div>
  );
}

export const StatusPill = ({ status }: { status: string }) => (
  <span className={cn("rounded-md px-2 py-[2px] text-[12px] font-bold uppercase", status === "published" ? "bg-green-100 text-green" : status === "archived" ? "bg-fog text-muted" : "bg-coral-50 text-brand")} data-status={status}>
    {status}
  </span>
);
