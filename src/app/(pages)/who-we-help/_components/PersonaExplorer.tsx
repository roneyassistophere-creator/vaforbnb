"use client";

import { useEffect, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { anchors } from "@/config/navigation";
import { serviceByName } from "@/content/services";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";
import { Cross, Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { fitNotes, fitQuestions, hero, matchPersona, personas, type FitKey } from "../content";

const EMPTY_FIT: Record<FitKey, string> = { size: "", role: "", where: "" };

/** Hero (with "find your fit" quiz) and the persona selector, which share the selected persona. */
export function PersonaExplorer({ breadcrumbs }: { breadcrumbs: ReactNode }) {
  const [persona, setPersona] = useState(0);
  const [fit, setFit] = useState(EMPTY_FIT);

  // Deep links like /who-we-help#for-pm open the matching tab.
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(/^#for-(.+)$/);
      if (!m) return;
      const i = personas.findIndex((p) => p.id === m[1]);
      if (i >= 0) {
        setPersona(i);
        document.getElementById("personas")?.scrollIntoView();
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = (i: number) => {
    setPersona(i);
    document.getElementById("personas")?.scrollIntoView({ behavior: "smooth" });
  };

  const ready = Boolean(fit.size && fit.role && fit.where);
  const idx = ready ? matchPersona(fit) : 0;
  const p = personas[persona];

  return (
    <>
      {/* HERO + FIT FINDER */}
      <section className="pt-8 pb-20 md:pb-28">
        <div className="wrap">
          <div className="mb-12 md:mb-16">{breadcrumbs}</div>
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div>
              <p className="ui-eyebrow">Who we help</p>
              <h1 className="ui-h1 text-[clamp(38px,4.6vw,62px)]">
                {hero.titleStart} <span className="ui-accent">{hero.titleAccent}</span>
              </h1>
              <p className="ui-lead mt-7">{hero.lead}</p>
              <div className="mt-9 flex flex-wrap gap-2">
                {personas.map((x, i) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => go(i)}
                    className="min-h-[44px] cursor-pointer rounded-full bg-grey-50 px-4 text-[14px] font-semibold text-navy transition-colors hover:bg-grey-100"
                  >
                    {x.tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-grey-50 p-7 md:p-9">
              <div className="mb-6 flex items-center justify-between gap-3">
                <h2 className="m-0 text-[24px] font-bold tracking-[-0.03em] text-navy">Find your fit in 3 taps</h2>
                <button
                  type="button"
                  onClick={() => setFit(EMPTY_FIT)}
                  className="min-h-9 cursor-pointer rounded-full border-none bg-white px-4 text-[13px] font-semibold text-navy hover:bg-grey-100"
                >
                  Reset
                </button>
              </div>
              {fitQuestions.map((q) => (
                <fieldset key={q.key} className="m-0 mb-5 border-none p-0">
                  <legend className="m-0 mb-2.5 p-0 text-[14px] font-semibold text-grey-500">{q.q}</legend>
                  <div className="flex flex-wrap gap-2">
                    {q.opts.map(([v, t]) => {
                      const on = fit[q.key] === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setFit((f) => ({ ...f, [q.key]: v }))}
                          className={cn(
                            "min-h-[44px] cursor-pointer rounded-full px-4 text-[14px] font-semibold transition-colors",
                            on ? "bg-navy text-white" : "bg-white text-navy hover:bg-grey-100",
                          )}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              <div className={cn("mt-2 rounded-[20px] p-5", ready ? "bg-navy text-white" : "bg-white")} aria-live="polite">
                {ready ? (
                  <>
                    <p className="m-0 mb-1 text-[13px] font-semibold text-pink">You sound like</p>
                    <p className="m-0 mb-1.5 text-[24px] font-bold tracking-[-0.03em]">{personas[idx].tab}</p>
                    <p className="m-0 mb-4 text-[15px] leading-[1.55] text-grey-400">{fitNotes[idx]}</p>
                    <button type="button" onClick={() => go(idx)} className="ui-btn ui-btn-sm ui-btn-pink min-h-[44px]">
                      See how we help
                    </button>
                  </>
                ) : (
                  <p className="m-0 text-[15px] text-grey-500">Answer the questions above and we’ll point you to the right section.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PERSONA SELECTOR */}
      <section className="ui-section ui-grey scroll-mt-4" id="personas">
        <div className="wrap">
          <div className="mx-auto mb-12 max-w-[820px] text-center">
            <p className="ui-eyebrow">Which sounds like you?</p>
            <h2 className="ui-h2">
              Pick your <span className="ui-accent">situation</span>
            </h2>
          </div>
          <div role="tablist" aria-label="Host types" className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {personas.map((t, i) => {
              const on = persona === i;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={on}
                  aria-controls="persona-panel"
                  onClick={() => setPersona(i)}
                  className={cn(
                    "flex min-h-[136px] cursor-pointer flex-col items-start gap-2.5 rounded-[20px] px-5 py-5 text-left transition-colors",
                    on ? "bg-navy text-white" : "bg-white text-navy hover:shadow-[0_12px_30px_rgba(20,33,43,0.08)]",
                  )}
                >
                  <Icon name={t.icon} size={24} color={on ? "#F0595A" : "#14212B"} />
                  <span className="text-[15px] leading-[1.25] font-semibold">{t.tab}</span>
                  <span className={cn("text-[13px] leading-[1.4]", on ? "text-grey-400" : "text-grey-500")}>{t.sub}</span>
                </button>
              );
            })}
          </div>

          <div id="persona-panel" role="tabpanel" aria-labelledby={`tab-${p.id}`} className="overflow-hidden rounded-[28px] bg-white">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-8 md:p-12">
                <p className="m-0 mb-3 text-[14px] font-semibold text-grey-500">{p.tag}</p>
                <h3 className="m-0 mb-4 text-[30px] leading-[1.1] font-bold tracking-[-0.035em] text-navy md:text-[36px]">{p.h}</h3>
                <p className="m-0 mb-8 text-[17px] leading-[1.65] text-grey-500">{p.t}</p>
                <p className="m-0 mb-3 text-[14px] font-semibold text-navy">What usually gets in the way</p>
                <ul className="m-0 grid list-none gap-2.5 p-0">
                  {p.pains.map((x) => (
                    <li key={x} className="flex items-start gap-3 text-[15px] leading-normal text-grey-500">
                      <Cross className="mt-px" />
                      {x}
                    </li>
                  ))}
                </ul>
                {p.quote && (
                  <figure className="m-0 mt-8 rounded-[18px] bg-grey-50 p-5">
                    <blockquote className="m-0 mb-2 text-[16px] leading-[1.6] text-navy">“{p.quote}”</blockquote>
                    <figcaption className="text-[13px] font-semibold text-grey-500">{p.quoteBy}</figcaption>
                  </figure>
                )}
              </div>
              <div className="bg-grey-50 p-8 md:p-12">
                <p className="m-0 mb-5 text-[14px] font-semibold text-grey-500">What we take on for you</p>
                <ul className="m-0 mb-9 grid list-none gap-4 p-0">
                  {p.take.map((x) => (
                    <li key={x.h} className="flex items-start gap-3">
                      <Tick className="mt-0.5" />
                      <span>
                        <span className="block text-[16px] font-semibold text-navy">{x.h}</span>
                        <span className="block text-[14.5px] leading-normal text-grey-500">{x.t}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mb-9 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="m-0 mb-3 text-[14px] font-semibold text-navy">Services that fit</p>
                    <div className="flex flex-wrap gap-2">
                      {p.services.map((x) => (
                        <SmartLink
                          key={x}
                          href={anchors.service(serviceByName(x)?.id ?? "")}
                          className="rounded-full bg-navy px-3.5 py-2 text-[13px] font-semibold text-white no-underline hover:bg-black hover:text-white"
                        >
                          {x} ›
                        </SmartLink>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="m-0 mb-3 text-[14px] font-semibold text-navy">Free tools for you</p>
                    <div className="grid gap-2">
                      {p.tools.map((x) => (
                        <SmartLink key={x.label} href={x.href} className="ui-link text-[14px]">
                          {x.label}
                        </SmartLink>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 border-t border-grey-200 pt-7">
                  <SmartLink href={p.cta.includes("audit") ? brand.links.freeAudit : brand.links.bookCall} className="ui-btn ui-btn-primary">
                    {p.cta}
                  </SmartLink>
                  <span className="text-[14px] text-grey-500">
                    Usually starts with: <strong className="font-semibold text-navy">{p.pkg}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
