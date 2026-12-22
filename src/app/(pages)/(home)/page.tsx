import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { anchors, routes } from "@/config/navigation";
import { prices, showPrice } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { Faq } from "@/components/ui/Faq";
import { Icon, SearchIcon } from "@/components/ui/Icon";
import { Cross, Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { PackageExplorer } from "./_components/PackageExplorer";
import { PainPicker } from "./_components/PainPicker";
import { WhoTabs } from "./_components/WhoTabs";
import {
  aiScorerHref,
  aiSearch,
  results,
  stories,
  compare,
  faq,
  finalCta,
  freebies,
  hero,
  outcomes,
  priceCards,
  promises,
  steps,
  today,
} from "./content";

/**
 * Homepage, in the site design system (globals.css `ui-` classes): white and
 * light-grey sections, navy text and buttons, pink for key words and accents.
 */

/** A centred section heading: eyebrow, title, optional lead. */
function SectionHead({ eyebrow, children, lead, className }: { eyebrow: string; children: ReactNode; lead?: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto mb-14 max-w-[820px] text-center md:mb-16", className)}>
      <p className="ui-eyebrow">{eyebrow}</p>
      <h2 className="ui-h2">{children}</h2>
      {lead && <p className="ui-lead mx-auto mt-5 max-w-[640px]">{lead}</p>}
    </div>
  );
}

export default function HomePage() {
  const [ctaFirst, ...ctaRest] = finalCta.title.split(". ");
  return (
    <>
      {/* 1 HERO */}
      <section className="overflow-hidden pt-16 md:pt-24">
        <div className="wrap text-center">
          <p className="ui-eyebrow">{hero.eyebrow}</p>
          <h1 className="ui-h1 mx-auto max-w-[1000px] text-[clamp(40px,5.4vw,70px)]">
            {hero.titleStart} <span className="ui-accent">{hero.titleEm}</span> {hero.titleEnd}
          </h1>
          <p className="ui-lead mx-auto mt-7 max-w-[720px]">{hero.lead}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-primary">
              {hero.primaryCta}
            </SmartLink>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
              {hero.secondaryCta}
            </SmartLink>
          </div>
          <ul className="m-0 mt-9 flex list-none flex-wrap justify-center gap-x-7 gap-y-3 p-0 text-[15px] font-medium text-grey-500">
            {hero.trust.map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <Tick size={18} />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* The day, as a product shot */}
        <div className="wrap mt-16 md:mt-20">
          <div className="rounded-t-[36px] bg-grey-50 px-4 pt-10 md:px-16 md:pt-16">
            <div className="mx-auto max-w-[660px] rounded-t-[26px] bg-white p-6 shadow-[0_-1px_0_rgba(20,33,43,0.04),0_30px_80px_rgba(20,33,43,0.10)] md:p-8">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-[13px] font-semibold text-grey-500">{today.label}</p>
                  <p className="m-0 mt-1 text-[28px] font-bold tracking-[-0.03em] text-navy">{today.day}</p>
                </div>
                <span className="ui-tag mt-1">
                  <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
                  {today.status}
                </span>
              </div>
              <ul className="m-0 list-none p-0">
                {today.items.map((d, i) => (
                  <li key={d.time} className={cn("flex items-center gap-4 py-3.5", i < today.items.length - 1 && "border-b border-grey-100")}>
                    <span className="w-[46px] flex-none text-[13px] font-medium text-grey-500 tabular-nums">{d.time}</span>
                    <span className="flex-1 text-left text-[15px] font-medium tracking-[-0.01em] text-navy">{d.text}</span>
                    <span className={cn("flex-none rounded-full px-2.5 py-1 text-xs font-semibold", d.tone === "ok" ? "bg-grey-100 text-navy" : "bg-white text-grey-500 ring-1 ring-grey-200")}>
                      {d.status}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between gap-3 rounded-[16px] bg-navy px-5 py-4">
                <span className="text-left text-[15px] font-medium text-white">{today.pending}</span>
                <span className="flex-none text-sm font-semibold text-pink">Review ›</span>
              </div>
            </div>
          </div>
        </div>
        <p className="wrap mt-4 mb-0 text-center text-[13px] text-grey-500">{today.note}</p>
      </section>

      {/* 2 SOUND FAMILIAR */}
      <section className="ui-section">
        <div className="wrap">
          <PainPicker />
        </div>
      </section>

      {/* 3 OUTCOMES */}
      <section className="ui-section ui-grey">
        <div className="wrap">
          <SectionHead eyebrow="What changes when we join" lead="Not a list of tasks. These are the results hosts hire us for.">
            What you <span className="ui-accent">get back</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {outcomes.map((o, i) => {
              const dark = i === outcomes.length - 1;
              return (
                <div key={o.h} className={cn("flex min-h-[250px] flex-col rounded-[24px] p-7", dark ? "ui-dark" : "bg-white")}>
                  <span className={cn("mb-5 text-[13px] font-semibold tabular-nums", dark ? "text-pink" : "text-grey-400")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="ui-h3 mb-2.5">{o.h}</h3>
                  <p className={cn("m-0 mb-6 flex-1 text-[15px] leading-[1.55]", dark ? "text-grey-400" : "text-grey-500")}>{o.t}</p>
                  <SmartLink href={o.href} className="ui-link text-[15px]">
                    {o.l}
                  </SmartLink>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 HOW IT WORKS */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="How it works">
            Up and running in <span className="ui-accent">three simple steps</span>
          </SectionHead>
          <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="ui-card flex flex-col p-8 md:p-9">
                <div className="mb-8 flex items-baseline justify-between gap-3">
                  <span className="text-[56px] leading-none font-bold tracking-[-0.05em] text-pink">{s.n}</span>
                  <span className="text-sm font-semibold text-grey-500">{s.when}</span>
                </div>
                <h3 className="ui-h3 mb-3">{s.h}</h3>
                <p className="m-0 mb-6 text-[15px] leading-[1.6] text-grey-500">{s.t}</p>
                <ul className="m-0 mt-auto grid list-none gap-2.5 p-0">
                  {s.pts.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px] font-medium text-navy">
                      <Tick size={18} />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
              Book a 20-minute call
            </SmartLink>
          </div>
        </div>
      </section>

      {/* 5 SERVICES */}
      <section className="ui-section ui-grey" id="services">
        <div className="wrap">
          <PackageExplorer />
        </div>
      </section>

      {/* 6 WHY A TEAM */}
      <section className="ui-section ui-dark">
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div>
            <p className="ui-eyebrow">Why a team, not one VA</p>
            <h2 className="ui-h2">
              No single point of <span className="ui-accent">failure</span>
            </h2>
            <p className="ui-lead mt-6 mb-9">
              Hiring one freelance VA works until they’re ill, on holiday, overloaded or gone. With {brand.name} you get
              a trained Airbnb virtual assistant team that follows the same written processes, so your guests get the
              same standard every day.
            </p>
            <SmartLink href={anchors.servicesHowWeWork} className="ui-btn ui-btn-pink">
              How our team works
            </SmartLink>
          </div>
          <div className="overflow-hidden rounded-[24px] bg-white text-navy">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12.5px] leading-[1.4] sm:min-w-[540px] md:text-sm">
                <thead>
                  <tr>
                    <th className="px-3 pt-6 pb-4 text-left sm:px-5">
                      <span className="sr-only-label">Feature</span>
                    </th>
                    <th className="px-2 pt-6 pb-4 text-left font-semibold text-grey-500 sm:px-3">{compare.columns[0]}</th>
                    <th className="bg-grey-50 px-2.5 pt-6 pb-4 text-left font-bold text-navy sm:px-4">
                      <span className="mb-2 block h-[3px] w-6 rounded-full bg-pink" aria-hidden="true" />
                      {compare.columns[1]}
                    </th>
                    <th className="px-2 pt-6 pb-4 text-left font-semibold text-grey-500 sm:px-3">{compare.columns[2]}</th>
                  </tr>
                </thead>
                <tbody>
                  {compare.rows.map(([k, a, b, c]) => (
                    <tr key={k} className="border-t border-grey-100">
                      <th scope="row" className="px-3 py-4 text-left font-semibold sm:px-5">
                        {k}
                      </th>
                      <td className="px-2 py-4 text-grey-500 sm:px-3">{a}</td>
                      <td className="bg-grey-50 px-2.5 py-4 font-semibold sm:px-4">{b}</td>
                      <td className="px-2 py-4 text-grey-500 sm:px-3">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0 border-t border-grey-100 px-5 py-3.5 text-xs text-grey-500">{compare.note}</p>
          </div>
        </div>
      </section>

      {/* 7 WHO WE HELP */}
      <section className="ui-section" id="who">
        <div className="wrap">
          <SectionHead eyebrow="Who we help" className="mb-10 md:mb-12">
            Built for UK hosts <span className="ui-accent">at every stage</span>
          </SectionHead>
          <WhoTabs />
        </div>
      </section>

      {/* 8 RESULTS */}
      <section className="ui-section ui-grey" id="results">
        <div className="wrap">
          <SectionHead eyebrow="Results" className="mb-12">
            Real hosts, <span className="ui-accent">real standards</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {results.stats.map((r) => (
              <div key={r.t} className="ui-card p-8">
                <p className="m-0 text-[52px] leading-none font-bold tracking-[-0.05em] text-navy">{r.big}</p>
                <p className="m-0 mt-3 text-[17px] font-semibold tracking-[-0.015em] text-navy">{r.t}</p>
                <p className="m-0 mt-2 text-[15px] leading-[1.55] text-grey-500">{r.s}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="ui-dark rounded-[24px] p-8 md:p-10">
              <p className="m-0 text-[13px] font-semibold text-grey-400">{results.standards.eyebrow}</p>
              <h3 className="m-0 mt-2 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-white">{results.standards.title}</h3>
              <p className="m-0 mt-3 max-w-[52ch] text-[15px] leading-[1.6] text-grey-400">{results.standards.lead}</p>
              <ul className="m-0 mt-8 grid list-none gap-0 p-0">
                {results.standards.rows.map((r) => (
                  <li key={r.k} className="grid grid-cols-[84px_minmax(0,1fr)] gap-4 border-t border-white/10 py-5 md:grid-cols-[104px_minmax(0,1fr)]">
                    <span className="text-[30px] leading-none font-bold tracking-[-0.04em] text-pink md:text-[34px]">{r.k}</span>
                    <span>
                      <span className="block text-[16px] font-semibold text-white">{r.t}</span>
                      <span className="mt-1 block text-[14.5px] leading-[1.55] text-grey-400">{r.s}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2 border-t border-white/10 pt-5 text-[12.5px] leading-[1.6] text-grey-400">
                <a href={results.standards.source.href} className="text-grey-400 underline underline-offset-2 hover:text-white" rel="noopener noreferrer" target="_blank">
                  {results.standards.source.label}
                </a>
                . {results.standards.note}
              </p>
            </div>
            <div className="flex flex-col rounded-[24px] bg-white p-8 md:p-10">
              <p className="m-0 text-[13px] font-semibold text-grey-500">{results.story.eyebrow}</p>
              <h3 className="m-0 mt-2 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-navy">{results.story.title}</h3>
              <p className="m-0 mt-3 text-[16px] leading-[1.65] text-grey-500">{results.story.text}</p>
              <p className="m-0 mt-4 text-[15px] font-semibold text-navy">
                {brand.team.founder.name}, {brand.team.founder.role}
              </p>
              <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3 pt-8">
                <SmartLink href={routes.about} className="ui-link">
                  {results.story.cta}
                </SmartLink>
                <SmartLink href={routes.whoWeHelp} className="ui-link">
                  See who we help
                </SmartLink>
              </div>
            </div>
          </div>
          {stories.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {stories.map((c) => (
                <figure key={c.who} className="m-0 flex flex-col rounded-[24px] bg-white p-8">
                  <blockquote className="m-0 flex-1 text-[17px] leading-[1.6] text-navy">“{c.quote}”</blockquote>
                  <figcaption className="mt-6 border-t border-grey-100 pt-4 text-[13px] text-grey-500">
                    <span className="font-semibold text-navy">{c.who}</span> · {c.what}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9 AI SEARCH */}
      <section className="ui-section">
        <div className="wrap">
          <div className="ui-dark grid grid-cols-1 items-center gap-12 rounded-[36px] p-8 md:p-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:p-16">
            <div>
              <span className="mb-6 inline-block rounded-full bg-pink px-3 py-1.5 text-xs font-semibold text-navy">{aiSearch.badge}</span>
              <h2 className="ui-h2">
                {aiSearch.title} <span className="ui-accent">{aiSearch.titleEm}</span>
              </h2>
              <p className="ui-lead mt-6 mb-9">{aiSearch.lead}</p>
              <div className="flex flex-wrap gap-3">
                <SmartLink href={aiScorerHref} className="ui-btn ui-btn-pink">
                  Check my AI readiness
                </SmartLink>
                <SmartLink href={anchors.service("listing")} className="ui-btn ui-btn-ghost-light">
                  About listing optimisation
                </SmartLink>
              </div>
              <p className="mt-6 mb-0 text-xs text-grey-400">{aiSearch.source}</p>
            </div>
            <div className="rounded-[24px] bg-white p-5 text-navy md:p-6">
              <div className="mb-4 flex items-center gap-2.5 rounded-full border border-grey-200 px-4 py-3.5 text-[15px] text-navy">
                <SearchIcon color="#14212B" />
                {aiSearch.query}
              </div>
              <div className="grid gap-2">
                {aiSearch.facts.map((f) => (
                  <div key={f.t} className="flex items-center justify-between gap-3 rounded-[14px] bg-grey-50 px-4 py-3.5 text-sm">
                    <span className="font-medium">{f.t}</span>
                    <span className={cn("inline-flex flex-none items-center gap-1.5 font-semibold", f.good ? "text-navy" : "text-grey-500")}>
                      {f.good ? <Tick size={16} /> : <span className="size-2 rounded-full bg-pink" aria-hidden="true" />}
                      {f.s}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 mb-0 text-xs text-grey-500">{aiSearch.note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 10 FREE TOOLS */}
      <section className="ui-section ui-grey" id="free">
        <div className="wrap">
          <SectionHead eyebrow="Free tools and guides" className="mb-12">
            Free help for UK hosts, <span className="ui-accent">with or without us</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {freebies.map((f) => (
              <SmartLink
                key={f.t}
                href={f.href}
                className="group flex items-start gap-4 rounded-[24px] bg-white p-6 text-navy no-underline transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:text-navy hover:shadow-[0_18px_40px_rgba(20,33,43,0.08)]"
              >
                <span className="flex size-12 flex-none items-center justify-center rounded-[14px] bg-grey-50">
                  <Icon name={f.icon} color="#14212B" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-grey-400">{f.tag}</span>
                  <span className="mb-1.5 block text-[17px] font-semibold tracking-[-0.015em]">{f.t}</span>
                  <span className="block text-[15px] leading-[1.5] text-grey-500">{f.s}</span>
                </span>
              </SmartLink>
            ))}
          </div>
          <div className="mt-12 text-center">
            <SmartLink href={routes.freeTools} className="ui-btn ui-btn-secondary">
              See all {brand.stats.freeToolsCount} free tools
            </SmartLink>
          </div>
        </div>
      </section>

      {/* 11 PROMISES */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="Our promises">
            What you can count on, <span className="ui-accent">and what we’ll never do</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="ui-card p-8 md:p-10">
              <p className="m-0 mb-6 text-[13px] font-semibold text-grey-500">We always</p>
              <ul className="m-0 grid list-none gap-5 p-0">
                {promises.map(([y]) => (
                  <li key={y} className="flex items-start gap-3.5">
                    <Tick size={22} className="mt-px" />
                    <span className="text-[16px] leading-normal font-medium tracking-[-0.01em] text-navy">{y}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ui-card p-8 md:p-10">
              <p className="m-0 mb-6 text-[13px] font-semibold text-grey-500">We never</p>
              <ul className="m-0 grid list-none gap-5 p-0">
                {promises.map(([, n]) => (
                  <li key={n} className="flex items-start gap-3.5">
                    <Cross size={22} className="mt-px" />
                    <span className="text-[16px] leading-normal text-grey-500">
                      <span className="sr-only-label">We never: </span>
                      {n}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 12 PRICING */}
      <section className="ui-section ui-grey" id="pricing">
        <div className="wrap">
          <SectionHead eyebrow="Simple pricing" lead="A simple monthly fee, not a commission on your bookings. Start with a free audit.">
            Clear monthly packages, <span className="ui-accent">no surprises</span>
          </SectionHead>
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            {priceCards.map((p) => (
              <div key={p.t} className={cn("flex flex-col rounded-[28px] p-8 md:p-9", p.popular ? "ui-dark" : "bg-white text-navy")}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="ui-h3 text-[28px] font-bold tracking-[-0.035em]">{p.t}</h3>
                  {p.popular && <span className="rounded-full bg-pink px-3 py-1 text-xs font-semibold text-navy">Most hosts start here</span>}
                </div>
                <p className={cn("m-0 mb-7 text-[15px] leading-[1.55] md:min-h-[46px]", p.popular ? "text-grey-400" : "text-grey-500")}>{p.who}</p>
                <p className="m-0 mb-7">
                  <span className={cn("block text-sm", p.popular ? "text-grey-400" : "text-grey-500")}>From</span>
                  <span className="block text-[38px] font-bold leading-[1.15] tracking-[-0.04em]">{showPrice(prices[p.key])}</span>
                  <span className={cn("block min-h-5 text-sm", p.popular ? "text-grey-400" : "text-grey-500")}>{p.unit || "\u00a0"}</span>
                </p>
                <ul className={cn("m-0 mb-8 grid flex-1 list-none content-start gap-3 border-t p-0 pt-7", p.popular ? "border-white/15" : "border-grey-100")}>
                  {p.inc.map((i) => (
                    <li key={i} className="flex items-center gap-3 text-[15px] font-medium">
                      <span className="size-1.5 flex-none rounded-full bg-pink" />
                      {i}
                    </li>
                  ))}
                </ul>
                <SmartLink href={p.href} className={cn("ui-btn w-full", p.popular ? "ui-btn-pink" : "ui-btn-secondary")}>
                  {p.cta}
                </SmartLink>
              </div>
            ))}
          </div>
          <p className="mt-10 mb-0 text-center text-[15px] text-grey-500">
            If we’re not the right fit, we’ll tell you, and you keep the audit.{" "}
            <SmartLink href={routes.pricing} className="ui-link text-[15px]">
              See full pricing
            </SmartLink>
          </p>
        </div>
      </section>

      {/* 13 FAQ */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky lg:top-8">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions hosts ask about <span className="ui-accent">Airbnb VAs</span>
            </h2>
            <p className="ui-lead mt-5 mb-8">Can’t see yours? Ask us on a free 20-minute call.</p>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
              Book a call
            </SmartLink>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>

      {/* 14 FINAL CTA */}
      <section className="ui-section ui-grey">
        <div className="wrap text-center">
          <h2 className="ui-h2 mx-auto max-w-[900px] text-[clamp(36px,5vw,64px)]">
            {ctaFirst}
            {ctaRest.length > 0 && (
              <>
                .{" "}
                <span className="ui-accent">{ctaRest.join(". ")}</span>
              </>
            )}
          </h2>
          <p className="ui-lead mx-auto mt-6 mb-10 max-w-[600px]">{finalCta.text}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-primary">
              Get a free listing audit
            </SmartLink>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
              Book a 20-minute call
            </SmartLink>
          </div>
          <p className="mt-8 mb-0 text-sm font-medium text-grey-500">{finalCta.footnote}</p>
        </div>
      </section>
    </>
  );
}
