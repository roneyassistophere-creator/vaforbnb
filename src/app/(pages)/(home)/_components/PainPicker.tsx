"use client";

import { useState } from "react";
import { brand } from "@/config/brand";
import { anchors } from "@/config/navigation";
import { serviceByName } from "@/content/services";
import { cn } from "@/lib/cn";
import { SmartLink } from "@/components/ui/SmartLink";
import { defaultPains, freeToolLinks, pains } from "../content";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";

const PACK_NAMES = [
  ["run", "Run"],
  ["grow", "Grow"],
  ["build", "Build"],
] as const;

export function PainPicker() {
  const [picked, setPicked] = useState<string[]>(defaultPains);
  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const sel = pains.filter((p) => picked.includes(p.id));
  const pkg = PACK_NAMES.filter(([k]) => sel.some((p) => p.pack === k))
    .map(([, n]) => n)
    .join(" + ");
  const fit: string[] = [];
  sel.forEach((p) => p.services.forEach((s) => !fit.includes(s) && fit.push(s)));
  const freeTool = sel[0]?.freeTool ?? "";
  const hosting = toolById("hosting-time-calculator");
  const showTime = !!hosting && isLive(hosting) && sel.some((p) => p.timeTool);

  return (
    <div className="grid grid-cols-1 items-start gap-14 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div>
        <p className="ui-eyebrow">Sound familiar?</p>
        <h2 className="ui-h2">
          Hosting shouldn’t take over <span className="ui-accent">your life</span>
        </h2>
        <p className="ui-lead mt-5 mb-9">
          You started hosting to build income, not a second full-time job. Tap what’s taking your time and we’ll
          show you where to start.
        </p>
        <div className="flex flex-wrap gap-2.5">
          {pains.map((p) => {
            const on = picked.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(p.id)}
                className={cn(
                  "inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border px-[18px] text-[15px] font-medium tracking-[-0.01em] transition-colors",
                  on ? "border-navy bg-navy text-white" : "border-grey-300 bg-white text-navy hover:border-navy",
                )}
              >
                {on ? "✓" : "+"} {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ui-card box-border min-h-[420px] p-7 md:p-9" aria-live="polite">
        {sel.length === 0 ? (
          <div className="flex h-full flex-col justify-center px-2.5 py-10 text-center">
            <p className="m-0 mb-3 text-[28px] font-bold tracking-[-0.035em] text-navy">Pick one or more on the left</p>
            <p className="m-0 text-[15px] leading-[1.6] text-grey-500">
              We’ll show what it’s costing you, what we’d take off your plate, and a free tool you can use today.
            </p>
          </div>
        ) : (
          <>
            <p className="m-0 mb-2 text-[13px] font-semibold text-grey-500">Your starting point</p>
            <p className="m-0 mb-6 text-[34px] leading-[1.1] font-bold tracking-[-0.04em] text-navy">
              Start with: <span className="ui-accent">{pkg}</span>
            </p>
            <div className="mb-7 grid gap-2.5">
              {sel.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="grid grid-cols-1 gap-4 rounded-[16px] bg-white px-5 py-4 md:grid-cols-2"
                >
                  <div>
                    <p className="m-0 mb-1 text-xs font-medium text-grey-500">What it costs you</p>
                    <p className="m-0 text-sm font-semibold text-navy">{r.cost}</p>
                  </div>
                  <div>
                    <p className="m-0 mb-1 text-xs font-medium text-grey-500">What changes</p>
                    <p className="m-0 text-sm font-semibold text-navy">{r.fix}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="m-0 mb-3 text-[13px] font-semibold text-grey-500">Services that fit</p>
            <div className="mb-7 flex flex-wrap gap-2">
              {fit.slice(0, 6).map((name) => (
                <SmartLink
                  key={name}
                  href={anchors.service(serviceByName(name)?.id ?? "")}
                  className="rounded-full bg-navy px-4 py-2 text-[13px] font-medium text-white no-underline transition-colors hover:bg-black hover:text-white"
                >
                  {name} ›
                </SmartLink>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-grey-200 pt-6">
              <span className="text-sm text-grey-500">
                Free today:{" "}
                <SmartLink href={freeToolLinks[freeTool] ?? anchors.tool("")} className="font-semibold text-navy underline decoration-grey-300 underline-offset-4 hover:decoration-navy">
                  {freeTool}
                </SmartLink>
                {showTime && hosting && (
                  <>
                    {" · "}
                    <SmartLink href={toolLink(hosting)} className="font-semibold text-navy underline decoration-grey-300 underline-offset-4 hover:decoration-navy" data-hosting-link>
                      How many hours does it really take?
                    </SmartLink>
                  </>
                )}
              </span>
              <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-primary ui-btn-sm min-h-11">
                Get my free audit
              </SmartLink>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
