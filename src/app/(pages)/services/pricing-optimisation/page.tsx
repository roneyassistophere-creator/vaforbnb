import Link from "next/link";
import type { ReactNode } from "react";
import { isToolLive, toolById, toolBySlug, toolLink } from "@/content/tools/catalog";
import { toolPath as perfPath, toolSlug as perfSlug } from "@/content/tools/bookingPerformanceId";
import { toolSlug as longStaySlug } from "@/content/tools/longStayId";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { ChartAxis, FeeCalculator, ReviewForm, TipsFilter } from "./_components/Interactive";
import {
  calendar,
  compChecks,
  dow,
  events,
  faq,
  heroChips,
  honest,
  included,
  kpis,
  overrides,
  packageCta,
  process,
  proofRows,
  propertyTypes,
  receipts,
  reviewItems,
  seasons,
  sources,
  toolVsHuman,
  valuePoints,
  weAsk,
  weHandle,
} from "./content";
import { seo } from "./seo";

/*
 * Theme: "The chart". A data theme: navy panels with hairline grids, a price heatmap,
 * range bars and ledgers, tabular figures everywhere, and a sticky nav drawn as a chart axis.
 * Brand palette only.
 */

const sec = "py-20 md:py-[120px]";
/** Faint hairline grid, the page's background signature on dark sections. */
const grid = "bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[820px]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[640px]", className)}>{children}</p>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

function Src({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={cn("m-0 mt-5 text-[12px] leading-[1.6]", dark ? "text-grey-400" : "text-grey-500")}>{children}</p>;
}

function Tick() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#F0595A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Heatmap cell shade by nightly price. */
const shade = (p: number) => (p >= 160 ? "bg-pink text-white" : p >= 120 ? "bg-white/[0.16] text-white" : "bg-white/[0.06] text-white/80");

const keepMax = 1567;
const keepVal = (s: string) => Number(s.replace(/[£,]/g, ""));

export default function PricingOptimisationPage() {
  return (
    <>
      <ChartAxis />

      {/* HERO */}
      <section className={cn("ui-dark relative overflow-hidden", grid)}>
        <div className="wrap grid grid-cols-1 items-center gap-14 pt-14 pb-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-32">
          <div>
            <Breadcrumbs seo={seo} onDark className="mb-8" />
            <h1 className="ui-h1 text-white">
              Pricing that chases <A>profit</A>, not just a full calendar
            </h1>
            <p className="ui-lead mt-7 max-w-[580px]">
              Tools like PriceLabs react to market data. They don’t know your costs, can’t see how your home compares with the one next door, and don’t start the month with a target. Our team does,
              and you approve every major change.
            </p>
            <ul className="m-0 mt-8 grid max-w-[520px] list-none grid-cols-2 gap-x-6 gap-y-3 p-0">
              {heroChips.map((c) => (
                <li key={c} className="flex items-center gap-2.5 text-[14px] text-white/80">
                  <span className="size-1.5 flex-none rounded-full bg-pink" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a href="#review" className="ui-btn ui-btn-pink">
                Get a free pricing review
              </a>
              {isToolLive(perfSlug) && (
                <Link href={perfPath} className="ui-btn ui-btn-ghost-light" data-perf-link>
                  Check your RevPAR
                </Link>
              )}
              <a href="#how" className="ui-link ml-2">
                See how we price
              </a>
            </div>
          </div>

          {/* Dashboard: target pace + price heatmap */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur md:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="m-0 mb-2 text-[13px] text-white/55">March target · Canal-view flat</p>
                <p className="m-0 text-[40px] leading-none font-bold tracking-[-0.04em] text-white tabular-nums">
                  £2,050 <span className="text-[16px] font-medium tracking-normal text-white/45">of £2,400</span>
                </p>
              </div>
              <span className="rounded-full bg-pink/15 px-3 py-1.5 text-[12px] font-semibold text-[#F8A3A4]">Ahead of pace</span>
            </div>
            <div className="relative mb-7 h-1.5 rounded-full bg-white/10">
              <div className="h-1.5 w-[85%] rounded-full bg-pink" />
              <span className="absolute -top-1.5 left-[78%] h-[18px] w-px bg-white/60" aria-hidden="true" />
            </div>
            <div className="mb-2 grid grid-cols-7 gap-1" aria-hidden="true">
              {dow.map((d) => (
                <span key={d} className="text-center text-[11px] text-white/40">
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1" aria-hidden="true">
              {calendar.map((c, i) =>
                c.d ? (
                  <div key={i} className={cn("relative flex h-[44px] flex-col justify-between rounded-[8px] px-1.5 py-1 tabular-nums md:h-[50px]", shade(c.p))}>
                    <span className="text-[10px] opacity-70">{c.d}</span>
                    <span className="text-[11px] font-semibold max-sm:hidden">£{c.p}</span>
                    {c.kind === "booked" && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-white" />}
                  </div>
                ) : (
                  <div key={i} />
                ),
              )}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-white/60">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-[3px] bg-white/[0.06]" />
                £98
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-[3px] bg-white/[0.16]" />
                £125 weekend
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-[3px] bg-pink" />
                £165 event
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-white" />
                Booked
              </span>
            </div>
            <p className="m-0 mt-4 text-[11px] text-white/40">Illustration with example figures.</p>
          </div>
        </div>
      </section>

      {/* FEE CHANGE */}
      <section id="fee-change" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>The 2026 fee change</Label>
            <H2>
              Airbnb now takes <A>15.5% from you.</A> Have you repriced?
            </H2>
            <Lead>Airbnb moved hosts to a single 15.5% host-only fee. Guests see the price you set, and the fee comes out of your payout. A £100 price that hasn’t changed now pays you £84.50.</Lead>
            <Src>Source: Airbnb Resource Centre, Simplifying Airbnb service fees (July 2026, updated October 2026).</Src>
          </div>
          <FeeCalculator />
        </div>
      </section>

      {/* PROFIT VS OCCUPANCY */}
      <section id="profit" className={sec}>
        <div className="wrap">
          <div className="mb-16 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Our core idea</Label>
              <H2>
                Occupancy is not the goal. <A>Profit is.</A>
              </H2>
            </div>
            <Lead className="mt-0">
              Every extra stay brings a clean, laundry, wear and tear, and another chance of a bad review. Here’s the same one-bed flat priced two ways for a 30-night month.
            </Lead>
          </div>

          <div className="grid grid-cols-1 border-t border-navy lg:grid-cols-2">
            {[receipts.occupancy, receipts.profit].map((r, i) => {
              const win = i === 1;
              return (
                <div key={r.label} className={cn("pt-8 pb-2", win ? "lg:border-l lg:border-grey-200 lg:pl-12" : "lg:pr-12")}>
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <p className="m-0 text-[20px] font-semibold tracking-[-0.02em] text-navy">{r.label}</p>
                    {win && <span className="rounded-full bg-pink px-3 py-1 text-[12px] font-semibold text-white">{receipts.profit.badge}</span>}
                  </div>
                  <p className="m-0 mb-4 text-[14px] text-grey-500 tabular-nums">{r.sub}</p>
                  {r.rows.map((row) => (
                    <div key={row.k} className="flex items-baseline gap-3 py-2.5 text-[15px]">
                      <span className="text-grey-700">{row.k}</span>
                      <span className="mb-1 flex-1 border-b border-dotted border-grey-300" aria-hidden="true" />
                      <span className="font-semibold text-navy tabular-nums">{row.v}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* You keep: bar chart */}
          <div className="mt-12 rounded-[28px] bg-grey-50 p-6 md:p-10">
            <p className="m-0 mb-6 text-[15px] font-semibold text-navy">What you keep</p>
            <div className="grid gap-5">
              {[receipts.occupancy, receipts.profit].map((r, i) => (
                <div key={r.label} className="grid grid-cols-1 items-center gap-2 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6">
                  <span className="text-[14px] text-grey-500">{r.label}</span>
                  <div className="flex items-center gap-4">
                    <div className={cn("h-10 rounded-[10px]", i ? "bg-pink" : "bg-grey-300")} style={{ width: `${(keepVal(r.keep) / keepMax) * 82}%` }} />
                    <span className={cn("text-[28px] font-bold tracking-[-0.03em] tabular-nums", i ? "text-navy" : "text-grey-500")}>{r.keep}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Src>
            Illustrative example with invented figures; turnover cost of £55 (clean, laundry, consumables) is an assumption. Before other costs. Wheelhouse makes the same point: selling every night
            cheaply can earn less than fewer nights at a premium.
          </Src>
        </div>
      </section>

      {/* UK MARKET */}
      <section id="uk-market" className={cn(sec, "ui-dark", grid)}>
        <div className="wrap">
          <Label>The UK market, honestly</Label>
          <H2>
            What “normal” looks like <A>for a UK short let</A>
          </H2>
          <div className="mt-14 grid grid-cols-2 border-t border-white/15 lg:grid-cols-4">
            {kpis.map((k, i) => (
              <div key={k.k} className={cn("pt-7 pr-6 pb-8", i > 0 && "lg:border-l lg:border-white/10 lg:pl-7")}>
                <p className="m-0 mb-3 text-[13px] text-white/55">{k.k}</p>
                <p className="m-0 mb-2 text-[32px] leading-none font-bold tracking-[-0.045em] text-white tabular-nums md:text-[48px]">{k.v}</p>
                <p className="m-0 text-[13px] text-white/55 tabular-nums">{k.r}</p>
              </div>
            ))}
          </div>

          {/* Season range bars on a 0–100% occupancy axis */}
          <div className="mt-10 rounded-[28px] border border-white/10 bg-white/[0.03] p-6 md:p-10">
            <p className="m-0 mb-8 text-[15px] font-semibold text-white">Occupancy by season</p>
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 hidden md:left-[220px] md:block" aria-hidden="true">
                {[0, 25, 50, 75, 100].map((t) => (
                  <span key={t} className="absolute top-0 bottom-0 w-px bg-white/10" style={{ left: `${t}%` }} />
                ))}
              </div>
              <div className="relative grid gap-7">
                {seasons.map((s, i) => (
                  <div key={s.k} className="grid grid-cols-1 gap-2 md:grid-cols-[220px_minmax(0,1fr)] md:items-center md:gap-0">
                    <div>
                      <p className="m-0 text-[15px] font-semibold text-white">{s.k}</p>
                      <p className="m-0 text-[12px] text-white/45">{s.m}</p>
                    </div>
                    <div>
                      <div className="relative h-9 rounded-[8px] bg-white/[0.04]">
                        <div className={cn("absolute top-0 bottom-0 rounded-[8px]", i === 2 ? "bg-pink" : "bg-white/80")} style={{ left: `${s.lo}%`, width: `${Math.max(s.hi - s.lo, 2)}%` }} />
                        <span className="absolute top-1/2 -translate-y-1/2 pl-3 text-[13px] font-semibold whitespace-nowrap text-white tabular-nums" style={{ left: `${Math.max(s.hi, s.lo + 2)}%` }}>
                          {s.lo}–{s.hi}%
                        </span>
                      </div>
                      <p className="m-0 mt-2 text-[13px] text-white/55 tabular-nums">{s.t}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="relative mt-4 hidden text-[11px] text-white/35 tabular-nums md:ml-[220px] md:block" aria-hidden="true">
                {[0, 25, 50, 75, 100].map((t) => (
                  <span key={t} className="absolute -translate-x-1/2" style={{ left: `${t}%` }}>
                    {t}%
                  </span>
                ))}
                &nbsp;
              </div>
            </div>
          </div>

          <p className="m-0 mt-10 max-w-[820px] text-[17px] leading-[1.6] text-white/75">
            <strong className="text-white">Bookings are getting later.</strong> Key Data’s UK Spring 2026 report showed lead times down 1% to 4% and stays 2% to 4% shorter, while nightly rates rose.
            Late, short bookings are exactly where blind automation drops prices too far, too early.
          </p>
          <Src dark>Sources: PriceLabs UK market report (Feb 2025–Jan 2026); Key Data UK Spring 2026 Index via Property Reporter. UK averages; your area will differ.</Src>
        </div>
      </section>

      {/* TOOL VS HUMAN */}
      <section id="tool-vs-human" className={sec}>
        <div className="wrap">
          <div className="mx-auto mb-16 max-w-[780px] text-center">
            <Label className="justify-center">Tools plus people</Label>
            <h2 className="ui-h2">
              What the tool does well, <A>and where a person makes the difference</A>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[640px]">
              Even PriceLabs says market data can’t measure your floor, view or furniture quality. We use the tool for speed, and our judgement for everything it can’t see.
            </p>
          </div>
          <div className="overflow-hidden rounded-[28px] border border-grey-200">
            <div className="grid grid-cols-2 text-[15px] font-semibold">
              <div className="flex items-center gap-2.5 bg-grey-50 px-5 py-5 text-grey-500 md:px-8">
                <span className="size-2 rounded-[2px] bg-grey-400" aria-hidden="true" />
                Pricing tool
              </div>
              <div className="flex items-center gap-2.5 bg-navy px-5 py-5 text-white md:px-8">
                <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
                Your {brand.name} team
              </div>
            </div>
            {toolVsHuman.map((t) => (
              <div key={t.a} className="grid grid-cols-2 border-t border-grey-200">
                <div className="px-5 py-5 text-[15px] leading-[1.55] text-grey-500 md:px-8">{t.a}</div>
                <div className="border-l border-grey-200 px-5 py-5 text-[15px] leading-[1.55] font-medium text-navy md:px-8">{t.b}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 rounded-[24px] bg-grey-50 p-6 md:grid-cols-[180px_minmax(0,1fr)] md:p-8">
            <p className="m-0 text-[15px] font-semibold text-navy">Smart Pricing?</p>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">
              Airbnb’s Smart Pricing uses “hundreds of factors” within a minimum and maximum you set. It’s a simple start, but it only prices Airbnb, overrides Airbnb’s pricing rule-sets, and
              length-of-stay discounts work on top of it. Most growing hosts get more control from a dedicated tool plus a person watching it.
            </p>
          </div>
          <Src>Sources: PriceLabs, Vacation rental base price guide; Airbnb Help, Smart Pricing (article 1168).</Src>
        </div>
      </section>

      {/* HOW WE SET */}
      <section id="how" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Label>How we set your price</Label>
          <H2>
            Five steps, <A>every month</A>
          </H2>

          <div className="mt-14 grid gap-4">
            {/* 01 */}
            <Step
              n="01"
              title="Start the month with a number"
              text="Before each month, we agree a realistic revenue target with you from your history, the season, the market and what’s already booked. Every decision that month is measured against it."
            >
              <div className="overflow-hidden rounded-[20px] border border-grey-200 text-[14px] tabular-nums">
                <div className="grid grid-cols-3 bg-grey-50 text-[12px] font-medium text-grey-500">
                  <span className="px-4 py-3">Target £2,400</span>
                  <span className="px-4 py-3">1 March</span>
                  <span className="px-4 py-3">15 March</span>
                </div>
                <div className="grid grid-cols-3 border-t border-grey-200">
                  <span className="px-4 py-3 text-grey-500">Booked</span>
                  <span className="px-4 py-3 font-semibold text-navy">£1,500 (63%)</span>
                  <span className="px-4 py-3 font-semibold text-navy">£2,050 (85%)</span>
                </div>
                <div className="grid grid-cols-3 border-t border-grey-200">
                  <span className="px-4 py-3 text-grey-500">Pace</span>
                  <span className="px-4 py-3 font-semibold text-navy">On pace</span>
                  <span className="px-4 py-3 font-semibold text-pink">Ahead</span>
                </div>
                <p className="m-0 border-t border-grey-200 px-4 py-3.5 leading-[1.55] text-grey-700">
                  <strong className="text-navy">Ahead:</strong> hold or raise remaining dates. <strong className="text-navy">Behind:</strong> targeted changes on specific dates, never a blanket cut.
                </p>
              </div>
            </Step>

            {/* 02 */}
            <Step n="02" title="Price against your real competitors" text="Every week we review 8 to 12 listings guests compare you with: same neighbourhood, similar size and standard.">
              <ul className="m-0 grid list-none p-0">
                {compChecks.map((c, i) => (
                  <li key={c} className="flex items-start gap-4 border-t border-grey-200 py-3.5 text-[15px] leading-[1.5] text-navy first:border-t-0">
                    <span className="w-6 flex-none text-[12px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {c}
                  </li>
                ))}
              </ul>
            </Step>

            {/* 03 */}
            <Step n="03" title="Fit the price to your property and neighbourhood" text="Dynamic pricing isn’t one-size-fits-all. Each type of home has its own demand pattern." wide>
              <div className="grid grid-cols-1 border-t border-l border-grey-200 sm:grid-cols-2 lg:grid-cols-4">
                {propertyTypes.map((p) => (
                  <div key={p.h} className="border-r border-b border-grey-200 p-6">
                    <h4 className="m-0 mb-2.5 text-[17px] font-semibold tracking-[-0.015em] text-navy">{p.h}</h4>
                    <p className="m-0 mb-4 text-[14px] leading-[1.55] text-grey-500">{p.d}</p>
                    <p className="m-0 flex gap-2 text-[14px] leading-[1.55] font-medium text-navy">
                      <span className="mt-[7px] size-1.5 flex-none rounded-full bg-pink" aria-hidden="true" />
                      {p.a}
                    </p>
                  </div>
                ))}
              </div>
            </Step>

            {/* 04 */}
            <Step
              n="04"
              title="Override the tool when it’s wrong"
              text="Raising a date the tool hasn’t caught up on yet, or lowering a stubborn gap night so it books instead of sitting empty. Every override is logged with a reason."
            >
              <div className="rounded-[20px] bg-navy p-5 text-[14px] text-white md:p-6">
                <p className="m-0 mb-3 flex items-center gap-2 text-[12px] font-medium text-white/50">
                  <span className="size-1.5 rounded-full bg-pink" aria-hidden="true" />
                  Override log · example
                </p>
                {overrides.map((o) => (
                  <div key={o.d} className="grid grid-cols-[56px_56px_minmax(0,1fr)] gap-3 border-t border-white/10 py-3 tabular-nums md:grid-cols-[64px_64px_minmax(0,1fr)]">
                    <span className="text-white/50">{o.d}</span>
                    <span className={cn("font-semibold", o.c.startsWith("+") ? "text-pink" : "text-white")}>{o.c}</span>
                    <span className="leading-[1.5] text-white/80">{o.r}</span>
                  </div>
                ))}
              </div>
            </Step>

            {/* 05 */}
            <Step n="05" title="You approve the big decisions" text="Day-to-day moves stay inside the range you agree. Anything bigger comes to you first.">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { h: "We handle day to day", items: weHandle, dark: false },
                  { h: "We ask you first", items: weAsk, dark: true },
                ].map((col) => (
                  <div key={col.h} className={cn("rounded-[20px] p-6", col.dark ? "bg-navy text-white" : "bg-grey-50 text-navy")}>
                    <p className={cn("m-0 mb-4 text-[14px] font-semibold", col.dark && "text-[#F8A3A4]")}>{col.h}</p>
                    {col.items.map((w) => (
                      <p key={w} className={cn("m-0 border-t py-2.5 text-[14px] leading-[1.5]", col.dark ? "border-white/10 text-white/85" : "border-grey-200 text-grey-700")}>
                        {w}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </Step>
          </div>

          {(isToolLive("london-90-night-counter") || isToolLive("uk-visitor-levy-calculator")) && (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {isToolLive("london-90-night-counter") && (
                <ToolNote
                  k="London hosts"
                  h="Fill the gaps with longer stays"
                  t="Whole-home short lets in London have a yearly night limit. We set minimum stays and monthly rates so the rest of the year still earns. Track your nights across every platform first."
                  href={toolBySlug("london-90-night-counter")!.href!}
                  cta="Count my London nights"
                />
              )}
              {isToolLive("uk-visitor-levy-calculator") && (
                <ToolNote
                  k="Edinburgh, Cardiff and more"
                  h="Price in the visitor levy"
                  t="Some areas add a visitor levy to each stay. We build it into your rates so the price guests see is the price they pay."
                  href={toolBySlug("uk-visitor-levy-calculator")!.href!}
                  cta="Calculate the levy"
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* EVENTS: markers on a time axis */}
      <section id="events" className={sec}>
        <div className="wrap">
          <div className="mb-16 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Event and demand pricing</Label>
              <H2>
                Be early, <A>not late</A>
              </H2>
            </div>
            <Lead className="mt-0">When an event is announced, guests search straight away. If your price hasn’t moved, the early bookings go at your normal rate.</Lead>
          </div>
          <div className="relative">
            <span className="absolute top-[7px] right-0 left-0 hidden h-px bg-grey-300 md:block" aria-hidden="true" />
            <ol className="relative m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 md:grid-cols-5 md:gap-6">
              {events.map((e, i) => (
                <li key={e.k} className="flex gap-4 md:block">
                  <span
                    className={cn("mt-0.5 block size-[15px] flex-none rounded-full border-[3px] border-white md:mt-0 md:mb-6", i === 0 ? "bg-pink ring-1 ring-pink" : "bg-navy ring-1 ring-navy")}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="m-0 mb-2 text-[13px] font-semibold text-pink">{e.k}</p>
                    <p className="m-0 text-[16px] leading-[1.45] font-medium text-navy">{e.t}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {isToolLive("uk-event-calendar") && (
            <p className="m-0 mt-12 text-[15px] text-grey-700" data-event-calendar-link>
              See what’s coming up near your property:{" "}
              <Link href={toolLink(toolById("uk-event-calendar")!)} className="ui-link">
                Free UK event calendar
              </Link>
            </p>
          )}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[24px] bg-grey-50 p-7">
              <p className="m-0 mb-2 text-[17px] font-semibold text-navy">For each event we decide</p>
              <p className="m-0 text-[15px] leading-[1.65] text-grey-700">The premium, a minimum stay for the busy nights, and when to release the price if demand turns out softer.</p>
            </div>
            <div className="rounded-[24px] bg-navy p-7 text-white">
              <p className="m-0 mb-2 text-[17px] font-semibold text-[#F8A3A4]">Our rule</p>
              <p className="m-0 text-[15px] leading-[1.65] text-white/80">
                Price event dates early with a premium, then review weekly. Lowering later is easy; you can’t take back a booking sold too cheaply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12 TIPS */}
      <section id="tips" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <TipsFilter
            heading={
              <div>
                <Label>Free to use</Label>
                <H2>
                  12 pricing tips <A>we use every week</A>
                </H2>
              </div>
            }
          />
          {isToolLive(longStaySlug) && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-[24px] bg-white p-6 md:px-8" data-long-stay-link>
              <p className="m-0 max-w-[680px] text-[15px] leading-[1.6] text-grey-700">
                <strong className="text-navy">Thinking about a weekly or monthly discount?</strong> Our free calculator compares short stays with one discounted long stay, after fees and turnovers.
              </p>
              <SmartLink href={toolLink(toolBySlug(longStaySlug)!)} className="ui-btn ui-btn-primary ui-btn-sm">
                Check a long-stay discount (free tool)
              </SmartLink>
            </div>
          )}
          <Src>Sources: PriceLabs base price guide and customisations list; Airbnb Help, weekly and monthly discounts; SmartOrder, Booking.com Genius discount stacking.</Src>
        </div>
      </section>

      {/* VALUE FOR MONEY */}
      <section id="value" className={sec}>
        <div className="wrap max-w-[1000px] text-center">
          <Label className="justify-center">Value for money</Label>
          <p className="m-0 text-[30px] leading-[1.2] font-bold tracking-[-0.035em] text-navy md:text-[44px]">
            “Value” is one of the six ratings guests leave on Airbnb. <A>We price the stay guests will rate well,</A> not just the highest number that books.
          </p>
          <div className="mt-14 grid grid-cols-1 border-t border-grey-200 text-left md:grid-cols-3">
            {valuePoints.map((v, i) => (
              <div key={v} className={cn("pt-6 pr-6 pb-2", i > 0 && "md:border-l md:border-grey-200 md:pl-6")}>
                <p className="m-0 mb-3 text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-700">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INCLUDED + PROCESS */}
      <section id="included" className={cn(sec, "ui-dark", grid)}>
        <div className="wrap grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>What’s included</Label>
            <H2>
              Everything <A>your pricing needs</A>
            </H2>
            <ul className="m-0 mt-10 list-none p-0">
              {included.map((i) => (
                <li key={i.h} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 border-t border-white/10 py-4">
                  <Tick />
                  <span>
                    <strong className="mb-0.5 block text-[16px] font-semibold text-white">{i.h}</strong>
                    <span className="text-[14px] leading-[1.55] text-white/60">{i.t}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Label>How it works</Label>
            <H2>
              From review <A>to monthly report</A>
            </H2>
            <ol className="relative m-0 mt-10 list-none p-0">
              <span className="absolute top-3 bottom-8 left-[19px] w-px bg-white/15" aria-hidden="true" />
              {process.map((p, i) => (
                <li key={p.h} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-5 pb-7">
                  <span className="flex size-10 items-center justify-center rounded-full bg-navy text-[14px] font-semibold text-white ring-1 ring-white/25 tabular-nums">{i + 1}</span>
                  <span className="pt-1.5">
                    <strong className="mb-1 block text-[16px] font-semibold text-white">{p.h}</strong>
                    <span className="text-[14px] leading-[1.55] text-white/60">{p.t}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-6 md:p-7">
              <p className="m-0 mb-4 text-[14px] font-semibold text-[#F8A3A4]">What to expect, honestly</p>
              {honest.map((h) => (
                <p key={h.b} className="m-0 mb-3 text-[14px] leading-[1.55] text-white/70 last:mb-0">
                  <strong className="text-white">{h.b}</strong> {h.t}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section id="proof" className={sec}>
        <div className="wrap">
          <Label>Proof</Label>
          <H2>
            Before and after, <A>same months</A>
          </H2>
          <div className="mt-12 overflow-x-auto rounded-[24px] border border-grey-200">
            <table className="w-full min-w-[720px] border-collapse text-[15px] tabular-nums">
              <thead>
                <tr className="text-left text-[13px] font-medium text-grey-500">
                  <th className="bg-grey-50 px-6 py-4 font-medium">Listing</th>
                  <th className="bg-grey-50 px-6 py-4 font-medium">Period</th>
                  <th className="bg-grey-50 px-6 py-4 font-medium">Before</th>
                  <th className="bg-navy px-6 py-4 font-medium text-white">After</th>
                </tr>
              </thead>
              <tbody>
                {proofRows.map((r) => (
                  <tr key={r.l} className="border-t border-grey-200">
                    <td className="px-6 py-5 font-semibold text-navy">{r.l}</td>
                    <td className="px-6 py-5 text-grey-500">{r.p}</td>
                    <td className="px-6 py-5 text-grey-700">{r.b}</td>
                    <td className="bg-[#FDECEC] px-6 py-5 font-semibold text-navy">{r.a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Src>Real client data only, shared with permission, with dated screenshots of the monthly tracker and override log.</Src>
        </div>
      </section>

      {/* REVIEW FORM */}
      <section id="review" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Free pricing review</Label>
            <H2>
              Are your prices <A>leaving money on the table?</A>
            </H2>
            <Lead>Send your listing link. Within 48 hours ({brand.hours.range.split(",")[0]}) you’ll get:</Lead>
            <ul className="m-0 mt-8 list-none border-t border-grey-200 p-0">
              {reviewItems.map((r, i) => (
                <li key={r} className="flex gap-4 border-b border-grey-200 py-4 text-[16px] leading-[1.5] text-navy">
                  <span className="w-6 flex-none text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <ReviewForm />
        </div>
      </section>

      {/* RUN PACKAGE */}
      <section id="call" className={cn(sec, "ui-dark relative overflow-hidden text-center", grid)}>
        <div className="wrap relative max-w-[860px]">
          <svg viewBox="0 0 400 80" className="mx-auto mb-10 block h-auto w-[260px]" aria-hidden="true">
            <polyline points="0,62 50,58 100,64 150,44 200,48 250,30 300,34 350,14 400,8" fill="none" stroke="#F0595A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="396" cy="9" r="6" fill="#F0595A" />
          </svg>
          <Label className="justify-center">Included in the Run package</Label>
          <h2 className="ui-h2">{packageCta.title}</h2>
          <p className="ui-lead mx-auto mt-5 max-w-[640px]">{packageCta.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#review" className="ui-btn ui-btn-pink">
              Free pricing review
            </a>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light">
              Book a 20-minute call
            </SmartLink>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)] lg:self-start">
            <Label>FAQ</Label>
            <H2>
              Pricing questions <A>hosts ask us</A>
            </H2>
          </div>
          <div className="border-t border-navy">
            {faq.map((q, i) => (
              <details key={q.q} className="group border-b border-grey-200">
                <summary className="flex cursor-pointer list-none items-start gap-5 py-6 [&::-webkit-details-marker]:hidden">
                  <span className="w-7 flex-none pt-0.5 text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="m-0 flex-1 text-[18px] leading-[1.4] font-semibold tracking-[-0.015em] text-navy">{q.q}</h3>
                  <span className="mt-1 text-[20px] leading-none text-grey-400 transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="m-0 pr-8 pb-6 pl-12 text-[16px] leading-[1.65] text-grey-700">{q.a}</p>
              </details>
            ))}
            <p className="m-0 mt-8 text-[12px] leading-[1.7] text-grey-500">
              <strong className="text-grey-700">Sources:</strong> {sources} {reviewedBy("November 2026")}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function Step({ n, title, text, wide, children }: { n: string; title: string; text: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className="rounded-[28px] bg-white p-6 md:p-10">
      <div className={cn("grid grid-cols-1 items-start gap-8", !wide && "lg:grid-cols-2 lg:gap-14")}>
        <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-4 md:grid-cols-[72px_minmax(0,1fr)]">
          <span className="text-[34px] leading-none font-bold tracking-[-0.05em] text-pink tabular-nums md:text-[44px]">{n}</span>
          <div>
            <h3 className="ui-h3 m-0 mb-3">{title}</h3>
            <p className="m-0 max-w-[560px] text-[16px] leading-[1.65] text-grey-500">{text}</p>
          </div>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

function ToolNote({ k, h, t, href, cta }: { k: string; h: string; t: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col justify-between gap-5 rounded-[28px] bg-white p-6 md:p-8">
      <div>
        <p className="m-0 mb-2 text-[13px] font-semibold text-pink">{k}</p>
        <p className="m-0 mb-2 text-[19px] font-semibold tracking-[-0.015em] text-navy">{h}</p>
        <p className="m-0 text-[15px] leading-[1.6] text-grey-500">{t}</p>
      </div>
      <Link href={href} className="ui-link self-start">
        {cta}
      </Link>
    </div>
  );
}
