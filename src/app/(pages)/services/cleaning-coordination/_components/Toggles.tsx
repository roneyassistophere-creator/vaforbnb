"use client";

import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { comparePairs, proofRules, shotLists, stops, tiles } from "../content";

const ids: string[] = stops.map(([id]) => id);
const START = 11 * 60;
const SPAN = 4 * 60;
const clock = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(Math.floor(mins % 60)).padStart(2, "0")}`;

/** Sticky nav as the turnover window: scrolling the page runs the clock from 11:00 check-out to 15:00 check-in. */
export function TurnoverClock() {
  const [p, setP] = useState(0);
  const active = useActiveSection(ids);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  const ready = p > 0.985;
  const label = stops.find(([id]) => id === active)?.[1];

  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-[60px] items-center gap-4 md:gap-6">
        <span className="flex flex-none items-baseline gap-2">
          <span className="text-[20px] font-bold tracking-[-0.03em] text-navy tabular-nums" aria-hidden="true">
            {clock(START + p * SPAN)}
          </span>
          <span className={cn("hidden text-[12px] font-medium sm:inline", ready ? "text-pink" : "text-grey-500")}>{ready ? "Ready for check-in" : (label ?? "Check-out")}</span>
        </span>
        <div className="relative hidden h-[60px] flex-1 items-center md:flex" aria-hidden="true">
          <div className="relative h-1 w-full rounded-full bg-grey-100">
            <div className="absolute inset-y-0 left-0 rounded-full bg-pink" style={{ width: `${p * 100}%` }} />
            {[0, 1, 2, 3, 4].map((h) => (
              <span key={h} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${h * 25}%` }}>
                <span className={cn("block size-2.5 rounded-full border-2 border-white", p * 4 >= h ? "bg-pink" : "bg-grey-300")} />
                <span className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] text-grey-400 tabular-nums">{11 + h}:00</span>
              </span>
            ))}
          </div>
        </div>
        <nav aria-label="On this page" className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
          {stops.map(([id, l]) => (
            <a key={id} href={`#${id}`} className={cn("flex-none rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap", active === id ? "bg-navy text-white" : "text-grey-500")}>
              {l}
            </a>
          ))}
        </nav>
        <a href="#checklist" className="ui-btn ui-btn-primary ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Free checklist
        </a>
      </div>
    </div>
  );
}

function Segmented<T extends string>({ options, value, onChange, label, className }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex flex-wrap gap-1 rounded-full bg-grey-100 p-1", className)}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={cn(
              "min-h-[40px] cursor-pointer rounded-full border-none px-5 text-[14px] font-medium transition-colors",
              on ? "bg-navy text-white" : "bg-transparent text-grey-500 hover:text-navy",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Checkbox drawn as the page's signature: ticked (pink) or empty. */
export function Box({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cn("flex size-6 flex-none items-center justify-center rounded-[7px] border-2", on ? "border-pink bg-pink" : "border-grey-300 bg-white", className)} aria-hidden="true">
      {on && (
        <svg width="13" height="13" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** "Basic forwarding vs VA for BnB", as a checklist that ticks itself. */
export function CompareToggle({ heading }: { heading: React.ReactNode }) {
  const [mode, setMode] = useState<"basic" | "va">("va");
  const va = mode === "va";
  return (
    <>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
        {heading}
        <Segmented
          label="Compare"
          value={mode}
          onChange={setMode}
          options={[
            { key: "basic", label: "Basic forwarding" },
            { key: "va", label: brand.name },
          ]}
        />
      </div>
      <div className="grid grid-cols-1 border-t border-navy md:grid-cols-2 md:gap-x-12" aria-live="polite">
        {comparePairs.map((p) => (
          <div key={p[0]} className="flex items-start gap-4 border-b border-grey-200 py-5">
            <Box on={va} className="mt-0.5" />
            <span className={cn("text-[17px] leading-[1.5]", va ? "font-medium text-navy" : "text-grey-500 line-through decoration-grey-300")}>{va ? p[1] : p[0]}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** Before/after photo standard with the matching photo checklist. */
export function PhotoStandard() {
  const [shot, setShot] = useState<"before" | "after">("after");
  const rows = shotLists[shot];
  const stamp = shotLists.stamps[shot];

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        <p className="ui-eyebrow">Our photo and video standard</p>
        <h2 className="ui-h2">
          Two sets of evidence, <span className="ui-accent">every single turnover</span>
        </h2>
        <p className="ui-lead mt-5 mb-8">
          <strong className="text-navy">Before</strong> shows how the guest left it, for damage and extra-cleaning claims. <strong className="text-navy">After</strong> shows how the next guest found
          it, for cleanliness complaints.
        </p>
        <Segmented
          label="Before or after photos"
          className="mb-6 bg-white"
          value={shot}
          onChange={setShot}
          options={[
            { key: "before", label: "Before (on arrival)" },
            { key: "after", label: "After (finished)" },
          ]}
        />
        <div className="rounded-[24px] bg-white px-6 py-2" aria-live="polite">
          {rows.map((r) => (
            <div key={r.a} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 border-b border-grey-200 py-4 last:border-b-0 md:grid-cols-[130px_minmax(0,1fr)]">
              <span className="text-[14px] font-semibold text-navy">{r.a}</span>
              <span className="text-[14px] leading-[1.55] text-grey-500">{r.t}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-5 grid grid-cols-3 gap-2" aria-hidden="true">
          {tiles.map((p) => (
            <div key={p.l} className="relative flex aspect-square items-end rounded-[16px] p-2.5" style={{ background: p.bg }}>
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-navy">{p.l}</span>
              <span className="absolute top-2.5 right-2.5 rounded-[6px] bg-navy px-1.5 py-[3px] text-[10px] font-semibold text-white tabular-nums">{stamp}</span>
              {shot === "after" && <Box on className="absolute top-2.5 left-2.5 size-5 rounded-[6px] max-sm:hidden" />}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {proofRules.map((r) => (
            <div key={r.h} className="rounded-[20px] bg-white p-5">
              <p className="m-0 mb-1.5 text-[15px] font-semibold text-navy">{r.h}</p>
              <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{r.t}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
