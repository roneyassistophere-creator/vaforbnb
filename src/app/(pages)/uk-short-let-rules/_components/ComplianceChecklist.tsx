"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { checklist } from "../content";

/** Self-assessment checklist. Nothing is saved or sent. */
export function ComplianceChecklist() {
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const done = checklist.filter((_, i) => checks[i]).length;
  const pct = Math.round((done / checklist.length) * 100);

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
      <div>
        <p className="ui-eyebrow">Your checklist</p>
        <h2 className="ui-h2">
          How compliant <span className="ui-accent">are you?</span>
        </h2>
        <p className="ui-lead mt-5">Tick what you’ve done. Nothing is saved or sent.</p>
        <p className="m-0 mt-8 mb-3 text-[56px] leading-none font-bold tracking-[-0.05em] text-navy" aria-live="polite">
          {done}
          <span className="text-[20px] tracking-normal text-grey-500"> / {checklist.length}</span>
        </p>
        <div
          className="h-2 overflow-hidden rounded-full bg-grey-200"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checklist progress"
        >
          <div className="h-2 rounded-full bg-pink transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <button type="button" onClick={() => window.print()} className="ui-btn ui-btn-primary mt-8">
          Print or save the checklist (PDF)
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {checklist.map((t, i) => {
          const on = !!checks[i];
          return (
            <button
              key={t}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => setChecks((c) => ({ ...c, [i]: !on }))}
              className={cn(
                "flex min-h-[56px] cursor-pointer items-start gap-3 rounded-[16px] border-none px-4 py-3.5 text-left text-[14.5px] leading-[1.45] text-navy transition-shadow",
                on ? "bg-white shadow-[0_0_0_2px_#14212B]" : "bg-white hover:shadow-[0_8px_24px_rgba(20,33,43,0.06)]",
              )}
            >
              <span
                className={cn(
                  "flex size-5 flex-none items-center justify-center rounded-full border-[1.5px] text-[11px] font-bold text-white",
                  on ? "border-navy bg-navy" : "border-grey-300 bg-white",
                )}
              >
                {on ? "✓" : ""}
              </span>
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
