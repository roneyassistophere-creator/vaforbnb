import type { ReactNode } from "react";
import Link from "next/link";
import { brand } from "@/config/brand";
import { isToolLive, toolBySlug } from "@/content/tools/catalog";
import { toolPath as cleaningToolPath, toolSlug as cleaningToolSlug } from "@/content/tools/cleaningFeeId";
import { toolSlug as certSlug } from "@/content/tools/certificateRemindersId";
import { toolPath as linenToolPath, toolSlug as linenToolSlug } from "@/content/tools/linenSuppliesId";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { CompanyDirectory, FaqFilter, LinenOptions, OrderNav, QuoteChooser, TagCard } from "./_components/Interactive";
import { checklistHref, gantt, glance, honest, hours, jobs, lanes, laundrySteps, legend, packageCta, proof, sources, steps, tradeChecks, tradeSteps, triage, year } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The work order". Two parts, laundry then maintenance, like a job sheet: tag cards with
 * a punched hole, tickets with status pills, dashed perforations and a two-part sticky switch.
 * Brand palette only.
 */

const sec = "py-20 md:py-[120px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H3({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("m-0 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-navy md:text-[34px]", className)}>{children}</h3>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

function Pill({ children, tone = "grey" }: { children: ReactNode; tone?: "grey" | "pink" | "navy" | "light" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap",
        tone === "grey" && "bg-grey-100 text-grey-700",
        tone === "pink" && "bg-[#FDECEC] text-pink",
        tone === "navy" && "bg-navy text-white",
        tone === "light" && "bg-white/10 text-white",
      )}
    >
      <span className={cn("size-1.5 rounded-full", tone === "pink" ? "bg-pink" : tone === "grey" ? "bg-grey-400" : "bg-pink")} aria-hidden="true" />
      {children}
    </span>
  );
}

/** Part header: a perforated rule with the part number. */
function Part({ n, part, title, dark }: { n: string; part: string; title: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-16 md:mb-20">
      <div className={cn("mb-10 flex items-center gap-4 text-[13px] font-semibold", dark ? "text-white/60" : "text-grey-500")}>
        <span className="text-pink tabular-nums">Part {n}</span>
        <span className={cn("h-px flex-1 border-t border-dashed", dark ? "border-white/25" : "border-grey-300")} aria-hidden="true" />
        <span>{part}</span>
      </div>
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10">
        <span className="text-[96px] leading-[0.8] font-bold tracking-[-0.06em] text-pink tabular-nums md:text-[160px]" aria-hidden="true">
          {n}
        </span>
        <h2 className="ui-h2 max-w-[760px]">{title}</h2>
      </div>
    </div>
  );
}

export default function LaundryMaintenancePage() {
  return (
    <>
      <OrderNav />

      {/* HERO */}
      <section className="bg-white">
        <div className="wrap pt-14 pb-20 md:pt-20 md:pb-28">
          <div className="mx-auto max-w-[940px] text-center">
            <div className="mb-8 flex justify-center">
              <Breadcrumbs seo={seo} />
            </div>
            <h1 className="ui-h1">
              Fresh linen on time. Repairs sorted. <A>You just pay the invoice.</A>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[700px]">
              We place your linen orders and time every delivery with your cleaner. We work with your handyman, or find local trades, collect quotes and let you choose. Then we book the job around
              your guests and check it’s done. <strong className="text-navy">You pay the tradesperson directly; we do the rest.</strong>
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
                Book a 20-minute call
              </SmartLink>
              {isToolLive(linenToolSlug) && (
                <Link href={linenToolPath} className="ui-btn ui-btn-secondary" data-linen-link>
                  Work out your linen and stock
                </Link>
              )}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
              <SmartLink href={checklistHref} className="ui-link">
                Free maintenance checklist
              </SmartLink>
              {isToolLive(cleaningToolSlug) && (
                <Link href={cleaningToolPath} className="ui-link" data-cleaning-tool-link>
                  What should your cleaning fee be?
                </Link>
              )}
            </div>
          </div>

          {/* Two tickets: one per part */}
          <div className="mx-auto mt-16 grid max-w-[1000px] grid-cols-1 gap-4 md:mt-20 md:grid-cols-2">
            <a href="#laundry" className="group block rotate-0 no-underline transition-transform md:-rotate-1 md:hover:rotate-0">
              <TagCard hole="bg-white" className="bg-grey-50 shadow-[0_30px_60px_-40px_rgba(20,33,43,0.4)]">
                <div className="mb-5 flex items-center justify-between gap-3 pr-8">
                  <span className="text-[13px] font-semibold text-pink">01 · Laundry</span>
                  <span className="text-[12px] text-grey-500 tabular-nums">Order #2041 · Flat 2</span>
                </div>
                <p className="m-0 mb-5 text-[22px] leading-[1.3] font-semibold tracking-[-0.02em]">3 bed sets · 6 towels · 2 bath mats</p>
                <div className="grid grid-cols-2 gap-2 border-t border-dashed border-grey-300 pt-4 text-[14px]">
                  <span>
                    <span className="block text-[12px] text-grey-500">Delivery</span>
                    <span className="font-semibold tabular-nums">09:30–11:00</span>
                  </span>
                  <span>
                    <span className="block text-[12px] text-grey-500">Cleaner</span>
                    <span className="font-semibold tabular-nums">arrives 11:00</span>
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <Pill tone="pink">Delivered 10:12</Pill>
                  <span className="text-[13px] font-medium text-navy group-hover:text-pink">Part one ↓</span>
                </div>
              </TagCard>
            </a>
            <a href="#maintenance" className="group block no-underline transition-transform md:rotate-1 md:hover:rotate-0">
              <TagCard dark hole="bg-white" className="shadow-[0_30px_60px_-30px_rgba(20,33,43,0.6)]">
                <div className="mb-5 flex items-center justify-between gap-3 pr-8">
                  <span className="text-[13px] font-semibold text-[#F8A3A4]">02 · Maintenance</span>
                  <span className="text-[12px] text-white/50 tabular-nums">Job #318 · Garden tidy</span>
                </div>
                <p className="m-0 mb-5 text-[22px] leading-[1.3] font-semibold tracking-[-0.02em]">3 quotes in · you chose Quote B</p>
                <div className="grid grid-cols-2 gap-2 border-t border-dashed border-white/20 pt-4 text-[14px]">
                  <span>
                    <span className="block text-[12px] text-white/50">Booked</span>
                    <span className="font-semibold">Tue, no guests in</span>
                  </span>
                  <span>
                    <span className="block text-[12px] text-white/50">You pay</span>
                    <span className="font-semibold">the gardener direct</span>
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <Pill tone="light">Completion photos 15:40</Pill>
                  <span className="text-[13px] font-medium text-white group-hover:text-[#F8A3A4]">Part two ↓</span>
                </div>
              </TagCard>
            </a>
          </div>
          <p className="m-0 mt-5 text-center text-[12px] text-grey-500">Illustrations with example details.</p>
        </div>
      </section>

      {/* AT A GLANCE */}
      <section id="glance" className="pb-20 md:pb-28">
        <div className="wrap">
          <div className="overflow-x-auto rounded-[28px] bg-grey-50 p-6 md:p-10">
            <table className="w-full min-w-[680px] border-collapse text-[15px] leading-[1.55]">
              <thead>
                <tr className="border-b border-navy text-left">
                  <th className="w-[200px] pb-4 text-[13px] font-medium text-grey-500">At a glance</th>
                  <th className="pb-4 text-[15px] font-semibold text-navy">
                    <span className="mr-2 text-pink tabular-nums">01</span>Laundry coordination
                  </th>
                  <th className="pb-4 text-[15px] font-semibold text-navy">
                    <span className="mr-2 text-pink tabular-nums">02</span>Maintenance coordination
                  </th>
                </tr>
              </thead>
              <tbody>
                {glance.map((g) => (
                  <tr key={g.k} className="border-b border-grey-200 last:border-b-0">
                    <th scope="row" className="py-4 pr-4 text-left align-top text-[14px] font-medium text-grey-500">
                      {g.k}
                    </th>
                    <td className="py-4 pr-6 align-top text-navy">{g.a}</td>
                    <td className="py-4 align-top text-navy">{g.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PART 1: LAUNDRY */}
      <section id="laundry" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Part
            n="01"
            part="Laundry and linen"
            title={
              <>
                Laundry and linen, <A>timed to your turnovers</A>
              </>
            }
          />
          <LinenOptions
            intro={
              <p className="ui-lead mt-0 mb-10 max-w-[560px]">
                Not every host uses a laundry service. If you do, the hard part isn’t the washing; it’s the timing. Fresh linen arriving at 2pm for an 11am clean means a late check-in. That’s what we
                manage.
              </p>
            }
          />

          <div className="mt-24 rounded-[32px] bg-white p-6 md:p-10">
            <CompanyDirectory />
            <p className="m-0 mt-6 text-[12px] leading-[1.6] text-grey-500">
              Details from each company’s website or partner pages, checked November 2026. Prices and coverage change; check directly. {brand.name} is not affiliated with these companies, and works
              with whichever you choose.
            </p>
          </div>

          <div className="mt-24 grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.6fr)] lg:gap-14">
            <div>
              <Label>How we coordinate laundry</Label>
              <H3>
                One turnover day, <A>timed to the minute</A>
              </H3>
              <ol className="m-0 mt-8 list-none border-t border-navy p-0">
                {laundrySteps.map((s, i) => (
                  <li key={s.h} className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-grey-200 py-3.5 text-[15px] leading-[1.55] text-grey-700">
                    <span className="text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <strong className="font-semibold text-navy">{s.h}</strong> {s.t}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="overflow-x-auto rounded-[28px] bg-white p-6 md:p-8">
              <div className="min-w-[640px]">
                <div className="mb-3 grid grid-cols-[110px_minmax(0,1fr)]">
                  <span />
                  <div className="flex justify-between">
                    {hours.map((h) => (
                      <span key={h} className="text-[11px] text-grey-400 tabular-nums">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
                {gantt.map((r) => (
                  <div key={r.who} className="grid grid-cols-[110px_minmax(0,1fr)] items-center border-t border-grey-100 py-3">
                    <span className="text-[14px] font-semibold text-navy">{r.who}</span>
                    <div
                      className="relative h-[34px]"
                      style={{ background: "repeating-linear-gradient(90deg, transparent, transparent calc(11.11% - 1px), #ECECEF calc(11.11% - 1px), #ECECEF 11.11%)" }}
                    >
                      {r.bars.map((b) => (
                        <span
                          key={b.t}
                          className="absolute top-[3px] flex h-7 items-center justify-center overflow-hidden rounded-[8px] px-1.5 text-[11px] font-semibold whitespace-nowrap"
                          style={{ left: b.l, width: b.w, background: b.c, color: b.fg }}
                        >
                          {b.t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                <p className="m-0 mt-4 text-[12px] leading-[1.6] text-grey-500">
                  Example day: check-out 11:00, check-in 15:00. Timing tip: on back-to-backs, book the earliest delivery slot and keep one spare set on site.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PART 2: MAINTENANCE */}
      <section id="maintenance" className={sec}>
        <div className="wrap">
          <Part
            n="02"
            part="Maintenance"
            title={
              <>
                Maintenance, <A>around your guests</A>
              </>
            }
          />

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="ui-lead mt-0 max-w-[560px]">
                Things break, and guests notice. Our job is to get the right person there quickly, at a time that suits your guests, and make sure it’s fixed.
              </p>
              <TagCard hole="bg-white" className="mt-10 bg-grey-50">
                <p className="m-0 mb-3 text-[15px] font-semibold">Already have a handyman?</p>
                <p className="m-0 pr-4 text-[15px] leading-[1.65] text-grey-700">
                  We work with them: clear job details with photos, a time agreed around your bookings, access arranged, follow-up, and photos of the finished work. One organised point of contact
                  instead of scattered messages.
                </p>
              </TagCard>
            </div>
            <div>
              <p className="m-0 mb-6 text-[15px] font-semibold text-navy">Need someone new? Example: an overgrown garden</p>
              <ol className="relative m-0 list-none p-0">
                <span className="absolute top-2 bottom-2 left-[7px] w-px border-l border-dashed border-grey-300" aria-hidden="true" />
                {tradeSteps.map((s) => (
                  <li key={s.h} className="relative grid grid-cols-[16px_minmax(0,1fr)] gap-5 pb-6 last:pb-0">
                    <span className="relative mt-1 size-4 rounded-full border-2 border-navy" style={{ background: s.c }} aria-hidden="true" />
                    <span>
                      <span className="mb-1 block text-[16px] font-semibold text-navy">{s.h}</span>
                      <span className="text-[14px] leading-[1.55] text-grey-500">{s.t}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <H3>
                You compare. You choose. <A>We book.</A>
              </H3>
              <span className="text-[13px] font-medium text-grey-500">Try it: pick a quote</span>
            </div>
            <QuoteChooser />
            <p className="m-0 mt-1 text-[12px] text-grey-500">Illustrative layout with placeholder values.</p>
          </div>

          <div className="mt-20">
            <p className="m-0 mb-5 text-[15px] font-semibold text-navy">Checked before anyone’s booked</p>
            <div className="grid grid-cols-1 border-t border-l border-grey-200 sm:grid-cols-2 lg:grid-cols-5">
              {tradeChecks.map((c) => (
                <div key={c.h} className="border-r border-b border-grey-200 p-6">
                  <p className="m-0 mb-2 flex items-center gap-2 text-[16px] font-semibold text-navy">
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#F0595A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {c.h}
                  </p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{c.t}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Triage tickets */}
          <div className="mt-24 grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.5fr)] lg:gap-16">
            <div>
              <Label>How we prioritise</Label>
              <H3>
                Four levels, one rule: <A>the guest comes first</A>
              </H3>
              <div className="mt-8 rounded-[24px] bg-navy p-6 text-[14px] leading-[1.6] text-white/80">
                <p className="m-0 mb-2 text-[13px] font-semibold text-[#F8A3A4]">Outside our hours</p>
                Your guidebook gives guests 999, the gas emergency line (0800 111 999) and your emergency contact. Overnight reports are picked up first thing the next working morning.
              </div>
            </div>
            <div className="grid gap-3">
              {triage.map((t, i) => (
                <div key={t.lvl} className="relative grid grid-cols-1 gap-x-8 gap-y-3 overflow-hidden rounded-[24px] border border-grey-200 bg-white p-6 pl-8 md:grid-cols-2">
                  <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: t.c }} aria-hidden="true" />
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-[12px] text-grey-400 tabular-nums">P{i + 1}</span>
                      <span className="text-[15px] font-semibold" style={{ color: t.tc }}>
                        {t.lvl}
                      </span>
                    </div>
                    <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{t.ex}</p>
                  </div>
                  <p className="m-0 text-[15px] leading-[1.55] font-medium text-navy">{t.aim}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Job log + year */}
          <div className="mt-24 grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Every job logged</Label>
              <H3>
                A full history <A>of your property</A>
              </H3>
              <div className="mt-8 grid gap-2">
                {jobs.map((j, i) => (
                  <div key={j.d + j.i} className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-4 rounded-[18px] border border-grey-200 px-5 py-4">
                    <span className="text-[13px] font-medium text-grey-500 tabular-nums">{j.d}</span>
                    <span>
                      <span className="block text-[15px] font-semibold text-navy">{j.i}</span>
                      <span className="block text-[13px] text-grey-500">
                        {j.f} · {j.p}
                      </span>
                    </span>
                    <Pill tone={i === 0 ? "pink" : "grey"}>Done</Pill>
                  </div>
                ))}
              </div>
              <p className="m-0 mt-4 text-[12px] leading-[1.6] text-grey-500">Example entries. Each job keeps the date, problem, who fixed it, before and after photos, and the invoice.</p>
            </div>
            <div>
              <Label>Safety and compliance reminders</Label>
              <H3>
                Your property’s year, <A>on one calendar</A>
              </H3>
              <div className="mt-8 rounded-[24px] border border-grey-200 p-6">
                <div className="mb-5 grid grid-cols-12 gap-1" aria-hidden="true">
                  {year.map((m) => (
                    <div key={m.m} className="text-center">
                      <span className="text-[10px] text-grey-400">{m.m.slice(0, 1)}</span>
                      <div className="mt-1.5 flex h-20 flex-col justify-end gap-[3px] rounded-[6px] bg-grey-50 px-[3px] py-1">
                        {m.marks.map((k, i) => (
                          <span key={i} className="h-2 rounded-full" style={{ background: k }} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <ul className="m-0 grid list-none gap-2 border-t border-grey-200 p-0 pt-5 text-[13px] sm:grid-cols-2">
                  {legend.map((l) => (
                    <li key={l.h} className="flex items-start gap-2.5">
                      <span className="mt-1 h-2 w-3.5 flex-none rounded-full" style={{ background: l.c }} />
                      <span className="text-grey-500">
                        <strong className="font-semibold text-navy">{l.h}</strong> {l.t}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="m-0 mt-4 text-[12px] leading-[1.6] text-grey-500">
                Example calendar. HSE guidance for holiday accommodation: display the gas safety record for stays under 28 days. A reminder service, not legal advice.
              </p>
              {isToolLive(certSlug) && (
                <Link href={toolBySlug(certSlug)!.href!} className="ui-link mt-5 inline-flex">
                  Build your own certificate reminders, free
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* WHO DOES WHAT */}
      <section id="who-does-what" className={cn(sec, "ui-dark")}>
        <div className="wrap">
          <Label>Who does what</Label>
          <h2 className="ui-h2">
            Clear lanes, <A>no surprises</A>
          </h2>
          <div className="mt-14 grid grid-cols-1 gap-3 md:grid-cols-3">
            {lanes.map((l) => (
              <div
                key={l.h}
                className={cn(
                  "rounded-[28px] p-7",
                  l.tone === "coral" && "bg-pink text-white",
                  l.tone === "white" && "bg-white text-navy",
                  l.tone === "outline" && "border border-white/15 text-white",
                )}
              >
                <p className="m-0 mb-5 text-[20px] font-semibold tracking-[-0.02em]">{l.h}</p>
                {l.items.map((i) => (
                  <p
                    key={i}
                    className={cn(
                      "m-0 border-t border-dashed py-3 text-[15px] leading-[1.5]",
                      l.tone === "coral" ? "border-white/35" : l.tone === "white" ? "border-grey-300 text-grey-700" : "border-white/20 text-white/75",
                    )}
                  >
                    {i}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-6 rounded-[28px] border border-pink/50 p-7">
            <span className="text-[52px] leading-none font-bold tracking-[-0.045em] text-pink tabular-nums">£[X]</span>
            <p className="m-0 flex-[1_1_420px] text-[16px] leading-[1.6] text-white/75">
              <strong className="text-white">Your spending limit.</strong> Urgent repairs under it can go ahead without waiting for your reply. Anything above it always comes to you first.
            </p>
          </div>
        </div>
      </section>

      {/* PROCESS + HONEST + PROOF */}
      <section id="process" className={sec}>
        <div className="wrap grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>How it works</Label>
            <h2 className="ui-h2">
              Five steps <A>to hand it over</A>
            </h2>
            <ol className="m-0 mt-10 list-none border-t border-navy p-0">
              {steps.map((s) => (
                <li key={s.n} className="grid grid-cols-[52px_minmax(0,1fr)] gap-4 border-b border-grey-200 py-5">
                  <span className="text-[15px] font-semibold text-pink tabular-nums">{s.n}</span>
                  <span>
                    <strong className="mb-1 block text-[17px] font-semibold text-navy">{s.h}</strong>
                    <span className="text-[15px] leading-[1.55] text-grey-500">{s.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid content-start gap-4">
            <TagCard hole="bg-white" className="bg-grey-50">
              <p className="m-0 mb-4 text-[15px] font-semibold">What to expect, honestly</p>
              {honest.map((h) => (
                <p key={h.b} className="m-0 border-t border-dashed border-grey-300 py-3 text-[15px] leading-[1.55] text-grey-700">
                  <strong className="text-navy">{h.b}</strong> {h.t}
                </p>
              ))}
            </TagCard>
            <TagCard hole="bg-white">
              <p className="m-0 mb-4 text-[15px] font-semibold">Proof</p>
              {proof.map((p) => (
                <div key={p.k} className="flex items-baseline gap-3 border-t border-dashed border-grey-300 py-3 text-[15px]">
                  <span className="text-grey-700">{p.k}</span>
                  <span className="flex-1" />
                  <strong className="font-semibold text-navy tabular-nums">{p.v}</strong>
                </div>
              ))}
              <p className="m-0 mt-3 text-[12px] text-grey-500">Real data only: job log extracts, before/after repair photos, anonymised quote comparisons.</p>
            </TagCard>
          </div>
        </div>
      </section>

      {/* RUN PACKAGE */}
      <section id="call" className={cn(sec, "ui-dark text-center")}>
        <div className="wrap max-w-[860px]">
          <Label className="justify-center">Included in the Run package</Label>
          <h2 className="ui-h2">{packageCta.title}</h2>
          <p className="ui-lead mx-auto mt-5 max-w-[620px]">{packageCta.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-pink">
              Book a 20-minute call
            </SmartLink>
            <SmartLink href={checklistHref} className="ui-btn ui-btn-ghost-light">
              Free maintenance checklist
            </SmartLink>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <FaqFilter />
          <p className="m-0 mt-10 text-[12px] leading-[1.7] text-grey-500">
            <strong className="text-grey-700">Sources:</strong> {sources} {reviewedBy("November 2026")} Not affiliated with Airbnb or any company listed on this page.
          </p>
        </div>
      </section>
    </>
  );
}
