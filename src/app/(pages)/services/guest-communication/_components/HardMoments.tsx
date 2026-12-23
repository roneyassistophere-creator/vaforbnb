"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { cases } from "../content";

export function HardMoments() {
  const [picked, setPicked] = useState(0);
  const c = cases[picked];

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16">
      <div>
        <p className="ui-eyebrow">The hard moments</p>
        <h2 className="ui-h2">
          Difficult conversations <span className="ui-accent">we’ve handled</span>
        </h2>
        <p className="ui-lead mt-5 mb-10">Anyone can share a Wi-Fi password. The value is in the difficult moments.</p>
        <div className="grid gap-1" role="tablist" aria-label="Example situations">
          {cases.map((x, i) => (
            <button
              key={x.t}
              type="button"
              role="tab"
              id={`case-tab-${i}`}
              aria-selected={picked === i}
              aria-controls="case-panel"
              onClick={() => setPicked(i)}
              className={cn(
                "flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[20px_20px_20px_6px] border-none px-5 text-left text-[16px] font-medium transition-colors",
                picked === i ? "bg-navy text-white" : "bg-transparent text-grey-500 hover:bg-white hover:text-navy",
              )}
            >
              <span className={cn("size-2 flex-none rounded-full", picked === i ? "bg-pink" : "bg-grey-300")} aria-hidden="true" />
              {x.t}
            </button>
          ))}
        </div>
      </div>
      <div id="case-panel" role="tabpanel" aria-labelledby={`case-tab-${picked}`} className="rounded-[32px_32px_32px_10px] bg-white p-7 md:p-10">
        <h3 className="m-0 mb-8 text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-navy">{c.t}</h3>
        <dl className="m-0 grid gap-6">
          {[
            { k: "Situation", v: c.s, cls: "text-grey-500", strong: false },
            { k: "What we did", v: c.a, cls: "text-navy", strong: false },
            { k: "Outcome", v: c.o, cls: "text-pink", strong: true },
          ].map((row) => (
            <div key={row.k} className="grid grid-cols-1 gap-1 border-t border-grey-100 pt-5 md:grid-cols-[130px_minmax(0,1fr)] md:gap-6">
              <dt className={cn("pt-[3px] text-[13px] font-semibold", row.cls)}>{row.k}</dt>
              <dd className={cn("m-0 text-[16px] leading-[1.6] text-grey-700", row.strong && "font-semibold text-navy")}>{row.v}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 mt-8 text-[13px] text-grey-500">Structure only. Replace with a real anonymised case and a blurred chat screenshot before publishing.</p>
      </div>
    </div>
  );
}
