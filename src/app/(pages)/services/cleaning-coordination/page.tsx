import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as cleaningToolPath, toolSlug as cleaningToolSlug } from "@/content/tools/cleaningFeeId";
import { toolPath as hostingToolPath, toolSlug as hostingToolSlug } from "@/content/tools/hostingTimeId";
import { toolPath as checklistToolPath, toolSlug as checklistToolSlug } from "@/content/tools/cleaningChecklistId";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SmartLink } from "@/components/ui/SmartLink";
import { DetailsFaq, reviewedBy } from "@/components/service/ServiceBlocks";
import { Box, CompareToggle, PhotoStandard, TurnoverClock } from "./_components/Toggles";
import { backup, cases, docLines, facts, fair, faq, honest, log, missed, packageCta, proof, quad, sources, status, steps, stock, stockCats, track } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The turnover". The page runs on the 11:00 → 15:00 turnover window: a sticky clock
 * that moves as you scroll, a vertical time rail, and checkboxes that tick. Brand palette only.
 */

const sec = "py-20 md:py-[120px]";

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

export default function CleaningCoordinationPage() {
  return (
    <>
      <TurnoverClock />

      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="wrap grid grid-cols-1 items-center gap-14 pt-14 pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:pt-20 lg:pb-32">
          <div>
            <Breadcrumbs seo={seo} className="mb-8" />
            <p className="m-0 mb-6 flex items-center gap-3 text-[15px] font-semibold text-navy tabular-nums">
              11:00 check-out
              <span className="h-px w-14 bg-grey-300" aria-hidden="true" />
              <span className="text-pink">15:00 check-in</span>
            </p>
            <h1 className="ui-h1">
              Every turnover scheduled, chased and <A>proven.</A>
            </h1>
            <p className="ui-lead mt-7 max-w-[580px]">
              We don’t just forward your calendar to the cleaner. Our team schedules, confirms, reminds and follows up, then collects{" "}
              <strong className="text-navy">timestamped before and after photos and videos</strong> of every clean. If a guest says the oven wasn’t clean, you have the evidence in minutes.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
                Book a 20-minute call
              </SmartLink>
              {isToolLive(cleaningToolSlug) && (
                <SmartLink href={cleaningToolPath} className="ui-btn ui-btn-secondary" data-cleaning-tool-link>
                  Work out your cleaning fee
                </SmartLink>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {isToolLive(checklistToolSlug) && (
                <SmartLink href={checklistToolPath} className="ui-link" data-checklist-link="hero">
                  Make your cleaning checklist
                </SmartLink>
              )}
              {isToolLive(hostingToolSlug) && (
                <SmartLink href={hostingToolPath} className="ui-link" data-hosting-link>
                  How many hours do turnovers take you?
                </SmartLink>
              )}
              {!isToolLive(checklistToolSlug) && (
                <a href="#checklist" className="ui-link">
                  Get the free checklist
                </a>
              )}
            </div>
          </div>

          {/* Today's turnover, as a ticked rail */}
          <div className="rounded-[36px] bg-grey-50 p-6 md:p-9">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="m-0 mb-1 text-[13px] text-grey-500">Flat 2 · Turnover today</p>
                <p className="m-0 text-[28px] leading-none font-bold tracking-[-0.035em] text-navy tabular-nums">
                  11:00 <span className="text-grey-300">→</span> 15:00
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-navy">5 of 6 done</span>
            </div>
            <ol className="relative m-0 list-none p-0">
              <span className="absolute top-3 bottom-3 left-[11px] w-0.5 bg-grey-200" aria-hidden="true" />
              {status.map((s) => (
                <li key={s.t} className="relative grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-4 py-3">
                  {s.done ? (
                    <Box on />
                  ) : (
                    <span className="relative flex size-6 items-center justify-center" aria-hidden="true">
                      <span className="absolute size-6 animate-ping rounded-full bg-pink/30" />
                      <span className="size-3 rounded-full bg-pink" />
                    </span>
                  )}
                  <span>
                    <span className={cn("block text-[15px] font-semibold", s.done ? "text-navy" : "text-pink")}>{s.t}</span>
                    <span className="block text-[13px] text-grey-500">{s.d}</span>
                  </span>
                  <span className="pt-0.5 text-[13px] font-medium text-grey-500 tabular-nums">{s.time}</span>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-4 text-[11px] text-grey-400">Illustration with example times.</p>
          </div>
        </div>
      </section>

      {/* COMPARE */}
      <section id="compare" className={cn(sec, "pt-0 md:pt-0")}>
        <div className="wrap">
          <CompareToggle
            heading={
              <div>
                <Label>The difference</Label>
                <H2>
                  Forwarding a schedule <A>isn’t coordination</A>
                </H2>
              </div>
            }
          />
        </div>
      </section>

      {/* FACTS */}
      <section id="facts" className={cn(sec, "ui-dark")}>
        <div className="wrap">
          <Label>Why it matters</Label>
          <H2>
            Turnovers decide your reviews, <A>and your claims</A>
          </H2>
          <div className="mt-14 grid grid-cols-1 gap-3 md:grid-cols-2">
            {facts.map((f, i) => (
              <div key={f.n} className={cn("flex flex-col justify-between gap-8 rounded-[28px] p-7 md:p-9", i === 0 ? "bg-pink" : "bg-white/[0.06]")}>
                <p className="m-0 text-[56px] leading-none font-bold tracking-[-0.05em] text-white tabular-nums md:text-[72px]">{f.n}</p>
                <div>
                  <p className="m-0 mb-3 text-[17px] leading-[1.5] font-medium text-white">{f.t}</p>
                  <p className={cn("m-0 text-[14px] leading-[1.55]", i === 0 ? "text-white/85" : "text-white/60")}>{f.m}</p>
                  <p className={cn("m-0 mt-3 text-[12px]", i === 0 ? "text-white/70" : "text-white/40")}>{f.s}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TURNOVER RAIL */}
      <section id="turnover" className={sec}>
        <div className="wrap">
          <div className="mx-auto mb-16 max-w-[760px] text-center">
            <Label className="justify-center">How we run every turnover</Label>
            <h2 className="ui-h2">
              From booking to <A>“ready for check-in”</A>
            </h2>
          </div>
          <ol className="relative mx-auto m-0 max-w-[980px] list-none p-0">
            <span className="absolute top-2 bottom-2 left-[11px] w-0.5 bg-grey-200 md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
            {track.map((t, i) => {
              const right = i % 2 === 1;
              return (
                <li key={t.w} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-5 pb-10 last:pb-0 md:grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)] md:gap-10">
                  <div className={cn("hidden md:block", right ? "" : "text-right")}>{!right && <RailCard w={t.w} t={t.t} hot={t.hot} align="right" />}</div>
                  <span className={cn("relative z-[1] mt-1 flex size-6 items-center justify-center rounded-full border-[3px] border-white", t.hot ? "bg-pink" : "bg-navy")} aria-hidden="true">
                    {i === track.length - 1 && (
                      <svg width="10" height="10" viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <div className="md:hidden">
                    <RailCard w={t.w} t={t.t} hot={t.hot} align="left" />
                  </div>
                  <div className="hidden md:block">{right && <RailCard w={t.w} t={t.t} hot={t.hot} align="left" />}</div>
                </li>
              );
            })}
          </ol>
          <p className="m-0 mt-12 text-center text-[13px] text-grey-500">
            <span className="mr-2 inline-block size-2 rounded-full bg-pink align-middle" aria-hidden="true" />
            Photo and video evidence collected
          </p>
        </div>
      </section>

      {/* PHOTO STANDARD */}
      <section id="photo-standard" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <PhotoStandard />
        </div>
      </section>

      {/* EVIDENCE */}
      <section id="evidence" className={sec}>
        <div className="wrap">
          <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>How the evidence protects you</Label>
              <H2>
                When something goes wrong, <A>you’re not guessing</A>
              </H2>
            </div>
            <Lead className="mt-0">Evidence supports your case; it doesn’t guarantee an outcome. Airbnb reviews each refund request and damage claim and decides.</Lead>
          </div>
          <div className="hidden grid-cols-[1fr_1.2fr_1fr] gap-8 border-b border-navy pb-3 text-[13px] font-medium text-grey-500 md:grid">
            <span>If</span>
            <span>We</span>
            <span>Why it helps</span>
          </div>
          {cases.map((c) => (
            <div key={c.if} className="grid grid-cols-1 gap-2 border-b border-grey-200 py-6 md:grid-cols-[1fr_1.2fr_1fr] md:gap-8">
              <p className="m-0 text-[17px] leading-[1.45] font-semibold tracking-[-0.01em] text-navy">{c.if}</p>
              <p className="m-0 text-[15px] leading-[1.6] text-grey-700">
                <span className="mr-1.5 font-semibold text-navy md:hidden">We</span>
                {c.we}
              </p>
              <p className="m-0 flex gap-2.5 text-[15px] leading-[1.6] text-navy">
                <Box on className="mt-0.5 size-5 rounded-[6px]" />
                {c.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SPOT CHECK */}
      <section id="spot-checks" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <Label>Host tip</Label>
            <H2>
              Random video <A>spot checks</A>
            </H2>
            <Lead>
              On a cleaning day, your VA video calls the cleaner at a random moment and asks to see one random spot: behind the toilet, under a bed, inside the oven door, the top of a wardrobe. Two
              minutes shows whether the clean is thorough, not just tidy.
            </Lead>
            <ul className="m-0 mt-10 grid list-none grid-cols-1 border-t border-white/10 p-0 sm:grid-cols-2 sm:gap-x-8">
              {fair.map((f) => (
                <li key={f} className="flex gap-3 border-b border-white/10 py-4 text-[15px] leading-[1.5] text-white/80">
                  <span className="mt-2 size-1.5 flex-none rounded-full bg-pink" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[380px] rounded-[44px] bg-black p-3 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)]" aria-hidden="true">
            <div className="relative flex aspect-[9/16] items-end overflow-hidden rounded-[34px] bg-night-2">
              <div className="absolute inset-x-0 bottom-0 h-[40%] bg-night-3" />
              <div className="absolute bottom-[22%] left-[16%] h-[26%] w-[36%] rounded-[40%_40%_14px_14px] bg-grey-100" />
              <div className="absolute bottom-[46%] left-[22%] h-[16%] w-[24%] rounded-[10px] bg-grey-200" />
              <span className="absolute top-5 left-5 flex items-center gap-1.5 rounded-full bg-pink px-3 py-1.5 text-[12px] font-semibold text-white tabular-nums">
                <span className="size-1.5 rounded-full bg-white" />
                Live · 02:14
              </span>
              <div className="absolute top-5 right-5 flex h-28 w-20 items-center justify-center rounded-[16px] bg-grey-500 text-[13px] font-semibold text-white">VA</div>
              <div className="relative m-4 mb-20 rounded-[20px_20px_20px_6px] bg-white px-4 py-3 text-[14px] leading-[1.4] font-medium text-navy">“Could you show me behind the toilet, please?”</div>
              <div className="absolute inset-x-0 bottom-5 flex justify-center gap-4">
                <span className="size-11 rounded-full bg-white/20" />
                <span className="size-11 rounded-full bg-pink" />
                <span className="size-11 rounded-full bg-white/20" />
              </div>
            </div>
            <p className="m-0 mt-2 text-center text-[11px] text-white/40">Illustration</p>
          </div>
        </div>
      </section>

      {/* RESTOCKING */}
      <section id="restocking" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Restocking and basic inventory</Label>
            <H2>
              No empty coffee jar <A>on the first morning</A>
            </H2>
            <Lead>
              Your cleaner reports what’s low at every turnover, with a photo. You set a minimum for each item; when something drops below it, we arrange the restock your way: preferred supplier, a
              delivery order, or the cleaner buys it and we log the receipt.
            </Lead>
            <div className="mt-8 rounded-[20px] bg-grey-50 p-5 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Airbnb’s own tip:</strong> keep spare sets of sheets and towels for same-day turnovers, and choose towels that dry quickly.
            </div>
            <p className="m-0 mt-4 text-[12px] text-grey-500">Source: Airbnb Resource Centre, How to put Airbnb’s 5-step cleaning process into practice.</p>
          </div>
          <div className="rounded-[32px] border border-grey-200 p-6 md:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-navy">Flat 2 · supplies after today’s clean</span>
              <span className="text-[12px] text-grey-500">Example</span>
            </div>
            {stock.map((s) => (
              <div key={s.n} className="grid grid-cols-[112px_minmax(0,1fr)_56px] items-center gap-3 py-2.5 md:grid-cols-[140px_minmax(0,1fr)_60px]">
                <span className="text-[14px] font-medium text-navy">{s.n}</span>
                <div className="h-2 overflow-hidden rounded-full bg-grey-100">
                  <div className={cn("h-2 rounded-full", s.low ? "bg-pink" : "bg-navy")} style={{ width: s.w }} />
                </div>
                <span className={cn("text-right text-[12px] font-semibold", s.low ? "text-pink" : "text-grey-500")}>{s.st}</span>
              </div>
            ))}
            <div className="mt-6 grid grid-cols-2 gap-2 border-t border-grey-200 pt-6 md:grid-cols-3">
              {stockCats.map((c) => (
                <span key={c.h} className="rounded-[14px] bg-grey-50 p-3 text-[13px] leading-[1.45] text-grey-500">
                  <strong className="mb-0.5 block font-semibold text-navy">{c.h}</strong>
                  {c.t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BACKUP */}
      <section id="backup" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Same-day turnovers and backup cleaners</Label>
            <H2>
              11am out, 3pm in. <A>No room for a missed clean.</A>
            </H2>
            <div className="mt-8 border-t border-grey-200">
              {backup.map((b) => (
                <p key={b.h} className="m-0 border-b border-grey-200 py-4 text-[15px] leading-[1.6] text-grey-700">
                  <strong className="text-navy">{b.h}</strong> {b.t}
                </p>
              ))}
            </div>
          </div>
          <div className="rounded-[32px] bg-white p-7 md:p-9">
            <p className="m-0 mb-6 text-[13px] font-medium text-grey-500">When a cleaner cancels · example</p>
            <ol className="relative m-0 list-none p-0">
              <span className="absolute top-2 bottom-2 left-[5px] w-0.5 bg-grey-200" aria-hidden="true" />
              {log.map((l, i) => (
                <li key={l.t} className="relative grid grid-cols-[12px_56px_minmax(0,1fr)] gap-4 pb-5 last:pb-0">
                  <span className="relative mt-1.5 size-3 rounded-full ring-4 ring-white" style={{ background: l.c }} aria-hidden="true" />
                  <span className="text-[14px] font-semibold text-navy tabular-nums">{l.t}</span>
                  <span className={cn("text-[15px] leading-[1.5]", i === log.length - 1 ? "font-semibold text-navy" : "text-grey-700")}>{l.d}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAIR FOR EVERYONE */}
      <section id="fair" className={sec}>
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <Label className="justify-center">Fair for everyone</Label>
            <h2 className="ui-h2">
              A smooth turnover shouldn’t create <A>a new problem for anyone</A>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quad.map((q) => (
              <div key={q.h} className="flex min-h-[220px] flex-col justify-between gap-6 rounded-[28px] p-7" style={{ background: q.bg, color: q.fg }}>
                <span className="text-[28px] font-bold tracking-[-0.035em]">{q.h}</span>
                <span className="text-[15px] leading-[1.55] opacity-85">{q.t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STANDARD + CHECKLIST */}
      <section id="checklist" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>The standard we check against</Label>
            <H2>
              The spots that get missed, <A>and that we look for</A>
            </H2>
            <ul className="m-0 mt-8 list-none p-0">
              {missed.map((m) => (
                <li key={m} className="flex items-center gap-4 border-b border-grey-200 py-3.5 text-[15px] text-navy">
                  <Box on />
                  {m}
                </li>
              ))}
            </ul>
            {isToolLive(checklistToolSlug) && (
              <p className="m-0 mt-6">
                <SmartLink href={checklistToolPath} className="ui-link" data-checklist-link="checklist">
                  Make one for your property (free tool)
                </SmartLink>
              </p>
            )}
            <p className="m-0 mt-5 text-[15px] leading-[1.6] text-grey-500">Airbnb also suggests a deep clean every two or three months. We schedule it and remind you when it’s due.</p>
          </div>
          <div className="rounded-[36px] bg-navy p-7 text-white md:p-10">
            <div className="mb-8 -rotate-2 rounded-[20px] bg-white p-6 text-navy shadow-[0_20px_50px_rgba(0,0,0,0.35)]" aria-hidden="true">
              <p className="m-0 mb-4 text-[13px] font-semibold text-pink">Turnover cleaning checklist</p>
              {docLines.map((d, i) => (
                <div key={d} className="flex items-center gap-3 border-b border-grey-100 py-2 text-[14px] last:border-b-0">
                  <Box on={i < 3} className="size-5 rounded-[6px]" />
                  <span className={cn(i < 3 && "text-grey-400 line-through")}>{d}</span>
                </div>
              ))}
            </div>
            <h3 className="m-0 mb-2 text-[26px] font-bold tracking-[-0.03em]">The checklist our cleaners work from, free</h3>
            <p className="m-0 mb-6 text-[15px] leading-[1.6] text-white/65">Room by room, with often-missed spots, the photo list and a printable page to tick on the day.</p>
            <MailtoForm
              ariaLabel="Get the checklist"
              subject="Send me the turnover cleaning checklist"
              className="grid gap-3"
              labelClassName="grid gap-1.5 text-[13px] font-medium text-white/80"
              fieldClassName="field rounded-[12px] border-none"
              fields={[{ name: "email", label: "Email", type: "email", required: true }]}
              submitLabel="Send me the checklist"
              submitClassName="ui-btn ui-btn-pink w-full"
            />
          </div>
        </div>
      </section>

      {/* MAINTENANCE */}
      <section id="maintenance" className="py-16 md:py-20">
        <div className="wrap">
          <div className="flex flex-wrap items-center gap-6 rounded-[28px] border border-grey-200 p-6 md:p-8">
            <span className="flex size-14 flex-none items-center justify-center rounded-[16px] bg-grey-50">
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z" fill="none" stroke="#F0595A" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="flex-[1_1_480px]">
              <h2 className="m-0 mb-1.5 text-[20px] font-semibold tracking-[-0.02em] text-navy">Maintenance issues spotted at turnover</h2>
              <p className="m-0 text-[15px] leading-[1.6] text-grey-500">
                A dripping tap, a broken blind, a stubborn stain: the cleaner reports it with a photo, and we pass it to you or your maintenance contact with a suggested fix, before the next guest
                notices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS + HONEST */}
      <section id="process" className={cn(sec, "pt-8 md:pt-10")}>
        <div className="wrap grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>How it works</Label>
            <H2>
              Up and running <A>in five steps</A>
            </H2>
            <ol className="m-0 mt-10 list-none border-t border-navy p-0">
              {steps.map((s) => (
                <li key={s.n} className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 border-b border-grey-200 py-5">
                  <span className="text-[15px] font-semibold text-pink tabular-nums">{s.n}</span>
                  <span>
                    <strong className="mb-1 block text-[17px] font-semibold text-navy">{s.h}</strong>
                    <span className="text-[15px] leading-[1.55] text-grey-500">{s.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-start rounded-[32px] bg-grey-50 p-7 md:p-9">
            <p className="m-0 mb-4 text-[15px] font-semibold text-navy">What to expect, honestly</p>
            {honest.map((h) => (
              <div key={h.b} className="border-t border-grey-200 py-4">
                <p className="m-0 mb-1 text-[16px] font-semibold text-navy">{h.b}</p>
                <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{h.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section id="proof" className={cn(sec, "pt-0 md:pt-0")}>
        <div className="wrap">
          <Label>Proof</Label>
          <H2>
            Turnover numbers, <A>with screenshots</A>
          </H2>
          <div className="mt-12 grid grid-cols-1 border-t border-navy sm:grid-cols-2 lg:grid-cols-4">
            {proof.map((p, i) => (
              <div key={p.k} className={cn("pt-7 pr-6 pb-4", i > 0 && "lg:border-l lg:border-grey-200 lg:pl-7")}>
                <p className="m-0 mb-3 text-[44px] leading-none font-bold tracking-[-0.045em] text-navy tabular-nums">{p.v}</p>
                <p className="m-0 mb-2 text-[15px] leading-[1.45] font-medium text-navy">{p.k}</p>
                <p className="m-0 text-[12px] text-grey-500">{p.e}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-6 text-[12px] text-grey-500">Real client data only, with permission. No guest belongings shown in photo examples.</p>
        </div>
      </section>

      {/* RUN PACKAGE */}
      <section id="call" className={cn(sec, "ui-dark text-center")}>
        <div className="wrap max-w-[860px]">
          <p className="m-0 mb-8 text-[64px] leading-none font-bold tracking-[-0.05em] text-white tabular-nums md:text-[96px]">
            15:00<span className="text-pink">.</span>
          </p>
          <Label className="justify-center">Included in the Run package</Label>
          <h2 className="ui-h2">{packageCta.title}</h2>
          <p className="ui-lead mx-auto mt-5 max-w-[620px]">{packageCta.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-pink">
              Book a 20-minute call
            </SmartLink>
            <a href="#checklist" className="ui-btn ui-btn-ghost-light">
              Free checklist
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap max-w-[900px]">
          <div className="mb-12 text-center">
            <Label className="justify-center">FAQ</Label>
            <h2 className="ui-h2">
              Cleaning questions <A>hosts ask</A>
            </h2>
          </div>
          <DetailsFaq items={faq} />
          <p className="m-0 mt-10 text-center text-[12px] leading-[1.7] text-grey-500">
            <strong className="text-grey-700">Sources:</strong> {sources} {reviewedBy("November 2026")}
          </p>
        </div>
      </section>
    </>
  );
}

function RailCard({ w, t, hot, align }: { w: string; t: string; hot: boolean; align: "left" | "right" }) {
  return (
    <div className={cn("inline-block max-w-[400px] text-left", align === "right" && "md:text-right")}>
      <p className={cn("m-0 mb-1.5 flex items-center gap-2 text-[13px] font-semibold", hot ? "text-pink" : "text-grey-500", align === "right" && "md:justify-end")}>
        {w}
        {hot && <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-[11px] font-semibold text-pink">Photos</span>}
      </p>
      <p className="m-0 text-[17px] leading-[1.45] font-medium tracking-[-0.01em] text-navy">{t}</p>
    </div>
  );
}
