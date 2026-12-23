"use client";

import { useState } from "react";
import { workbookFile } from "@/lib/resources/docs/financeSheet";
import { cn } from "@/lib/cn";
import { useActiveSection } from "@/components/service/ServiceToc";
import { faq, reports, sheetGrids, toc, type SheetTab } from "../content";

const fileName = workbookFile;
const ids: string[] = toc.map(([id]) => id);

/** Sticky statement header: numbered "pages" with a double underline under the one you're reading. */
export function StatementBar() {
  const active = useActiveSection(ids);
  return (
    <div className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-b border-grey-200 bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-[60px] items-center gap-4">
        <span className="hidden flex-none text-[13px] leading-tight lg:block">
          <span className="block font-semibold text-navy">Monthly statement</span>
          <span className="block text-grey-500 tabular-nums">November 2026 · example</span>
        </span>
        <nav aria-label="On this page" className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none] lg:justify-center [&::-webkit-scrollbar]:hidden">
          {toc.map(([id, l], i) => {
            const on = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "relative flex h-[60px] flex-none items-center gap-1.5 px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors",
                  on ? "text-navy" : "text-grey-500 hover:text-navy",
                )}
              >
                <span className={cn("tabular-nums", on ? "text-pink" : "text-grey-400")}>{String(i + 1).padStart(2, "0")}</span>
                <span className={cn(!on && "sr-only")}>{l}</span>
                {on && <span className="absolute inset-x-2.5 bottom-3 h-[5px] border-y border-navy" aria-hidden="true" />}
              </a>
            );
          })}
        </nav>
        <a href="#download" className="ui-btn ui-btn-primary ui-btn-sm hidden min-h-[34px] flex-none px-4 text-[13px] sm:inline-flex">
          Free sheet
        </a>
      </div>
    </div>
  );
}

/** Spreadsheet window with clickable sheet tabs. */
export function SheetPreview() {
  const [tab, setTab] = useState<SheetTab>("report");
  const g = sheetGrids[tab];
  const cell = "overflow-hidden border-r border-b border-grey-200 px-2.5 py-2 text-[12px] text-ellipsis whitespace-nowrap";

  return (
    <div className="overflow-hidden rounded-[20px] bg-white text-navy shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-2 border-b border-grey-200 bg-grey-50 px-4 py-3">
        <span className="size-2.5 rounded-full bg-pink" />
        <span className="size-2.5 rounded-full bg-grey-300" />
        <span className="size-2.5 rounded-full bg-grey-300" />
        <span className="ml-2 truncate text-[12px] font-medium text-grey-500">{fileName}</span>
      </div>
      <div className="flex flex-wrap gap-0.5 border-b border-grey-200 px-2.5" role="tablist" aria-label="Sheet tabs">
        {(Object.keys(sheetGrids) as SheetTab[]).map((k) => {
          const on = tab === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(k)}
              className={cn(
                "min-h-10 cursor-pointer border-x-0 border-t-0 border-b-2 border-solid bg-transparent px-3.5 text-[13px] font-medium",
                on ? "border-pink text-navy" : "border-transparent text-grey-500",
              )}
            >
              {sheetGrids[k].label}
            </button>
          );
        })}
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[520px] tabular-nums" role="table" aria-label={`${g.label} example`}>
          <div className="grid bg-grey-50" style={{ gridTemplateColumns: g.cols }} role="row">
            {g.head.map((h) => (
              <span key={h} className={cn(cell, "font-semibold text-grey-500")} role="columnheader">
                {h}
              </span>
            ))}
          </div>
          {g.rows.map((r, i) => (
            <div key={i} className="grid bg-white" style={{ gridTemplateColumns: g.cols }} role="row">
              {r.c.map((c, j) => (
                <span key={j} className={cn(cell, r.bold ? "font-bold" : "font-medium", c.startsWith("(") && "text-pink")} role="cell">
                  {c || " "}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="m-0 px-4 py-3 text-[11px] text-grey-500">Example figures from the free sheet. Click the tabs.</p>
    </div>
  );
}

/** Property switcher for the sample monthly report, drawn as a statement. */
export function ReportSwitcher() {
  const [idx, setIdx] = useState(2);
  const r = reports[idx];
  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 className="ui-h2">
          November, <span className="ui-accent">at a glance</span>
        </h2>
        <div className="inline-flex flex-wrap gap-1 rounded-[22px] bg-grey-100 p-1 sm:rounded-full" role="group" aria-label="Choose property">
          {reports.map((x, i) => (
            <button
              key={x.t}
              type="button"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
              className={cn(
                "min-h-[40px] cursor-pointer rounded-full border-none px-4 text-[14px] font-medium transition-colors",
                idx === i ? "bg-navy text-white" : "bg-transparent text-grey-500 hover:text-navy",
              )}
            >
              {x.t}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 tabular-nums lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12" aria-live="polite">
        <div>
          {r.lines.map((l) => (
            <div key={l.k} className={cn("flex items-baseline gap-3 py-2.5 text-[15px]", l.total && "border-t border-navy pt-3 pb-4")}>
              <span className={cn(l.total ? "font-semibold text-navy" : "text-grey-700")}>{l.k}</span>
              {!l.total && <span className="mb-1 flex-1 border-b border-dotted border-grey-300" aria-hidden="true" />}
              {l.total && <span className="flex-1" />}
              <span className={cn("font-semibold", l.v.startsWith("(") ? "text-pink" : "text-navy")}>{l.v}</span>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-3 border-y-[3px] border-double border-navy py-4">
            <span className="text-[16px] font-semibold text-navy">Profit or loss</span>
            <span className={cn("text-[28px] font-bold tracking-[-0.03em]", r.neg ? "text-pink" : "text-navy")}>{r.pl}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 content-start gap-3">
          <div className={cn("col-span-2 rounded-[24px] p-6", r.neg ? "bg-[#FDECEC]" : "bg-navy text-white")}>
            <p className={cn("m-0 mb-2 text-[13px] font-medium", r.neg ? "text-pink" : "text-white/60")}>{r.neg ? "Loss this month" : "Profit this month"}</p>
            <p className={cn("m-0 text-[48px] leading-none font-bold tracking-[-0.045em]", r.neg ? "text-pink" : "text-white")}>{r.pl}</p>
            <p className={cn("m-0 mt-3 text-[14px] leading-[1.55]", r.neg ? "text-grey-700" : "text-white/75")}>{r.why}</p>
          </div>
          {r.kpis.map((k) => (
            <div key={k.k} className="rounded-[20px] bg-grey-50 p-5">
              <p className="m-0 mb-1.5 text-[12px] text-grey-500">{k.k}</p>
              <p className={cn("m-0 text-[24px] font-bold tracking-[-0.03em]", k.v.startsWith("(") ? "text-pink" : "text-navy")}>{k.v}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/** Break-even nights calculator. Runs in the browser; nothing is sent. */
export function BreakEven() {
  const [fixed, setFixed] = useState(900);
  const [net, setNet] = useState(110);
  const [varc, setVarc] = useState(25);
  const per = net - varc;
  const exact = per > 0 ? fixed / per : null;
  const nights = exact === null ? null : Math.ceil(exact);
  const num = (v: string) => {
    const n = parseFloat(v);
    return Number.isNaN(n) ? 0 : n;
  };
  const fields = [
    { label: "Fixed costs per month (£)", value: fixed, set: setFixed },
    { label: "Average net income per night (£)", value: net, set: setNet },
    { label: "Variable costs per night (£)", hint: "cleaning, laundry, consumables", value: varc, set: setVarc },
  ];

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
      <form aria-label="Break-even calculator" className="grid gap-4 rounded-[24px] bg-grey-50 p-6 md:p-7" onSubmit={(e) => e.preventDefault()}>
        {fields.map((f) => (
          <label key={f.label} className="grid gap-1.5 text-[14px] font-medium text-navy">
            <span>
              {f.label} {f.hint && <span className="text-[13px] font-normal text-grey-500">{f.hint}</span>}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={f.value}
              onChange={(e) => f.set(num(e.target.value))}
              className="field rounded-[12px] border-none bg-white text-[16px] font-semibold tabular-nums"
            />
          </label>
        ))}
      </form>
      <div className="flex flex-col justify-between gap-6 rounded-[24px] bg-navy p-7 text-white" aria-live="polite">
        <div>
          <p className="m-0 mb-3 text-[13px] font-medium text-white/60">You break even at</p>
          <p className="m-0 flex items-baseline gap-3">
            <span className="text-[80px] leading-none font-bold tracking-[-0.05em] tabular-nums">{nights ?? "—"}</span>
            <span className="text-[16px] text-white/75">{nights === null ? "" : "nights a month"}</span>
          </p>
          {nights === null && <p className="m-0 mt-2 text-[15px] text-white/75">Net income per night must be higher than variable costs per night.</p>}
        </div>
        {nights !== null && (
          <div className="grid grid-cols-[repeat(31,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} className={cn("h-5 rounded-[3px]", i < Math.min(nights, 31) ? "bg-white/25" : "bg-pink")} />
            ))}
          </div>
        )}
        <p className="m-0 text-[13px] text-white/55 tabular-nums">
          £{fixed} ÷ (£{net} − £{varc}) = {exact === null ? "no break-even" : exact.toFixed(1)}
          {nights !== null && nights < 31 && <span className="ml-2 text-[#F8A3A4]">· pink nights are profit</span>}
        </p>
      </div>
    </div>
  );
}

/** Question list on the left, answer panel on the right. */
export function FaqMasterDetail() {
  const [q, setQ] = useState(0);
  const a = faq[q];
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="border-t border-navy" role="tablist" aria-label="Questions">
        {faq.map((x, i) => (
          <button
            key={x.q}
            type="button"
            role="tab"
            id={`fq-${i}`}
            aria-selected={q === i}
            aria-controls="fq-panel"
            onClick={() => setQ(i)}
            className={cn(
              "flex min-h-[56px] w-full cursor-pointer items-center gap-4 border-x-0 border-t-0 border-b border-solid border-grey-200 bg-transparent py-3 text-left text-[15px] font-medium transition-colors",
              q === i ? "text-navy" : "text-grey-500 hover:text-navy",
            )}
          >
            <span className={cn("w-6 flex-none text-[13px] tabular-nums", q === i ? "text-pink" : "text-grey-400")}>{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1">{x.q}</span>
            <span aria-hidden="true" className={cn("transition-transform", q === i ? "translate-x-0 text-pink" : "-translate-x-1 text-grey-300")}>
              →
            </span>
          </button>
        ))}
      </div>
      <div id="fq-panel" role="tabpanel" aria-labelledby={`fq-${q}`} className="min-h-[260px] rounded-[28px] bg-grey-50 p-7 md:p-10 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)]">
        <p className="m-0 mb-3 text-[13px] font-medium text-pink">Answer</p>
        <h3 className="m-0 mb-4 text-[24px] leading-[1.3] font-semibold tracking-[-0.025em] text-navy">{a.q}</h3>
        <p className="m-0 text-[16px] leading-[1.75] text-grey-700">{a.a}</p>
      </div>
    </div>
  );
}
