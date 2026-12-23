"use client";

import { useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { AIRBNB_HOST_FEE, axis, tipFilters, tips, toolOptions } from "../content";

const fmt = (n: number) => n.toFixed(2).replace(/\.00$/, "");
const ids: string[] = axis.map(([id]) => id);

/** Sticky nav drawn as a chart's x-axis: tick marks, labels, and a pink marker on the section you're reading. */
export function ChartAxis() {
  const active = useActiveSection(ids);
  const at = Math.max(0, ids.indexOf(active ?? ""));
  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-white/10 bg-navy/95 text-white backdrop-blur-xl">
      <div className="wrap flex h-[56px] items-center gap-5">
        <span className="hidden flex-none text-[14px] font-semibold tracking-[-0.01em] lg:inline">Pricing optimisation</span>
        <nav aria-label="On this page" className="relative flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {axis.map(([id, label], i) => {
            const on = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "group relative flex h-[56px] flex-none flex-col justify-center px-3 text-[12px] font-medium whitespace-nowrap tabular-nums transition-colors",
                  on ? "text-white" : i < at ? "text-white/55" : "text-white/40 hover:text-white/80",
                )}
              >
                <span className="text-[10px] text-white/35">{String(i + 1).padStart(2, "0")}</span>
                {label}
                <span className={cn("absolute bottom-0 left-3 h-[6px] w-px", on ? "h-[10px] w-[2px] bg-pink" : "bg-white/25")} aria-hidden="true" />
              </a>
            );
          })}
        </nav>
        <a href="#review" className="ui-btn ui-btn-pink ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Free pricing review
        </a>
      </div>
    </div>
  );
}

/** Nightly price slider showing the 15.5% host-only fee as a split bar. */
export function FeeCalculator() {
  const [price, setPrice] = useState(100);
  const fee = price * AIRBNB_HOST_FEE;
  return (
    <div className="rounded-[32px] bg-white p-7 text-navy shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] md:p-10">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <label htmlFor="fee" className="text-[15px] font-medium text-grey-500">
          Your nightly price
        </label>
        <span className="text-[40px] leading-none font-bold tracking-[-0.04em] tabular-nums">£{price}</span>
      </div>
      <input id="fee" type="range" min={50} max={300} step={5} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="h-7 w-full accent-pink" />
      <div className="mt-7 flex h-14 overflow-hidden rounded-[14px]" aria-hidden="true">
        <div className="flex items-center bg-navy px-4 text-[13px] font-semibold text-white" style={{ width: `${(1 - AIRBNB_HOST_FEE) * 100}%` }}>
          You receive
        </div>
        <div className="flex flex-1 items-center justify-center bg-pink text-[12px] font-semibold text-white">15.5%</div>
      </div>
      <div className="mt-5 grid grid-cols-2 border-t border-grey-200" aria-live="polite">
        <div className="pt-5 pr-4">
          <p className="m-0 mb-1 text-[13px] text-grey-500">Airbnb fee</p>
          <p className="m-0 text-[30px] font-bold tracking-[-0.03em] text-pink tabular-nums">−£{fmt(fee)}</p>
        </div>
        <div className="border-l border-grey-200 pt-5 pl-5">
          <p className="m-0 mb-1 text-[13px] text-grey-500">You receive</p>
          <p className="m-0 text-[30px] font-bold tracking-[-0.03em] tabular-nums">£{fmt(price - fee)}</p>
        </div>
      </div>
      <p className="m-0 mt-6 rounded-[16px] bg-grey-50 p-4 text-[15px] leading-[1.55] text-grey-700">
        To take home <strong className="text-navy tabular-nums">£{price}</strong> a night, you’d need to price at{" "}
        <strong className="text-navy tabular-nums">£{fmt(price / (1 - AIRBNB_HOST_FEE))}</strong>.
      </p>
    </div>
  );
}

const catLabel = (c: string) => c.charAt(0) + c.slice(1).toLowerCase();

/** 12 pricing tips, filterable by category, laid out as a hairline data grid. */
export function TipsFilter({ heading }: { heading: React.ReactNode }) {
  const [filter, setFilter] = useState(0);
  const cat = tipFilters[filter].cat;
  const shown = tips.map((t, i) => ({ ...t, n: String(i + 1).padStart(2, "0") })).filter((t) => !cat || t.cat === cat);
  return (
    <>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
        {heading}
        <div className="inline-flex flex-wrap gap-1 rounded-full bg-grey-100 p-1" role="group" aria-label="Filter tips">
          {tipFilters.map((f, i) => (
            <button
              key={f.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
              className={cn(
                "min-h-[40px] cursor-pointer rounded-full border-none px-4 text-[14px] font-medium transition-colors",
                filter === i ? "bg-navy text-white" : "bg-transparent text-grey-500 hover:text-navy",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 border-t border-l border-grey-200 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {shown.map((t) => (
          <div key={t.n} className="flex flex-col gap-3 border-r border-b border-grey-200 bg-white p-7">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-pink tabular-nums">{t.n}</span>
              <span className="text-[12px] font-medium text-grey-500">{catLabel(t.cat)}</span>
            </div>
            <h3 className="m-0 text-[18px] leading-[1.35] font-semibold tracking-[-0.015em] text-navy">{t.h}</h3>
            <p className="m-0 text-[15px] leading-[1.6] text-grey-500">{t.t}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/** Free pricing review request (opens the visitor's email app). */
export function ReviewForm() {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [`Listing link: ${d.get("listing") ?? ""}`, `First name: ${d.get("name") ?? ""}`, `Email: ${d.get("email") ?? ""}`, `Pricing tool: ${d.get("tool") ?? ""}`].join("\n");
    window.location.href = `mailto:${brand.contact.email}?subject=${encodeURIComponent("Free pricing review")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const field = "field rounded-[12px]";
  const lab = "grid gap-1.5 text-[14px] font-medium text-navy";
  return (
    <form aria-label="Free pricing review" onSubmit={onSubmit} className="grid gap-4 rounded-[32px] bg-white p-7 text-navy md:p-9">
      <label className={lab}>
        Listing link
        <input name="listing" type="url" required placeholder="https://airbnb.co.uk/rooms/…" className={field} />
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={lab}>
          First name
          <input name="name" type="text" className={field} />
        </label>
        <label className={lab}>
          Email
          <input name="email" type="email" required className={field} />
        </label>
      </div>
      <fieldset className="m-0 border-none p-0">
        <legend className="mb-2 p-0 text-[14px] font-medium">Pricing tool you use</legend>
        <div className="flex flex-wrap gap-2">
          {toolOptions.map((o) => (
            <label
              key={o}
              className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-grey-300 px-3.5 text-[14px] font-medium has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pink"
            >
              <input type="radio" name="tool" value={o} className="sr-only" />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="ui-btn ui-btn-primary mt-2 w-full">
        Review my pricing
      </button>
      {sent && (
        <p className="m-0 text-[13px] text-grey-500" role="status">
          Your email app should open. If not, email us at {brand.contact.email}.
        </p>
      )}
    </form>
  );
}
