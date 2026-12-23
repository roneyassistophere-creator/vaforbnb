import Link from "next/link";
import type { ReactNode } from "react";
import { isToolLive, toolBySlug } from "@/content/tools/catalog";
import { toolPath as profitPath, toolSlug as profitSlug } from "@/content/tools/profitId";
import { toolPath as perfPath, toolSlug as perfSlug } from "@/content/tools/bookingPerformanceId";
import { toolPath as svlPath, toolSlug as svlSlug } from "@/content/tools/shortVsLongId";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { BreakEven, FaqMasterDetail, ReportSwitcher, SheetPreview, StatementBar } from "./_components/Interactive";
import { changes, checks, cycle, dataCare, fall, fixCosts, honest, incomeFields, packageCta, receive, reports, sheetTabs, sources, toc, varCosts } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The statement". The page reads like a monthly statement: numbered paper pages on a
 * grey desk, ledger rows with dotted leaders, double-ruled totals and tabular figures.
 * Brand palette only.
 */

const sheet = brand.downloads.financeSheet;
const sheetGoogle = brand.downloads.financeSheetGoogle;
const total = reports[2];

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[820px]", className)}>{children}</h2>;
}

function Src({ children }: { children: ReactNode }) {
  return <p className="m-0 mt-5 text-[12px] leading-[1.6] text-grey-500">{children}</p>;
}

/** One statement page: a white sheet with a page header. */
function Page({ id, children }: { id: (typeof toc)[number][0]; children: ReactNode }) {
  const i = toc.findIndex(([x]) => x === id);
  return (
    <section id={id} className="scroll-mt-20 rounded-[32px] bg-white p-6 shadow-[0_1px_0_rgba(20,33,43,0.04)] md:p-12 lg:p-14">
      <div className="mb-10 flex items-center gap-4 border-b border-grey-200 pb-4 text-[13px]">
        <span className="font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
        <span className="font-medium text-navy">{toc[i][1]}</span>
        <span className="ml-auto text-grey-400 tabular-nums">
          Page {i + 1} of {toc.length}
        </span>
      </div>
      {children}
    </section>
  );
}

function DownloadIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function FinanceCheckPage() {
  return (
    <>
      <StatementBar />

      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="wrap grid grid-cols-1 items-center gap-14 pt-14 pb-24 lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:pt-20 lg:pb-32">
          <div>
            <Breadcrumbs seo={seo} className="mb-8" />
            <h1 className="ui-h1 lg:text-[64px]">
              Know exactly what each property earned, <A>or lost,</A> this month.
            </h1>
            <p className="ui-lead mt-7 max-w-[580px]">
              Every month our team builds a profit and loss report for each of your properties: every booking <strong className="text-navy">after OTA commission and fees</strong>, direct bookings, and
              every cost from each clean to your mortgage, energy bills and council tax. One clear number per property, and the reasons behind it.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#download" className="ui-btn ui-btn-primary">
                <DownloadIcon color="#FFFFFF" />
                Download the free sheet
              </a>
              {isToolLive(profitSlug) && (
                <Link href={profitPath} className="ui-btn ui-btn-secondary" data-profit-link>
                  Work out your real profit
                </Link>
              )}
            </div>
            <div className="mt-6 flex flex-col items-start gap-3">
              {isToolLive(perfSlug) && (
                <Link href={perfPath} className="ui-link" data-perf-link>
                  Check your occupancy, ADR and RevPAR
                </Link>
              )}
              {isToolLive(svlSlug) && (
                <Link href={svlPath} className="ui-link" data-svl-link>
                  Would long-letting pay you more?
                </Link>
              )}
              <SmartLink href={brand.links.bookCall} className="ui-link">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>

          {/* Statement document */}
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute inset-x-6 -bottom-3 top-6 rotate-2 rounded-[28px] bg-grey-100" aria-hidden="true" />
            <div className="relative rounded-[28px] border border-grey-200 bg-white p-7 tabular-nums shadow-[0_40px_80px_-40px_rgba(20,33,43,0.35)] md:p-9">
              <div className="mb-7 flex items-start justify-between gap-4">
                <div>
                  <p className="m-0 text-[13px] font-semibold text-navy">Monthly statement</p>
                  <p className="m-0 text-[13px] text-grey-500">All properties · November 2026</p>
                </div>
                <span className="text-[12px] text-grey-400">Page 1 of 1</span>
              </div>
              {total.lines.map((l) => (
                <div key={l.k} className={cn("flex items-baseline gap-3 py-2 text-[14px]", l.total && "border-t border-navy pt-2.5 pb-3")}>
                  <span className={cn(l.total ? "font-semibold text-navy" : "text-grey-700")}>{l.k}</span>
                  {l.total ? <span className="flex-1" /> : <span className="mb-1 flex-1 border-b border-dotted border-grey-300" aria-hidden="true" />}
                  <span className={cn("font-semibold", l.v.startsWith("(") ? "text-pink" : "text-navy")}>{l.v}</span>
                </div>
              ))}
              <div className="mt-2 flex items-baseline justify-between gap-3 border-y-[3px] border-double border-navy py-4">
                <span className="text-[15px] font-semibold text-navy">Profit this month</span>
                <span className="text-[34px] leading-none font-bold tracking-[-0.04em] text-navy">{total.pl}</span>
              </div>
              <p className="m-0 mt-4 text-[11px] text-grey-400">Example figures from the free sheet.</p>
            </div>
          </div>
        </div>
      </section>

      {/* DOWNLOAD STRIP */}
      <section className="bg-navy">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="m-0 flex items-center gap-3 text-[15px] font-medium text-white">
            <span className="rounded-full bg-pink px-2.5 py-0.5 text-[12px] font-semibold">Free</span>
            The Short-Let Monthly Finance Sheet. For Excel. Up to 5 properties.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <SmartLink href={sheet} className="ui-btn ui-btn-pink ui-btn-sm">
              Get the free sheet
            </SmartLink>
            {sheetGoogle && (
              <SmartLink href={sheetGoogle} className="ui-btn ui-btn-ghost-light ui-btn-sm">
                Open in Google Sheets
              </SmartLink>
            )}
          </div>
        </div>
      </section>

      {/* STATEMENT PAGES */}
      <div className="bg-grey-50 py-16 md:py-24">
        <div className="wrap grid gap-4">
          {/* 1 */}
          <Page id="s1">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
              <H2>
                From booking value <A>to what you actually keep</A>
              </H2>
              <p className="ui-lead m-0">A good month of payouts can still be a loss once the mortgage, bills and a repair go out. Here’s the example month from our sheet, step by step.</p>
            </div>
            <div className="mt-12 grid gap-3 tabular-nums">
              {fall.map((f) => (
                <div key={f.t} className="grid grid-cols-[120px_minmax(0,1fr)_96px] items-center gap-4 md:grid-cols-[220px_minmax(0,1fr)_120px]">
                  <span className="text-[14px] text-navy" style={{ fontWeight: f.fw >= 700 ? 600 : 400 }}>
                    {f.t}
                  </span>
                  <div className="relative h-10 rounded-[10px] bg-grey-50" aria-hidden="true">
                    <span className="absolute inset-y-0 rounded-[10px]" style={{ left: f.l, width: f.w, background: f.c }} />
                  </div>
                  <span className="text-right text-[16px] font-semibold" style={{ color: f.tc }}>
                    {f.v}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-[20px] bg-[#FDECEC] p-5 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Fee check:</strong> Airbnb now charges hosts a single 15.5% host-only fee, so a £100 night pays out £84.50. Commissions get their own line in our report, so
              changes like this are obvious.
            </div>
            <Src>Source: Airbnb Resource Centre, Simplifying Airbnb service fees (2026). Example figures.</Src>
          </Page>

          {/* 2 */}
          <Page id="s2">
            <H2>
              Every booking, every cost, <A>against the right property</A>
            </H2>
            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="m-0 mb-4 text-[16px] font-semibold text-navy">Income, per booking</p>
                <div className="border-t border-navy">
                  {incomeFields.map((i) => (
                    <div key={i.a} className="grid grid-cols-1 gap-1 border-b border-grey-200 py-3.5 sm:grid-cols-[1fr_1.2fr] sm:gap-4">
                      <span className="text-[14px] font-medium text-navy">{i.a}</span>
                      <span className="text-[14px] text-grey-500">{i.b}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid content-start gap-8">
                <div>
                  <p className="m-0 mb-4 text-[16px] font-semibold text-navy">
                    Variable costs <span className="text-[13px] font-normal text-grey-500">per stay or job</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {varCosts.map((v) => (
                      <span key={v} className="rounded-full bg-[#FDECEC] px-3.5 py-2 text-[13px] font-medium text-navy">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="m-0 mb-4 text-[16px] font-semibold text-navy">
                    Fixed costs <span className="text-[13px] font-normal text-grey-500">every month</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {fixCosts.map((v) => (
                      <span key={v} className="rounded-full bg-grey-100 px-3.5 py-2 text-[13px] font-medium text-navy">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="m-0 text-[14px] leading-[1.6] text-grey-500">
                  Costs shared by all your properties, like a pricing tool, sit in their own “shared” column so each property’s result stays accurate.
                </p>
              </div>
            </div>
          </Page>

          {/* 3 */}
          <Page id="s3">
            <ReportSwitcher />
            <Src>Illustrative figures matching the example rows in the free sheet.</Src>
          </Page>

          {/* 4 */}
          <Page id="s4">
            <H2>
              Beyond profit and loss: <A>the checks most hosts miss</A>
            </H2>
            <div className="mt-12 grid grid-cols-1 border-t border-l border-grey-200 sm:grid-cols-2 lg:grid-cols-3">
              {checks.map((c, i) => (
                <div key={c.h} className="border-r border-b border-grey-200 p-6">
                  <p className="m-0 mb-2 flex items-baseline gap-3 text-[16px] font-semibold text-navy">
                    <span className="text-[12px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {c.h}
                  </p>
                  <p className="m-0 text-[14px] leading-[1.6] text-grey-500">{c.t}</p>
                </div>
              ))}
            </div>
          </Page>

          {/* 5 */}
          <Page id="s5">
            <div className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-2 lg:gap-16">
              <H2>
                How many nights do you need <A>to cover your costs?</A>
              </H2>
              <p className="ui-lead m-0">Try it with your own numbers. Every night after break-even is profit.</p>
            </div>
            <BreakEven />
            <p className="m-0 mt-6 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Why it matters:</strong> our pricing team uses your break-even point and profit per night to decide when to hold a price, and when a lower price still makes
              money.
            </p>
          </Page>

          {/* 6 */}
          <Page id="s6">
            <H2>
              What’s changed <A>for short-let finances</A>
            </H2>
            <ol className="m-0 mt-12 list-none border-t border-navy p-0">
              {changes.map((c) => (
                <li key={c.h} className="grid grid-cols-1 gap-2 border-b border-grey-200 py-6 md:grid-cols-[180px_minmax(0,1fr)] md:gap-10">
                  <p className="m-0 flex items-center gap-2.5 text-[14px] font-semibold text-navy tabular-nums">
                    <span className="size-2.5 rounded-full ring-1 ring-navy" style={{ background: c.dot }} aria-hidden="true" />
                    {c.d}
                  </p>
                  <div>
                    <p className="m-0 mb-2 text-[18px] font-semibold tracking-[-0.015em] text-navy">{c.h}</p>
                    <p className="m-0 mb-2 max-w-[720px] text-[15px] leading-[1.6] text-grey-700">{c.t}</p>
                    <p className="m-0 text-[12px] text-grey-500">Source: {c.s}</p>
                    {c.tool && isToolLive(c.tool) && (
                      <Link href={toolBySlug(c.tool)!.href!} className="ui-link mt-3 inline-flex">
                        Check if your holiday let qualifies
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-[20px] bg-grey-50 p-5 text-[15px] leading-[1.6] text-grey-700">
              We keep your records clean and ready for your accountant. <strong className="text-navy">We’re not accountants, and this isn’t tax advice.</strong>
            </div>
          </Page>

          {/* 7 */}
          <Page id="s7">
            <H2>
              Your month, <A>closed and reported</A>
            </H2>
            <ol className="m-0 mt-12 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-5">
              {cycle.map((c, i) => (
                <li key={c.h} className="flex min-h-[190px] flex-col justify-between gap-4 rounded-[22px] p-6" style={{ background: c.bg, color: c.fg }}>
                  <span className="flex items-center justify-between text-[12px] font-medium opacity-70">
                    {c.when}
                    <span className="tabular-nums">{i + 1}/5</span>
                  </span>
                  <span>
                    <strong className="mb-1.5 block text-[18px] font-semibold tracking-[-0.015em]">{c.h}</strong>
                    <span className="text-[13px] leading-[1.5] opacity-80">{c.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Page>

          {/* 8 */}
          <Page id="s8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <H2>
                  What you <A>receive</A>
                </H2>
                <ul className="m-0 mt-10 list-none border-t border-navy p-0">
                  {receive.map((r) => (
                    <li key={r} className="flex gap-3 border-b border-grey-200 py-4 text-[15px] leading-[1.5] text-navy">
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
                        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#F0595A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="self-start rounded-[24px] bg-navy p-7 text-white md:p-8">
                <p className="m-0 mb-5 text-[16px] font-semibold">Your data, handled carefully</p>
                {dataCare.map((d) => (
                  <div key={d.h} className="flex gap-3 border-t border-white/10 py-4">
                    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                      <rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="#F0595A" strokeWidth="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#F0595A" strokeWidth="2" />
                    </svg>
                    <span className="text-[15px] leading-[1.55] text-white/75">
                      <strong className="text-white">{d.h}</strong> {d.t}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Page>

          {/* 9 */}
          <Page id="s9">
            <H2>
              What to expect, <A>honestly</A>
            </H2>
            <div className="mt-12 grid grid-cols-1 border-t border-navy sm:grid-cols-2 lg:grid-cols-4">
              {honest.map((h, i) => (
                <div key={h.b} className={cn("pt-6 pr-6 pb-4", i > 0 && "lg:border-l lg:border-grey-200 lg:pl-6")}>
                  <p className="m-0 mb-2 text-[16px] font-semibold text-navy">{h.b}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{h.t}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-[20px] border border-dashed border-grey-300 p-6 text-[14px] leading-[1.6] text-grey-500">
              <strong className="text-navy">Proof:</strong> [anonymised monthly report screenshot] · [client quote about finally knowing their real profit]. Real data only.
            </div>
          </Page>
        </div>
      </div>

      {/* DOWNLOAD PANEL */}
      <section id="download" className="ui-dark py-20 md:py-[120px]">
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="ui-eyebrow">Free download</p>
            <H2>
              The Short-Let Monthly <A>Finance Sheet</A>
            </H2>
            <p className="ui-lead mt-5 max-w-[560px]">
              The same sheet our team uses. Log bookings and costs per property and it works out your profit or loss, occupancy, average nightly rate, RevPAR, fees and channel mix for any month, plus
              a 12-month view with a chart. Try a month in your browser first on the sheet’s page.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SmartLink href={sheet} className="ui-btn ui-btn-pink">
                <DownloadIcon color="#FFFFFF" />
                Get the free sheet
              </SmartLink>
              {sheetGoogle && (
                <SmartLink href={sheetGoogle} className="ui-btn ui-btn-ghost-light">
                  Open in Google Sheets
                </SmartLink>
              )}
            </div>
            <p className="m-0 mt-4 text-[13px] text-white/45">Free. No sign-up needed. Not tax advice.</p>
            <ol className="m-0 mt-10 grid list-none grid-cols-1 gap-x-6 border-t border-white/10 p-0 sm:grid-cols-2">
              {sheetTabs.map((s) => (
                <li key={s.n} className="grid grid-cols-[28px_minmax(0,1fr)] items-start gap-3 border-b border-white/10 py-3">
                  <span className="mt-0.5 flex size-6 items-center justify-center rounded-[7px] text-[12px] font-semibold text-navy tabular-nums" style={{ background: s.c }}>
                    {s.n}
                  </span>
                  <span>
                    <strong className="block text-[14px] font-semibold text-white">{s.h}</strong>
                    <span className="text-[12px] leading-[1.5] text-white/55">{s.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <SheetPreview />
        </div>
      </section>

      {/* RUN */}
      <section id="call" className="py-20 md:py-28">
        <div className="wrap">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-grey-50 p-8 md:p-12 lg:grid-cols-[minmax(0,1.4fr)_auto]">
            <div>
              <p className="ui-eyebrow">Included in the Run package</p>
              <h2 className="m-0 mb-3 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-navy md:text-[36px]">{packageCta.title}</h2>
              <p className="m-0 max-w-[640px] text-[16px] leading-[1.6] text-grey-500">{packageCta.text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
                Book a 20-minute call
              </SmartLink>
              <a href="#download" className="ui-btn ui-btn-secondary">
                Free finance sheet
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-20 md:pb-[120px]">
        <div className="wrap">
          <p className="ui-eyebrow">FAQ</p>
          <H2 className="mb-12">
            Questions <A>hosts ask</A>
          </H2>
          <FaqMasterDetail />
          <p className="m-0 mt-12 text-[12px] leading-[1.7] text-grey-500">
            <strong className="text-grey-700">Sources:</strong> {sources} {reviewedBy("November 2026")} Not accountants; nothing on this page is tax advice.
          </p>
        </div>
      </section>
    </>
  );
}
