"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { whoTabs } from "../content";

export function WhoTabs() {
  const [idx, setIdx] = useState(0);
  const w = whoTabs[idx];

  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {whoTabs.map((t, i) => {
          const on = idx === i;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => setIdx(i)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full border-none px-5 text-sm font-medium tracking-[-0.01em] transition-colors",
                on ? "bg-navy text-white" : "bg-grey-50 text-navy hover:bg-grey-100",
              )}
            >
              {t.tab}
            </button>
          );
        })}
      </div>
      <div className="ui-card grid grid-cols-1 gap-2 overflow-hidden p-2 md:grid-cols-2" aria-live="polite">
        <div className="flex flex-col justify-center p-7 md:p-12">
          <p className="m-0 mb-3 text-[13px] font-semibold text-grey-500">{w.tag}</p>
          <p className="m-0 mb-4 text-[clamp(28px,3vw,38px)] leading-[1.1] font-bold tracking-[-0.04em] text-navy">{w.h}</p>
          <p className="m-0 mb-8 text-[17px] leading-[1.6] text-grey-500">{w.t}</p>
          <SmartLink href={w.href} className="ui-btn ui-btn-primary self-start">
            {w.cta}
          </SmartLink>
        </div>
        <div className="rounded-[20px] bg-white p-7 md:p-12">
          <p className="m-0 mb-6 text-[13px] font-semibold text-grey-500">What we take on</p>
          <div className="grid gap-5">
            {w.pts.map((p) => (
              <div key={p} className="flex items-start gap-3.5">
                <Tick size={20} className="mt-0.5" />
                <span className="text-[16px] leading-[1.5] font-medium tracking-[-0.01em] text-navy">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
