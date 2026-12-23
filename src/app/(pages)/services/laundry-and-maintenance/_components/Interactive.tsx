"use client";

import { useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { areas, companies, faq, faqCats, linenOptions, linenSets, orderNav, quotes, type FaqCat } from "../content";

const ids: string[] = orderNav.map(([id]) => id);

/** Sticky nav as a two-part work order: Laundry | Maintenance, then the rest. */
export function OrderNav() {
  const active = useActiveSection(ids);
  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-[60px] items-center gap-4">
        <span className="hidden flex-none text-[14px] font-semibold tracking-[-0.01em] text-navy lg:inline">Laundry and maintenance</span>
        <nav aria-label="On this page" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] lg:justify-center [&::-webkit-scrollbar]:hidden">
          <span className="flex flex-none rounded-full bg-grey-100 p-1">
            {orderNav.slice(0, 2).map(([id, l]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={cn("rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors", active === id ? "bg-navy text-white" : "text-grey-500 hover:text-navy")}
              >
                {l}
              </a>
            ))}
          </span>
          {orderNav.slice(2).map(([id, l]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              className={cn("flex-none rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors", active === id ? "text-pink" : "text-grey-500 hover:text-navy")}
            >
              {l}
            </a>
          ))}
        </nav>
        <a href={brand.links.bookCall} className="ui-btn ui-btn-primary ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Book a call
        </a>
      </div>
    </div>
  );
}

/** A tag card with a punched hole: the page's signature (laundry tags, job tickets). */
export function TagCard({ children, className, hole = "bg-white", dark }: { children: ReactNode; className?: string; hole?: string; dark?: boolean }) {
  return (
    <div className={cn("relative rounded-[24px] p-6 md:p-7", dark ? "bg-navy text-white" : "border border-grey-200 bg-white text-navy", className)}>
      <span className={cn("absolute top-6 right-6 size-3.5 rounded-full ring-1", hole, dark ? "ring-white/25" : "ring-grey-300")} aria-hidden="true" />
      {children}
    </div>
  );
}

function Seg<T extends string>({ items, value, onChange, label }: { items: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full bg-grey-100 p-1" role="group" aria-label={label}>
      {items.map((a) => (
        <button
          key={a}
          type="button"
          aria-pressed={value === a}
          onClick={() => onChange(a)}
          className={cn(
            "min-h-[40px] cursor-pointer rounded-full border-none px-4 text-[14px] font-medium transition-colors",
            value === a ? "bg-navy text-white" : "bg-transparent text-grey-500 hover:text-navy",
          )}
        >
          {a}
        </button>
      ))}
    </div>
  );
}

/** Three ways to handle linen, with the selected option explained. */
export function LinenOptions({ intro }: { intro: ReactNode }) {
  const [idx, setIdx] = useState(0);
  const o = linenOptions[idx];
  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        {intro}
        <p className="m-0 mb-4 text-[15px] font-semibold text-navy">Three ways to handle linen</p>
        <div className="grid gap-2" role="group" aria-label="Linen options">
          {linenOptions.map((x, i) => (
            <button
              key={x.t}
              type="button"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-[64px] cursor-pointer items-center justify-between gap-3 rounded-[18px] border px-5 text-left transition-colors",
                idx === i ? "border-navy bg-navy text-white" : "border-grey-200 bg-white text-navy hover:border-grey-400",
              )}
            >
              <span className="text-[16px] font-semibold">{x.t}</span>
              <span className={cn("text-[12px] font-medium", idx === i ? "text-[#F8A3A4]" : "text-grey-500")}>{x.tag}</span>
            </button>
          ))}
        </div>
      </div>
      <TagCard hole="bg-grey-50" className="shadow-[0_30px_70px_-40px_rgba(20,33,43,0.35)]">
        <div aria-live="polite">
          <p className="m-0 mb-3 text-[13px] font-semibold text-pink">{o.t}</p>
          <p className="m-0 mb-6 max-w-[440px] text-[20px] leading-[1.45] font-semibold tracking-[-0.015em]">{o.how}</p>
          <div className="grid gap-3 border-t border-dashed border-grey-300 pt-5">
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
              <span className="text-[13px] font-medium text-grey-500">Best for</span>
              <span className="text-[15px] leading-[1.55]">{o.best}</span>
            </div>
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
              <span className="text-[13px] font-medium text-pink">Watch for</span>
              <span className="text-[15px] leading-[1.55]">{o.watch}</span>
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-dashed border-grey-300 pt-5">
          <p className="m-0 mb-3 text-[13px] font-semibold">Rule of thumb: 3 sets per bed</p>
          <div className="grid grid-cols-3 gap-2">
            {linenSets.map((s, i) => (
              <div key={s.t} className="rounded-[14px] border border-grey-200 p-3 text-center" style={{ background: s.bg }}>
                <svg width="40" height="26" viewBox="0 0 40 26" aria-hidden="true" className="mx-auto">
                  <rect x="2" y="10" width="36" height="12" rx="3" fill="none" stroke={i === 2 ? "#F0595A" : "#14212B"} strokeWidth="2" />
                  <rect x="5" y="5" width="12" height="7" rx="2.5" fill="none" stroke={i === 2 ? "#F0595A" : "#14212B"} strokeWidth="2" />
                </svg>
                <p className="m-0 mt-1.5 text-[12px] font-medium">{s.t}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-3 text-[12px] text-grey-500">Airbnb also recommends spare sheets and towels for same-day turnovers.</p>
        </div>
      </TagCard>
    </div>
  );
}

/** Linen companies, filterable by area. */
export function CompanyDirectory() {
  const [area, setArea] = useState<(typeof areas)[number]>("All");
  const shown = area === "All" ? companies : companies.filter((c) => c.tags.includes(area));
  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="ui-eyebrow">Directory</p>
          <h3 className="ui-h3 m-0 max-w-[560px] text-[28px] md:text-[34px]">UK linen hire and laundry companies hosts use</h3>
        </div>
        <Seg items={areas} value={area} onChange={setArea} label="Filter by area" />
      </div>
      <div className="border-t border-navy" aria-live="polite">
        {shown.map((c) => (
          <div key={c.n} className="grid grid-cols-1 items-start gap-x-8 gap-y-2 border-b border-grey-200 py-6 md:grid-cols-[1fr_2fr_1fr]">
            <span className="text-[18px] font-semibold tracking-[-0.015em] text-navy">{c.n}</span>
            <span className="text-[15px] leading-[1.6] text-grey-700">{c.o}</span>
            <span className="text-[13px] leading-[1.6] text-grey-500">{c.where}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** Pick one of three example quotes. */
export function QuoteChooser() {
  const [chosen, setChosen] = useState(-1);
  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {quotes.map((q, i) => {
          const on = chosen === i;
          return (
            <TagCard key={q.n} dark={on} hole="bg-white" className="flex flex-col gap-4">
              <div>
                <span className={cn("text-[13px] font-semibold", on ? "text-[#F8A3A4]" : "text-pink")}>{q.n}</span>
                <p className="m-0 mt-1 text-[32px] leading-none font-bold tracking-[-0.04em] tabular-nums">{q.p}</p>
              </div>
              <div className={cn("grid gap-3 border-t border-dashed pt-4", on ? "border-white/20" : "border-grey-300")}>
                {[
                  ["Included", q.inc],
                  ["Earliest date", q.date],
                  ["Reviews", q.rev],
                ].map(([k, v]) => (
                  <div key={k} className="text-[14px] leading-[1.5]">
                    <span className={cn("block text-[12px]", on ? "text-white/55" : "text-grey-500")}>{k}</span>
                    {v}
                  </div>
                ))}
              </div>
              <button type="button" aria-pressed={on} onClick={() => setChosen(i)} className={cn("ui-btn ui-btn-sm mt-auto w-full", on ? "ui-btn-pink" : "ui-btn-secondary")}>
                {on ? "Chosen" : "Choose this quote"}
              </button>
            </TagCard>
          );
        })}
      </div>
      <p className="m-0 mt-4 min-h-[21px] text-[14px] font-medium text-navy" aria-live="polite">
        {chosen >= 0 && `${quotes[chosen].n} chosen. We book it on a day with no guests, confirm access and send you completion photos.`}
      </p>
    </>
  );
}

/** FAQ list with a category filter. */
export function FaqFilter() {
  const [cat, setCat] = useState<FaqCat>("All");
  const shown = cat === "All" ? faq : faq.filter((q) => q.cat === cat);
  return (
    <>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="ui-eyebrow">FAQ</p>
          <h2 className="ui-h2">
            Questions <span className="ui-accent">hosts ask</span>
          </h2>
        </div>
        <Seg items={faqCats} value={cat} onChange={setCat} label="Filter questions" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-live="polite">
        {shown.map((q) => (
          <TagCard key={q.q} hole="bg-grey-50">
            <span className="mb-3 inline-block rounded-full bg-grey-100 px-2.5 py-1 text-[12px] font-medium text-grey-700">{q.cat}</span>
            <h3 className="m-0 mb-3 pr-6 text-[18px] leading-[1.4] font-semibold tracking-[-0.015em]">{q.q}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-500">{q.a}</p>
          </TagCard>
        ))}
      </div>
    </>
  );
}
