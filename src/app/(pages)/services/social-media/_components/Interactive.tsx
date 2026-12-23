"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { audiences, faq, fit, funnel, pillarColours, pillarKeys, pillars, platforms, postRules, weeks } from "../content";

/* "The feed": social-native pieces (phone, post tiles, chips) in the brand palette. */

function Chip({ on, onClick, children, role, dark }: { on: boolean; onClick: () => void; children: ReactNode; role?: string; dark?: boolean }) {
  return (
    <button
      type="button"
      role={role}
      aria-pressed={role ? undefined : on}
      aria-selected={role === "tab" ? on : undefined}
      onClick={onClick}
      className={cn(
        "min-h-10 cursor-pointer rounded-full px-[18px] text-[14px] font-medium tracking-[-0.01em] transition-colors",
        dark ? (on ? "bg-white text-navy" : "bg-white/10 text-white hover:bg-white/20") : on ? "bg-navy text-white" : "bg-grey-100 text-navy hover:bg-grey-200",
      )}
    >
      {children}
    </button>
  );
}

/** Phone frame used in the hero and the funnel. */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("box-border w-[272px] flex-none rounded-[48px] bg-navy p-[10px] shadow-[0_40px_80px_-20px_rgba(20,33,43,0.35)] md:w-[300px]", className)}>
      <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[39px] bg-white">
        <span className="absolute top-2.5 left-1/2 z-10 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-navy" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

/** "Is social media right for you?" picker. */
export function FitPicker() {
  const [idx, setIdx] = useState(1);
  const r = fit[idx];
  return (
    <>
      <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
        {fit.map((f, i) => {
          const on = idx === i;
          return (
            <button
              key={f.k}
              type="button"
              aria-pressed={on}
              onClick={() => setIdx(i)}
              className={cn(
                "flex min-h-[168px] cursor-pointer flex-col justify-between gap-6 rounded-[28px] p-7 text-left transition-colors",
                on ? "bg-navy text-white" : "bg-grey-50 text-navy hover:bg-grey-100",
              )}
            >
              <span className={cn("flex items-center gap-2 text-[14px] font-medium", on ? "text-grey-400" : "text-grey-500")}>
                <span className={cn("size-2 rounded-full", on ? "bg-pink" : "bg-grey-300")} aria-hidden="true" />
                {f.k}
              </span>
              <span className="text-[22px] leading-[1.2] font-semibold tracking-[-0.025em]">{f.t}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-start gap-5 rounded-[28px] bg-white px-7 py-6 ring-1 ring-grey-200" aria-live="polite">
        <span className="flex-none rounded-full px-3.5 py-1.5 text-[13px] font-semibold" style={{ background: r.vb, color: r.vf }}>
          {r.v}
        </span>
        <p className="m-0 min-w-[240px] flex-1 text-[17px] leading-[1.6] text-grey-700">{r.x}</p>
      </div>
    </>
  );
}

/** Follower → booking funnel with a phone preview. */
export function Funnel({ heading }: { heading: ReactNode }) {
  const [step, setStep] = useState(0);
  const st = funnel[step];
  return (
    <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-16">
      <div>
        {heading}
        <div className="mt-10 grid gap-1" role="tablist" aria-label="Steps">
          {funnel.map((x, i) => {
            const on = step === i;
            return (
              <button
                key={x.t}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setStep(i)}
                className={cn("flex min-h-[64px] cursor-pointer items-center gap-4 rounded-[20px] px-5 text-left transition-colors", on ? "bg-grey-50" : "bg-transparent hover:bg-grey-50/60")}
              >
                <span
                  className={cn("flex size-9 flex-none items-center justify-center rounded-full text-[14px] font-semibold transition-colors", on ? "bg-pink text-navy" : "bg-grey-100 text-grey-500")}
                >
                  {i + 1}
                </span>
                <span>
                  <strong className={cn("block text-[16px] font-semibold tracking-[-0.01em]", on ? "text-navy" : "text-grey-700")}>{x.t}</strong>
                  <span className="block text-[14px] text-grey-500">{x.d}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex justify-center" aria-live="polite">
        <Phone>
          <div className="flex h-full flex-col" style={{ background: st.bg }}>
            <div className="flex items-center gap-2.5 border-b border-grey-100 bg-white px-[18px] pt-11 pb-3.5">
              <div className="size-8 rounded-full bg-pink" />
              <strong className="text-[14px] font-semibold text-navy">{st.app}</strong>
            </div>
            <div className="flex flex-1 flex-col gap-2.5 p-[18px]">
              {st.items.map((it) => (
                <div
                  key={it.t}
                  className="box-border max-w-[85%] rounded-[20px] px-4 py-3.5 text-[14px] leading-[1.45]"
                  style={{
                    alignSelf: it.al ?? "stretch",
                    background: it.bg,
                    color: it.fg,
                    minHeight: it.h ?? 0,
                    fontWeight: it.w >= 700 ? 600 : it.w >= 600 ? 500 : 400,
                  }}
                >
                  {it.t}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-grey-100 bg-white px-[18px] py-3.5 text-[12px] font-semibold text-navy">
              <span className="size-1.5 rounded-full bg-pink" aria-hidden="true" />
              {st.foot}
            </div>
          </div>
        </Phone>
      </div>
    </div>
  );
}

/** Five content pillars with example posts. */
export function Pillars() {
  const [idx, setIdx] = useState(0);
  return (
    <>
      <div className="mt-10 mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Pillars">
        {pillars.map((p, i) => (
          <Chip key={p.t} role="tab" on={idx === i} onClick={() => setIdx(i)}>
            {p.t}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-live="polite">
        {pillars[idx].posts.map((p) => (
          <div key={p.h}>
            <div className="box-border flex aspect-square items-end rounded-[28px] p-7" style={{ background: p.c }}>
              <span className="text-[26px] leading-[1.12] font-semibold tracking-[-0.03em]" style={{ color: p.f }}>
                {p.h}
              </span>
            </div>
            <div className="px-1 pt-4">
              <p className="m-0 mb-1 text-[13px] font-semibold text-navy">{p.fmt}</p>
              <p className="m-0 text-[15px] leading-normal text-grey-500">{p.cap}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/** Sample month, filterable by pillar. */
export function SampleMonth() {
  const [filter, setFilter] = useState<number | "all">("all");
  return (
    <>
      <div className="mt-10 mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by pillar">
        <Chip on={filter === "all"} onClick={() => setFilter("all")}>
          All
        </Chip>
        {pillarKeys.map((k, i) => (
          <Chip key={k} on={filter === i} onClick={() => setFilter(i)}>
            <span className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full ring-1 ring-grey-300" style={{ background: pillarColours[i][0] }} aria-hidden="true" />
              {k}
            </span>
          </Chip>
        ))}
      </div>
      <div className="grid gap-3">
        {weeks.map((w, wi) => (
          <div key={wi} className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[120px_repeat(3,minmax(0,1fr))]">
            <div className="flex items-center text-[15px] font-semibold text-grey-500">Week {wi + 1}</div>
            {w.map(([p, t]) => (
              <div
                key={t}
                className="flex min-h-[88px] flex-col justify-between gap-3 rounded-[22px] md:min-h-[112px] px-5 py-4 ring-1 ring-grey-200 transition-opacity duration-300"
                style={{ background: pillarColours[p][0], color: pillarColours[p][1], opacity: filter === "all" || filter === p ? 1 : 0.18 }}
              >
                <p className="m-0 text-[12px] font-medium opacity-70">{pillarKeys[p]}</p>
                <p className="m-0 text-[16px] leading-[1.3] font-semibold tracking-[-0.015em]">{t}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

/** Pick an audience; platforms are ranked to match. */
export function PlatformPicker() {
  const [aud, setAud] = useState(0);
  const rec = audiences[aud].rec;
  return (
    <>
      <div className="mt-10 mb-8 flex flex-wrap gap-2" role="group" aria-label="Audience">
        {audiences.map((a, i) => (
          <Chip key={a.t} on={aud === i} onClick={() => setAud(i)}>
            {a.t}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-live="polite">
        {platforms.map((p, i) => {
          const r = rec.indexOf(i);
          const on = r !== -1;
          const first = r === 0;
          return (
            <div
              key={p.n}
              className={cn("flex flex-col rounded-[26px] p-6 transition-all duration-300", first ? "bg-navy text-white" : on ? "bg-white text-navy" : "bg-white/60 text-navy opacity-50")}
            >
              <p className={cn("m-0 mb-8 inline-flex items-center gap-2 text-[13px] font-medium", first ? "text-grey-400" : "text-grey-500")}>
                <span className={cn("size-2 rounded-full", first ? "bg-pink" : on ? "bg-navy" : "bg-grey-300")} aria-hidden="true" />
                {on ? (first ? "Start here" : "Recommended") : "Later, maybe"}
              </p>
              <p className="m-0 mb-4 text-[24px] font-semibold tracking-[-0.03em]">{p.n}</p>
              <p className={cn("m-0 mb-3 text-[14px] leading-normal", first ? "text-grey-300" : "text-grey-500")}>
                <strong className={first ? "font-semibold text-white" : "font-semibold text-navy"}>Best for:</strong> {p.b}
              </p>
              <p className={cn("m-0 text-[14px] leading-normal", first ? "text-grey-300" : "text-grey-500")}>
                <strong className={first ? "font-semibold text-white" : "font-semibold text-navy"}>What works:</strong> {p.w}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}

const verdict = (ok: boolean | null) => (ok === true ? "Post it" : ok === null ? "Only with consent" : "Don’t post");

/** "Post it, or don't?" tap-to-reveal cards. */
export function RulesQuiz() {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {postRules.map((r, i) => {
        const on = !!open[i];
        return (
          <button
            key={r.t}
            type="button"
            aria-pressed={on}
            onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
            className={cn(
              "flex min-h-[210px] cursor-pointer flex-col justify-between gap-4 rounded-[28px] p-6 text-left transition-colors duration-300",
              !on && "bg-white text-navy ring-1 ring-grey-200 hover:ring-grey-300",
              on && r.ok === false && "bg-navy text-white",
              on && r.ok === true && "bg-white text-navy ring-2 ring-navy",
              on && r.ok === null && "bg-grey-100 text-navy",
            )}
          >
            <span className="flex items-center justify-between gap-3">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-[12px] font-semibold",
                  !on && "bg-grey-100 text-grey-700",
                  on && r.ok === false && "bg-pink text-navy",
                  on && r.ok === true && "bg-navy text-white",
                  on && r.ok === null && "bg-white text-navy",
                )}
              >
                {on ? verdict(r.ok) : "Post it?"}
              </span>
              <span className={cn("text-[20px] leading-none transition-transform", on && "rotate-45", on && r.ok === false ? "text-pink" : "text-grey-400")} aria-hidden="true">
                +
              </span>
            </span>
            <span className={cn("text-[17px] leading-[1.4] tracking-[-0.01em]", on ? "font-normal" : "font-semibold")}>{on ? r.x : r.t}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Accordion FAQ. */
export function FaqBoxes() {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-grey-200 border-y border-grey-200">
      {faq.map((q, i) => {
        const on = open === i;
        return (
          <div key={q.q}>
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`sfaq-${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className="flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-6 border-none bg-transparent py-5 text-left text-[18px] font-semibold tracking-[-0.015em] text-navy"
              >
                {q.q}
                <span
                  className={cn("flex size-8 flex-none items-center justify-center rounded-full text-[18px] transition-all", on ? "rotate-45 bg-pink text-navy" : "bg-grey-100 text-navy")}
                  aria-hidden="true"
                >
                  +
                </span>
              </button>
            </h3>
            <div id={`sfaq-${i}`} hidden={!on} className="max-w-[720px] pb-7 text-[16px] leading-[1.65] text-grey-500">
              {q.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
