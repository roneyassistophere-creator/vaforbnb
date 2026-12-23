"use client";

import { useState, type ReactNode } from "react";
import { showPrice } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { blockLines, docs, faq, flow, folders, meterTasks, months, nodes, options, parts, simRows, simText, trainingWeeks } from "../content";

const ids: string[] = nodes.map(([id]) => id);

function Seg<T extends string>({ items, value, onChange, label, dark }: { items: { k: T; l: string }[]; value: T; onChange: (v: T) => void; label: string; dark?: boolean }) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-full p-1", dark ? "bg-white/10" : "bg-grey-100")} role="group" aria-label={label}>
      {items.map((o) => {
        const on = o.k === value;
        return (
          <button
            key={o.k}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.k)}
            className={cn(
              "min-h-[40px] cursor-pointer rounded-full border-none px-5 text-[14px] font-medium transition-colors",
              on ? (dark ? "bg-white text-navy" : "bg-navy text-white") : dark ? "bg-transparent text-white/70 hover:text-white" : "bg-transparent text-grey-500 hover:text-navy",
            )}
          >
            {o.l}
          </button>
        );
      })}
    </div>
  );
}

/** Sticky nav drawn as a flow line: nodes joined by a connector, filled as you pass them. */
export function FlowNav() {
  const active = useActiveSection(ids);
  const at = ids.indexOf(active ?? "");
  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-white/10 bg-navy/95 text-white backdrop-blur-xl">
      <div className="wrap flex h-[60px] items-center gap-5">
        <span className="hidden flex-none text-[14px] font-semibold tracking-[-0.01em] lg:inline">Systemise your business</span>
        <nav aria-label="On this page" className="flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {nodes.map(([id, l], i) => {
            const on = i === at;
            const past = i < at;
            return (
              <span key={id} className="flex flex-none items-center">
                {i > 0 && <span className={cn("h-px w-4 md:w-6", past || on ? "bg-pink" : "bg-white/20")} aria-hidden="true" />}
                <a
                  href={`#${id}`}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors",
                    on ? "bg-white/10 text-white" : past ? "text-white/70" : "text-white/45 hover:text-white",
                  )}
                >
                  <span className={cn("size-2 rounded-full border", on ? "border-pink bg-pink" : past ? "border-pink bg-transparent" : "border-white/40")} aria-hidden="true" />
                  <span className={cn(!on && "max-xl:sr-only")}>{l}</span>
                </a>
              </span>
            );
          })}
        </nav>
        <a href="#price" className="ui-btn ui-btn-pink ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Book a call
        </a>
      </div>
    </div>
  );
}

/** Hero document: pick a sample SOP from the left rail. */
export function SopViewer() {
  const [idx, setIdx] = useState(0);
  const d = docs[idx];
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] md:grid-cols-[280px_minmax(0,1fr)]">
      <div className="p-4 md:p-5">
        <p className="m-0 mb-3 px-3 text-[12px] font-medium text-white/45">SOP library · preview</p>
        <div className="grid gap-1">
          {docs.map((x, i) => (
            <button
              key={x.code}
              type="button"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-none px-3 text-left text-[14px] font-medium transition-colors",
                idx === i ? "bg-white text-navy" : "bg-transparent text-white/70 hover:text-white",
              )}
            >
              <span className={cn("size-2 flex-none rounded-full", idx === i ? "bg-pink" : "border border-white/40")} />
              {x.t}
              <span className={cn("ml-auto text-[11px] whitespace-nowrap tabular-nums", idx === i ? "text-grey-400" : "text-white/35")}>{x.code}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="m-2 rounded-[26px] bg-white px-6 py-8 text-navy md:m-3 md:px-10 md:py-10" aria-live="polite">
        <div className="mb-3 flex flex-wrap justify-between gap-3 text-[12px] text-grey-500">
          <span className="tabular-nums">
            {d.code} · {d.area}
          </span>
          <span>Version [1.2] · Updated [date]</span>
        </div>
        <h2 className="m-0 mb-3 text-[30px] leading-[1.1] font-bold tracking-[-0.035em] md:text-[36px]">{d.t}</h2>
        <p className="m-0 mb-6 max-w-[620px] text-[15px] leading-[1.6] text-grey-700">
          <strong className="text-navy">Purpose:</strong> {d.p}
        </p>
        <div className="mb-7 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {d.meta.map((m) => (
            <div key={m.k} className="rounded-[14px] bg-grey-50 px-4 py-3">
              <p className="m-0 mb-0.5 text-[12px] text-grey-500">{m.k}</p>
              <p className="m-0 text-[14px] font-semibold">{m.v}</p>
            </div>
          ))}
        </div>
        <ol className="relative m-0 mb-7 grid list-none gap-4 p-0">
          <span className="absolute top-3 bottom-3 left-[13px] w-px bg-grey-200" aria-hidden="true" />
          {d.steps.map((t, i) => (
            <li key={t} className="relative flex gap-4 text-[15px] leading-[1.5]">
              <span className="flex size-7 flex-none items-center justify-center rounded-full bg-navy text-[12px] font-semibold text-white ring-4 ring-white tabular-nums">{i + 1}</span>
              <span className="pt-[3px]">{t}</span>
            </li>
          ))}
        </ol>
        <div className="flex gap-3.5 rounded-[16px] bg-[#FDECEC] p-4">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
            <path d="M12 3l10 18H2z" fill="none" stroke="#F0595A" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M12 10v5M12 18h.01" stroke="#F0595A" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <p className="m-0 text-[14px] leading-[1.55] text-grey-700">
            <strong className="text-navy">Escalate to the host if:</strong> {d.e}
          </p>
        </div>
      </div>
    </div>
  );
}

/** A year with and without SOPs, as a 12-month grid. */
export function VaChangeSim() {
  const [mode, setMode] = useState<"without" | "with">("without");
  const cell = (k: string) =>
    k === "t" ? { cls: "bg-pink text-white", l: "Train" } : k === "w" ? { cls: "bg-navy", l: "" } : k === "y" ? { cls: "bg-grey-200 text-navy", l: "You" } : { cls: "bg-grey-50", l: "" };
  const t = simText[mode];
  return (
    <>
      <Seg
        label="Compare"
        value={mode}
        onChange={setMode}
        items={[
          { k: "without", l: "Without SOPs" },
          { k: "with", l: "With SOPs" },
        ]}
      />
      <div className="mt-8 overflow-x-auto rounded-[28px] border border-grey-200 p-6 md:p-8">
        <div className="min-w-[720px]" aria-hidden="true">
          <div className="mb-3 grid grid-cols-[110px_repeat(12,minmax(0,1fr))] gap-1 text-[11px] text-grey-400">
            <span />
            {months.map((m, i) => (
              <span key={i} className="text-center">
                {m}
              </span>
            ))}
          </div>
          {simRows[mode].map((r) => (
            <div key={r.t} className="mb-1.5 grid grid-cols-[110px_repeat(12,minmax(0,1fr))] items-center gap-1">
              <span className="text-[13px] font-semibold text-navy">{r.t}</span>
              {r.p.split(" ").map((k, i) => {
                const c = cell(k);
                return (
                  <span key={i} className={cn("flex h-9 items-center justify-center rounded-[8px] text-[10px] font-semibold transition-colors", c.cls)}>
                    {c.l}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-[13px] text-grey-500">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-[4px] bg-pink" />
            Training
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-[4px] bg-navy" />
            Working independently
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-[4px] bg-grey-200" />
            Your time spent training
          </span>
        </div>
      </div>
      <p className="m-0 mt-6 max-w-[820px] text-[17px] leading-[1.6] text-grey-700" aria-live="polite">
        <strong className="text-navy">{t.h}</strong> {t.t}
      </p>
    </>
  );
}

/** The SOP library as a node map: pick an area, see its documents. */
export function LibraryFolders() {
  const [idx, setIdx] = useState(0);
  const f = folders[idx];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="tablist" aria-label="Library areas">
        {folders.map((x, i) => {
          const on = idx === i;
          return (
            <button
              key={x.t}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="folder-panel"
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-[88px] cursor-pointer flex-col justify-between gap-2 rounded-[18px] border p-4 text-left transition-colors",
                on ? "border-white bg-white text-navy" : "border-white/15 bg-transparent text-white hover:border-white/40",
              )}
            >
              <span className={cn("text-[11px] tabular-nums", on ? "text-pink" : "text-white/40")}>{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[14px] leading-[1.3] font-semibold">{x.t}</span>
            </button>
          );
        })}
      </div>
      <div id="folder-panel" role="tabpanel" className="rounded-[28px] bg-white p-7 text-navy md:p-9">
        <p className="m-0 mb-2 text-[12px] font-medium text-pink tabular-nums">Area {String(idx + 1).padStart(2, "0")}</p>
        <p className="m-0 mb-3 text-[30px] leading-[1.1] font-bold tracking-[-0.035em]">{f.t}</p>
        <p className="m-0 mb-7 text-[15px] leading-[1.6] text-grey-500">{f.d}</p>
        <ul className="relative m-0 grid list-none gap-2 p-0">
          {f.items.map((i) => (
            <li key={i} className="flex items-center gap-3.5 rounded-[14px] bg-grey-50 px-4 py-3.5">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                <path d="M6 3h9l4 4v14H6z" fill="none" stroke="#14212B" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M9 12h7M9 16h5" stroke="#F0595A" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span className="text-[15px] font-medium">{i}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Tap a part to highlight it on the SOP skeleton. */
export function Anatomy({ heading }: { heading: ReactNode }) {
  const [part, setPart] = useState(4);
  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        {heading}
        <div className="mt-10 border-t border-navy">
          {parts.map((p, i) => {
            const on = part === i;
            return (
              <button
                key={p.t}
                type="button"
                aria-pressed={on}
                onClick={() => setPart(i)}
                className={cn(
                  "flex min-h-[52px] w-full cursor-pointer items-center gap-4 border-x-0 border-t-0 border-b border-solid border-grey-200 bg-transparent px-1 text-left transition-colors",
                  on ? "text-navy" : "text-grey-500 hover:text-navy",
                )}
              >
                <span className={cn("flex size-6 flex-none items-center justify-center rounded-full text-[11px] font-semibold tabular-nums", on ? "bg-pink text-white" : "bg-grey-100 text-grey-500")}>
                  {i + 1}
                </span>
                <strong className="w-[130px] flex-none text-[15px] font-semibold">{p.t}</strong>
                <span className="text-[14px] max-sm:hidden">{p.d}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative rounded-[32px] bg-navy p-5 md:p-8" aria-hidden="true">
        <div className="absolute inset-0 rounded-[32px] bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:18px_18px]" />
        <div className="relative rounded-[22px] bg-white p-6">
          {blockLines.map((ls, i) => {
            const on = part === i;
            return (
              <div key={i} className={cn("relative mb-2 flex items-center gap-3 rounded-[12px] p-2 transition-colors", on ? "bg-[#FDECEC] outline outline-2 outline-pink" : "bg-transparent")}>
                <span
                  className={cn("flex size-[22px] flex-none items-center justify-center rounded-full text-[11px] font-semibold tabular-nums", on ? "bg-pink text-white" : "bg-grey-100 text-grey-500")}
                >
                  {i + 1}
                </span>
                <div className="grid flex-1 gap-[5px]">
                  {ls.map(([h, w], j) => (
                    <span key={j} className="block rounded-[4px]" style={{ height: h, width: w, background: on ? "#F8A3A4" : i === 0 ? "#14212B" : "#ECECEF" }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Ready-made / tailored / custom, with the matching delivery flow. */
export function OptionsFlow() {
  const [idx, setIdx] = useState(1);
  const op = options[idx];
  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {options.map((o, i) => {
          const on = idx === i;
          return (
            <button
              key={o.k}
              type="button"
              aria-pressed={on}
              onClick={() => setIdx(i)}
              className={cn(
                "flex cursor-pointer flex-col gap-3 rounded-[28px] border p-7 text-left transition-colors",
                on ? "border-navy bg-navy text-white" : "border-grey-200 bg-white text-navy hover:border-grey-400",
              )}
            >
              <span className={cn("text-[13px] font-semibold", on ? "text-[#F8A3A4]" : "text-pink")}>{o.k}</span>
              <span className="text-[26px] leading-[1.15] font-bold tracking-[-0.03em]">{o.t}</span>
              <span className={cn("text-[15px] leading-[1.55]", on ? "text-white/75" : "text-grey-500")}>{o.d}</span>
              <span className={cn("text-[13px]", on ? "text-white/60" : "text-grey-500")}>Best for: {o.b}</span>
              <span className="mt-2 text-[22px] font-bold tracking-[-0.02em] tabular-nums">From {showPrice(o.price)}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-10 rounded-[28px] bg-grey-50 p-6 md:p-10" aria-live="polite">
        <p className="m-0 mb-8 text-[18px] font-semibold text-navy">{op.flow}</p>
        <ol className="relative m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          <span className="absolute top-[9px] right-0 left-0 hidden h-px bg-grey-300 lg:block" aria-hidden="true" />
          {flow.map((f, i) => {
            const inc = op.steps.includes(i);
            return (
              <li key={f.t} className={cn("relative transition-opacity", inc ? "opacity-100" : "opacity-35")}>
                <span className={cn("mb-4 block size-[18px] rounded-full border-[3px] border-grey-50", inc ? "bg-pink ring-1 ring-pink" : "bg-grey-300 ring-1 ring-grey-300")} aria-hidden="true" />
                <p className="m-0 mb-1 text-[12px] text-grey-500 tabular-nums">Step {i + 1}</p>
                <p className="m-0 mb-1 text-[16px] font-semibold text-navy">{f.t}</p>
                <p className="m-0 text-[13px] leading-[1.5] text-grey-500">{f.d}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

/** 4-week training plan slider. */
export function TrainingPlan({ heading }: { heading: ReactNode }) {
  const [week, setWeek] = useState(1);
  const wk = trainingWeeks[week - 1];
  const label = (v: number) => (v < 20 ? "Learning" : v < 50 ? "With checks" : v < 85 ? "Spot-checked" : "Independent");
  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        {heading}
        <label htmlFor="wk" className="mt-10 block text-[14px] font-medium text-grey-500">
          Week
        </label>
        <p className="m-0 flex items-baseline gap-4" aria-live="polite">
          <span className="text-[88px] leading-none font-bold tracking-[-0.06em] text-navy tabular-nums">{week}</span>
          <span className="text-[22px] font-semibold tracking-[-0.02em] text-pink">{wk.t}</span>
        </p>
        <input id="wk" type="range" min={1} max={4} step={1} value={week} onChange={(e) => setWeek(Number(e.target.value))} className="mt-2 h-8 w-full accent-pink" />
        <p className="m-0 mt-4 text-[16px] leading-[1.6] text-grey-700">{wk.d}</p>
        <div className="mt-7 rounded-[20px] bg-grey-50 p-5 text-[15px] leading-[1.6] text-grey-700">
          <strong className="text-navy">Tip:</strong> when your VA asks something the SOP doesn’t answer, add the answer to the SOP. Within a few weeks, your SOPs cover almost everything.
        </div>
      </div>
      <div className="rounded-[32px] border border-grey-200 p-7 md:p-9">
        <p className="m-0 mb-6 text-[13px] font-medium text-grey-500 tabular-nums">Who does what · week {week}</p>
        {meterTasks.map((t, i) => {
          const v = wk.v[i];
          const done = v >= 85;
          return (
            <div key={t} className="mb-5">
              <div className="mb-2 flex justify-between text-[14px]">
                <span className="font-medium text-navy">{t}</span>
                <span className={cn("font-medium", done ? "text-navy" : "text-pink")}>{label(v)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-grey-100">
                <div className={cn("h-2 rounded-full transition-[width] duration-500", done ? "bg-navy" : "bg-pink")} style={{ width: `${v}%` }} />
              </div>
            </div>
          );
        })}
        <p className="m-0 mt-2 text-[12px] text-grey-500">Bar = how independently your VA handles it</p>
      </div>
    </div>
  );
}

/** Numbered index-style FAQ accordion. */
export function FaqIndex() {
  const [open, setOpen] = useState(0);
  return (
    <div className="border-t border-navy">
      {faq.map((q, i) => {
        const on = open === i;
        return (
          <div key={q.q} className="border-b border-grey-200">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`sop-faq-${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className="flex min-h-[64px] w-full cursor-pointer items-center gap-5 border-none bg-transparent p-0 text-left text-[17px] font-semibold tracking-[-0.01em] text-navy"
              >
                <span className="w-7 flex-none text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">{q.q}</span>
                <span className={cn("flex-none text-[20px] leading-none text-grey-400 transition-transform", on && "rotate-45")} aria-hidden="true">
                  +
                </span>
              </button>
            </h3>
            <div id={`sop-faq-${i}`} hidden={!on} className="pr-8 pb-6 pl-12 text-[16px] leading-[1.65] text-grey-700">
              {q.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
