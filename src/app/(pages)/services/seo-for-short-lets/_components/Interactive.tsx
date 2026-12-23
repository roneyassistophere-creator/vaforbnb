"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { areas, bars, faq, gbp, guests, myths, otherResults, street, tabs, verdicts } from "../content";

/* "The search": a results page, search tabs and a report, in the brand palette. */

function Seg<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full bg-grey-100 p-1" role="group" aria-label={label}>
      {options.map(([k, t]) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          onClick={() => onChange(k)}
          className={cn(
            "min-h-10 cursor-pointer rounded-full border-none px-4 text-[14px] font-medium tracking-[-0.01em] transition-all",
            value === k ? "bg-white text-navy shadow-[0_2px_8px_rgba(20,33,43,0.12)]" : "bg-transparent text-grey-500 hover:text-navy",
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

const SearchIcon = ({ size = 20, color = "#6E6E73" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
    <circle cx="11" cy="11" r="7" fill="none" stroke={color} strokeWidth="2" />
    <path d="M16 16l5 5" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** The page's own navigation: search-engine style tabs, pinned while you scroll. */
export function SearchTabs() {
  const [ids] = useState(() => tabs.map(([id]) => id));
  const active = useActiveSection(ids);
  return (
    <nav aria-label="On this page" className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex items-center gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden">
        <span className="mr-3 hidden items-center gap-2 py-3.5 text-[13px] font-medium text-grey-500 md:flex">
          <SearchIcon size={16} />
          SEO for short lets
        </span>
        {tabs.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            className={cn("relative flex-none px-3 py-4 text-[13px] font-medium whitespace-nowrap no-underline transition-colors", active === id ? "text-navy" : "text-grey-500 hover:text-navy")}
          >
            {label}
            <span className={cn("absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-pink transition-opacity", active === id ? "opacity-100" : "opacity-0")} aria-hidden="true" />
          </a>
        ))}
      </div>
    </nav>
  );
}

/** Hero: what a guest sees on Google, with and without SEO. */
export function SearchSimulator() {
  const [g, setG] = useState(0);
  const [mode, setMode] = useState<"with" | "without">("with");
  const guest = guests[g];
  const withSeo = mode === "with";
  const yours = { url: "yourbrand.co.uk › stays", t: guest.title, d: guest.d };
  const results = withSeo ? [otherResults[0], yours, otherResults[1]] : otherResults;

  return (
    <div className="mx-auto box-border max-w-[860px]">
      <div className="flex min-h-[64px] items-center gap-4 rounded-full bg-white px-6 shadow-[0_8px_40px_-8px_rgba(20,33,43,0.18)] ring-1 ring-grey-200">
        <SearchIcon />
        <span className="flex-1 truncate text-[17px] text-navy">{guest.q}</span>
        <span className="hidden size-2 rounded-full bg-pink sm:block" aria-hidden="true" />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Guest type">
        <span className="mr-1 text-[13px] font-medium text-grey-500">Guest:</span>
        {guests.map((x, i) => (
          <button
            key={x.t}
            type="button"
            aria-pressed={g === i}
            onClick={() => setG(i)}
            className={cn("min-h-9 cursor-pointer rounded-full border-none px-4 text-[13px] font-medium transition-colors", g === i ? "bg-navy text-white" : "bg-grey-100 text-navy hover:bg-grey-200")}
          >
            {x.t}
          </button>
        ))}
      </div>

      <div className="mt-10 rounded-[32px] bg-white p-5 text-left ring-1 ring-grey-200 md:p-8">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <Seg
            label="Your website"
            value={mode}
            onChange={setMode}
            options={[
              ["without", "Without SEO"],
              ["with", "With SEO"],
            ]}
          />
          <span className="text-[12px] text-grey-500">Illustration only. Rankings can’t be guaranteed.</span>
        </div>
        <div aria-live="polite">
          {results.map((r) => {
            const mine = r === yours;
            return (
              <div key={r.url} className={cn("border-b border-grey-100 py-5 last:border-b-0", mine && "-mx-3 rounded-[20px] border-b-0 bg-grey-50 px-3 md:-mx-4 md:px-4")}>
                <p className="m-0 flex items-center gap-2.5 text-[13px] text-grey-500">
                  <span className={cn("inline-flex size-[26px] flex-none rounded-full", mine ? "bg-pink" : "bg-grey-200")} />
                  {r.url}
                  {mine && <span className="ml-auto rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-semibold text-white">Your website</span>}
                </p>
                <p className="m-0 mt-1.5 mb-1 text-[20px] leading-[1.3] font-semibold tracking-[-0.015em] text-navy">{r.t}</p>
                <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{r.d}</p>
              </div>
            );
          })}
          <div className={cn("mt-4 flex items-start gap-3 rounded-[18px] px-5 py-4 text-[14px] leading-[1.55] font-medium", withSeo ? "bg-navy text-white" : "bg-grey-100 text-navy")}>
            <span className={cn("mt-1.5 size-2 flex-none rounded-full", withSeo ? "bg-pink" : "bg-grey-400")} aria-hidden="true" />
            {withSeo
              ? "With a page built for this search, your site has a chance to appear, and the guest contacts you directly."
              : "Your site isn’t on the first page for this search. The guest books through an OTA, and you pay the commission."}
          </div>
        </div>
      </div>
    </div>
  );
}

/** "Is SEO right for you yet?" portfolio slider. */
export function FitSlider() {
  const [units, setUnits] = useState(12);
  const vi = verdicts.findIndex((v) => units <= v.max);
  const v = verdicts[vi];
  const bandCols = ["#D2D2D7", "#F0595A", "#14212B"];
  return (
    <div className="rounded-[32px] bg-grey-50 p-7 md:p-10">
      <label htmlFor="units" className="text-[14px] font-medium text-grey-500">
        How many properties do you run?
      </label>
      <p className="m-0 mt-2 mb-3 text-[72px] leading-none font-bold tracking-[-0.05em] text-navy" aria-live="polite">
        {units}
        <span className="ml-2 text-[20px] font-medium tracking-normal text-grey-500">{units === 1 ? "property" : "properties"}</span>
      </p>
      <input id="units" type="range" min={1} max={30} step={1} value={units} onChange={(e) => setUnits(Number(e.target.value))} className="h-8 w-full accent-[#14212B]" />
      <div className="mb-6 flex justify-between text-[12px] text-grey-500">
        <span>1</span>
        <span>10</span>
        <span>20</span>
        <span>30+</span>
      </div>
      <div className="mb-7 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {bandCols.map((c, i) => (
          <div key={c} className="h-1.5 rounded-full transition-colors duration-300" style={{ background: i <= vi ? c : "#E2E2E6" }} />
        ))}
      </div>
      <div aria-live="polite" className="rounded-[24px] bg-white p-6">
        <p className="m-0 inline-block rounded-full px-3 py-1 text-[12px] font-semibold" style={{ background: v.bg, color: v.fg }}>
          {v.k}
        </p>
        <p className="m-0 mt-4 mb-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.025em] text-navy">{v.h}</p>
        <p className="m-0 text-[15px] leading-[1.65] text-grey-500">{v.t}</p>
      </div>
    </div>
  );
}

/** Shop on an unmarked street vs a signposted one. */
export function StreetCompare() {
  const [mode, setMode] = useState<"without" | "with">("without");
  const w = mode === "without";
  const st = street[mode];
  const people = w ? ["#A1A1A6", "#424245", "#424245", "#424245", "#424245", "#424245"] : ["#F0595A", "#F0595A", "#FFFFFF", "#F0595A", "#FFFFFF", "#F0595A"];
  return (
    <>
      <div className="mb-8 flex justify-center">
        <Seg
          label="Compare"
          value={mode}
          onChange={setMode}
          options={[
            ["without", "Without SEO"],
            ["with", "With SEO"],
          ]}
        />
      </div>
      <div className={cn("overflow-hidden rounded-[36px] px-5 pt-12 transition-colors duration-500 md:px-10", w ? "bg-grey-100" : "bg-[#FDECEC]")} aria-hidden="true">
        <div className="flex h-[230px] items-end justify-center gap-[18px]">
          <div className={cn("h-[150px] w-[110px] rounded-t-[14px] transition-colors duration-500 max-sm:hidden", w ? "bg-grey-300" : "bg-[#F8D3D3]")} />
          <div className="relative flex h-[210px] w-[220px] flex-col items-center rounded-t-[16px] bg-white shadow-[0_-10px_40px_rgba(20,33,43,0.06)]">
            <div className={cn("-mt-[18px] rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors duration-500", w ? "bg-grey-200 text-grey-400" : "bg-pink text-navy")}>
              {st.label}
            </div>
            <div className="mt-[22px] flex gap-2.5">
              <div className="h-[50px] w-[60px] rounded-[8px] bg-grey-100" />
              <div className="h-[50px] w-[60px] rounded-[8px] bg-grey-100" />
            </div>
            <div className="mt-auto h-[74px] w-[46px] rounded-t-[8px] bg-navy" />
          </div>
          <div className={cn("h-[120px] w-[130px] rounded-t-[14px] transition-colors duration-500 max-sm:hidden", w ? "bg-grey-200" : "bg-[#F8A3A4]")} />
          <div className="ml-5 hidden flex-col items-center gap-1.5 md:flex">
            <div className={cn("max-w-[150px] rounded-[10px] px-3 py-2 text-center text-[12px] font-semibold text-white transition-colors", w ? "bg-grey-400" : "bg-navy")}>{st.postT}</div>
            <div className="h-[120px] w-1 rounded-full bg-navy" />
          </div>
        </div>
        <div className="-mx-5 flex h-[46px] items-center justify-center gap-3.5 bg-grey-700 md:-mx-10">
          {people.map((p, i) => (
            <span key={i} className="size-3 rounded-full transition-colors duration-500" style={{ background: p }} />
          ))}
        </div>
      </div>
      <ul className="m-0 mt-6 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2" aria-live="polite">
        {st.rows.map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-[20px] bg-grey-50 px-5 py-4 text-[15px] leading-normal text-grey-700">
            <span className={cn("flex size-6 flex-none items-center justify-center rounded-full text-[13px] font-semibold", w ? "bg-grey-200 text-grey-500" : "bg-navy text-white")} aria-hidden="true">
              {w ? "×" : "✓"}
            </span>
            {t}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Eight included areas, shown as a sample monthly report. */
export function IncludedAreas({ heading }: { heading: ReactNode }) {
  const [idx, setIdx] = useState(0);
  const a = areas[idx];
  const n = String(idx + 1).padStart(2, "0");
  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)]">
        {heading}
        <div className="mt-10 grid gap-1">
          {areas.map((x, i) => (
            <button
              key={x.t}
              type="button"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-[52px] cursor-pointer items-center gap-4 rounded-[16px] border-none px-5 text-left text-[16px] font-medium transition-colors",
                idx === i ? "bg-white text-navy shadow-[0_4px_16px_rgba(20,33,43,0.08)]" : "bg-transparent text-grey-500 hover:text-navy",
              )}
            >
              <span className={cn("text-[12px] font-semibold", idx === i ? "text-pink" : "text-grey-400")}>{String(i + 1).padStart(2, "0")}</span>
              {x.t}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_-30px_rgba(20,33,43,0.25)]" aria-live="polite">
        <div className="flex items-center justify-between gap-3 bg-navy px-7 py-5 text-white">
          <span className="text-[15px] font-semibold">Monthly SEO report</span>
          <span className="text-[12px] text-grey-400">[Client] · [Month]</span>
        </div>
        <div className="p-7 md:p-9">
          <p className="m-0 mb-2 text-[13px] font-medium text-grey-500">
            {n} · {a.t}
          </p>
          <p className="m-0 mb-5 text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-navy">{a.h}</p>
          {a.pts.map((p) => (
            <div key={p} className="flex gap-3 border-t border-grey-100 py-3 text-[15px] leading-normal text-grey-700">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#F0595A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {p}
            </div>
          ))}
          <div className="mt-6 rounded-[20px] bg-grey-50 p-5">
            <p className="m-0 mb-4 text-[13px] font-medium text-grey-500">Clicks from Google (placeholder data)</p>
            <div className="flex h-[96px] items-end gap-1.5" aria-hidden="true">
              {bars.map((b, i) => (
                <div key={i} className={cn("flex-1 rounded-t-[4px]", i === bars.length - 1 ? "bg-navy" : "bg-grey-300")} style={{ height: b }} />
              ))}
            </div>
            <p className="m-0 mt-3 text-[12px] text-grey-500">[Real Search Console data goes here]</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Google Business Profile eligibility quick check. */
export function GbpCheck() {
  const [idx, setIdx] = useState(0);
  const r = gbp[idx];
  return (
    <>
      <div className="grid gap-2" role="radiogroup" aria-label="What to list">
        {gbp.map((o, i) => (
          <button
            key={o.t}
            type="button"
            role="radio"
            aria-checked={idx === i}
            onClick={() => setIdx(i)}
            className={cn(
              "flex min-h-14 cursor-pointer items-center gap-3 rounded-[16px] border-none bg-white px-5 text-left text-[15px] font-medium text-navy transition-shadow",
              idx === i ? "ring-2 ring-navy" : "ring-1 ring-grey-200 hover:ring-grey-300",
            )}
          >
            <span className={cn("flex size-[18px] flex-none items-center justify-center rounded-full", idx === i ? "bg-navy" : "ring-1 ring-grey-300")} aria-hidden="true">
              {idx === i && <span className="size-1.5 rounded-full bg-white" />}
            </span>
            {o.t}
          </button>
        ))}
      </div>
      <div className="mt-5 rounded-[20px] p-6 transition-colors" style={{ background: r.bg, color: r.fg }} aria-live="polite">
        <p className="m-0 mb-2 text-[18px] font-semibold tracking-[-0.015em]">{r.h}</p>
        <p className="m-0 text-[15px] leading-[1.6] opacity-80">{r.x}</p>
      </div>
    </>
  );
}

/** Tap-to-reveal myth or fact cards. */
export function MythCards() {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {myths.map((m, i) => {
        const on = !!open[i];
        const fact = m.k === "Fact";
        return (
          <button
            key={m.t}
            type="button"
            aria-pressed={on}
            onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
            className={cn(
              "flex min-h-[210px] cursor-pointer flex-col justify-between gap-4 rounded-[28px] border-none p-6 text-left transition-colors duration-300",
              on ? (fact ? "bg-pink text-navy" : "bg-navy text-white") : "bg-white text-navy hover:shadow-[0_8px_24px_rgba(20,33,43,0.08)]",
            )}
          >
            <span className={cn("self-start rounded-full px-3 py-1 text-[12px] font-semibold", on ? (fact ? "bg-navy text-white" : "bg-white/10 text-pink") : "bg-grey-100 text-grey-700")}>
              {on ? m.k : "Myth or fact?"}
            </span>
            <span className={cn("text-[16px] leading-[1.45]", on ? "font-normal" : "font-semibold")}>{on ? m.x : m.t}</span>
          </button>
        );
      })}
    </div>
  );
}

/** "People also ask" style accordion. */
export function PeopleAlsoAsk() {
  const [open, setOpen] = useState(0);
  return (
    <div className="overflow-hidden rounded-[28px] bg-white ring-1 ring-grey-200">
      {faq.map((q, i) => {
        const on = open === i;
        return (
          <div key={q.q} className="border-t border-grey-100 first:border-t-0">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`paa-${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-4 border-none bg-white px-6 text-left text-[17px] font-semibold tracking-[-0.015em] text-navy"
              >
                {q.q}
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={cn("flex-none transition-transform", on && "rotate-180")}>
                  <path d="M6 9l6 6 6-6" fill="none" stroke={on ? "#F0595A" : "#6E6E73"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </h3>
            <div id={`paa-${i}`} hidden={!on} className="px-6 pb-6 text-[15px] leading-[1.65] text-grey-500">
              {q.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
