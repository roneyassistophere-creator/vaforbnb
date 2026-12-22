"use client";

import { useMemo, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { prices, showPrice } from "@/config/pricing";
import { packages, serviceHref, services, type GoalKey, type Service } from "@/content/services";
import { cn } from "@/lib/cn";
import { Icon, SearchIcon } from "@/components/ui/Icon";
import { Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { defaultPlan, goals, hero, laterNote, packNotes, RUN_PLAN_ID } from "../content";

/** Services on offer now; coming-soon ones get a quiet note instead of a card. */
const offered = services.filter((s) => !s.comingSoon);

const quoteHref = (names: string[]) =>
  `mailto:${brand.contact.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(
    `Hi ${brand.name},\n\nPlease quote for:\n${names.map((n) => `- ${n}`).join("\n")}\n\nNumber of properties:\nWhere they are:\n`,
  )}`;

/** Hero search, goal filter, service catalogue and the sticky "your plan" bar (shared state). */
export function ServiceFinder({ breadcrumbs }: { breadcrumbs: ReactNode }) {
  const [query, setQuery] = useState("");
  const [goal, setGoal] = useState<"all" | GoalKey>("all");
  const [plan, setPlan] = useState<string[]>(defaultPlan);

  const q = query.trim().toLowerCase();
  const match = useMemo(
    () =>
      offered.filter(
        (x) =>
          (goal === "all" || x.goals.includes(goal)) &&
          (!q || `${x.name} ${x.benefit} ${x.keywords}`.toLowerCase().includes(q)),
      ),
    [goal, q],
  );

  const toggle = (id: string) => setPlan((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const runIn = plan.includes(RUN_PLAN_ID);
  const runCount = offered.filter((x) => x.pack === "run").length;
  const names = [
    ...(runIn ? ["Run package"] : []),
    ...services.filter((x) => x.pack !== "run" && plan.includes(x.id)).map((x) => x.name),
  ];
  const packsCovered = packages
    .filter((p) => (p.key === "run" ? runIn : services.some((x) => x.pack === p.key && plan.includes(x.id))))
    .map((p) => p.title);

  const planTitle =
    names.length === 0
      ? "Build your plan"
      : "Your plan: " + names.slice(0, 3).join(", ") + (names.length > 3 ? ` +${names.length - 3} more` : "");
  const planSub =
    names.length === 0
      ? "Add the Run package or a Grow or Build service and we’ll quote for exactly what you need."
      : runIn
        ? `Run covers all ${runCount} daily services, from ${showPrice(prices.run)} per property / month · lower per property as you add more`
        : `Covers: ${packsCovered.join(" + ")} · we’ll confirm the price on a call`;

  return (
    <>
      {/* HERO + FINDER */}
      <section className="pt-8 pb-16 md:pb-24">
        <div className="wrap">
          <div className="mb-12 md:mb-16">{breadcrumbs}</div>
          <div className="text-center">
            <p className="ui-eyebrow">{hero.eyebrow}</p>
            <h1 className="ui-h1 mx-auto max-w-[980px] text-[clamp(38px,5vw,66px)]">
              {hero.titleStart} <span className="ui-accent">{hero.titleAccent}</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[720px]">{hero.lead}</p>
            <div className="mx-auto mt-10 max-w-[620px]">
              <label htmlFor="service-q" className="mb-3 block text-[15px] font-semibold text-navy">
                {hero.finderLabel}
              </label>
              <div className="flex min-h-[60px] items-center gap-3 rounded-full bg-grey-50 px-6 ring-1 ring-grey-200 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-navy">
                <SearchIcon />
                <input
                  id="service-q"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={hero.finderPlaceholder}
                  className="min-h-12 min-w-0 flex-1 border-none bg-transparent text-[16px] text-navy outline-none placeholder:text-grey-400"
                />
              </div>
              <p className="mt-4 mb-0 text-[14px] text-grey-500">
                Not sure?{" "}
                <SmartLink href={brand.links.freeAudit} className="ui-link text-[14px]">
                  Get a free listing audit
                </SmartLink>{" "}
                and we’ll tell you where to start.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GOAL FILTER + CATALOG */}
      <section className="ui-grey pt-16 pb-10 md:pt-24" id="catalog">
        <div className="wrap">
          <div role="group" aria-label="Filter by goal" className="mb-4 flex flex-wrap justify-center gap-2">
            {goals.map((g) => {
              const on = goal === g.key;
              return (
                <button
                  key={g.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setGoal(g.key)}
                  className={cn(
                    "inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-5 text-[14px] font-semibold transition-colors",
                    on ? "bg-navy text-white" : "bg-white text-navy hover:bg-grey-100",
                  )}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
          <p className="m-0 mb-14 text-center text-[14px] text-grey-500" aria-live="polite">
            {match.length === offered.length
              ? `Showing all ${offered.length} services. Add the ones you need to build your plan.`
              : `Showing ${match.length} of ${offered.length} services`}
          </p>

          {packages.map((p) => {
            const items = match.filter((x) => x.pack === p.key);
            if (!items.length) return null;
            return (
              <div key={p.key} className="mb-16" id={`pack-${p.key}`}>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span
                      className="flex size-12 flex-none items-center justify-center rounded-[14px] text-[20px] font-bold"
                      style={{ background: p.bg, color: p.fg }}
                    >
                      {p.n}
                    </span>
                    <div>
                      <h2 className="m-0 text-[30px] leading-[1.1] font-bold tracking-[-0.035em] text-navy">{p.title}</h2>
                      <p className="m-0 mt-1 text-[15px] text-grey-500">{p.line}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <p className="m-0 text-[15px] text-grey-500">
                      From <span className="text-[22px] font-bold tracking-[-0.03em] text-navy">{showPrice(prices[p.key])}</span> {p.unit}
                    </p>
                    {p.key === "run" && (
                      <button
                        type="button"
                        aria-pressed={runIn}
                        onClick={() => toggle(RUN_PLAN_ID)}
                        className={cn("ui-btn ui-btn-sm min-h-[44px]", runIn ? "ui-btn-primary" : "ui-btn-secondary bg-white")}
                      >
                        {runIn ? "✓ Run package in my plan" : "+ Add the Run package"}
                      </button>
                    )}
                  </div>
                </div>
                {packNotes[p.key] && (
                  <p className="m-0 mb-6 flex items-start gap-2.5 rounded-[16px] bg-white px-5 py-4 text-[15px] leading-[1.5] text-navy">
                    <span className="mt-[7px] size-2 flex-none rounded-full bg-pink" aria-hidden="true" />
                    {packNotes[p.key]}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((s) => (
                    <ServiceCard key={s.id} s={s} inPlan={s.pack !== "run" && plan.includes(s.id)} onToggle={() => toggle(s.id)} />
                  ))}
                </div>
                {p.key === "build" && (
                  <p id="cohost" className="m-0 mt-5 scroll-mt-24 text-[13.5px] text-grey-500">
                    {laterNote}
                  </p>
                )}
              </div>
            );
          })}

          {match.length === 0 && (
            <div className="mb-16 rounded-[24px] bg-white p-12 text-center">
              <p className="m-0 mb-2 text-[21px] font-semibold tracking-[-0.02em] text-navy">No service matches “{query}”</p>
              <p className="m-0 mb-6 text-grey-500">
                Tell us what you need on a free call. If it’s part of running a short let, we can probably help.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setGoal("all");
                }}
                className="ui-btn ui-btn-secondary"
              >
                Show all services
              </button>
            </div>
          )}
        </div>
      </section>

      {/* PLAN BAR (sticky) */}
      <div className="ui-grey sticky bottom-0 z-10 pb-4">
        <div className="wrap">
          <div className="flex items-center justify-between gap-3 rounded-[22px] bg-navy py-3 pr-3 pl-3 text-white sm:gap-4 sm:py-3.5 sm:pr-3.5 sm:pl-5 shadow-[0_20px_50px_rgba(20,33,43,0.28)]">
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
              <span className="flex size-9 sm:size-10 flex-none items-center justify-center rounded-full bg-pink text-[16px] font-bold text-navy">
                {names.length}
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-[14px] font-semibold sm:text-[15px]">{planTitle}</p>
                <p className="m-0 mt-0.5 hidden truncate text-[13px] text-grey-400 sm:block">{planSub}</p>
              </div>
            </div>
            <div className="flex flex-none gap-2">
              {names.length > 0 && (
                <button type="button" onClick={() => setPlan([])} className="ui-btn ui-btn-sm ui-btn-ghost-light hidden min-h-[44px] sm:inline-flex">
                  Clear
                </button>
              )}
              <SmartLink
                href={names.length ? quoteHref(names) : brand.links.freeAudit}
                className="ui-btn ui-btn-sm ui-btn-pink min-h-[44px]"
              >
                {names.length === 0 ? "Get a free audit" : (
                  <>
                    <span className="sm:hidden">Get a quote</span>
                    <span className="hidden sm:inline">Get a quote for these</span>
                  </>
                )}
              </SmartLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ServiceCard({ s, inPlan, onToggle }: { s: Service; inPlan: boolean; onToggle: () => void }) {
  const soon = !!s.comingSoon;
  const inRun = s.pack === "run";
  return (
    <article
      id={s.id}
      className={cn(
        "flex scroll-mt-24 flex-col gap-4 rounded-[24px] bg-white p-7 transition-shadow duration-300",
        inPlan ? "shadow-[0_0_0_2px_#14212B]" : "hover:shadow-[0_18px_40px_rgba(20,33,43,0.08)]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-[14px] bg-grey-50">
          <Icon name={s.icon} color="#14212B" />
        </span>
        {s.tag && (
          <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold", soon ? "bg-grey-100 text-grey-500" : "bg-pink text-navy")}>
            {s.tag}
          </span>
        )}
      </div>
      <div>
        <h3 className="m-0 mb-1.5 text-[20px] font-semibold tracking-[-0.02em] text-navy">{s.name}</h3>
        <p className="m-0 text-[15px] leading-[1.55] text-grey-500">{s.benefit}</p>
      </div>
      <ul className="m-0 grid flex-1 list-none content-start gap-2.5 p-0">
        {s.included.map((i) => (
          <li key={i} className="flex items-start gap-2.5 text-[14px] leading-[1.45] font-medium text-navy">
            <Tick className="mt-px" />
            {i}
          </li>
        ))}
      </ul>
      <div className="flex min-h-[64px] items-center gap-4 border-t border-grey-100 pt-5">
        {inRun ? (
          <span className="flex flex-1 items-center gap-2 text-[14px] font-medium text-grey-500">
            <Tick size={16} />
            Included in the Run package
          </span>
        ) : soon ? (
          <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-sm ui-btn-secondary min-h-[44px] flex-1">
            Ask about it
          </SmartLink>
        ) : (
          <button
            type="button"
            aria-pressed={inPlan}
            onClick={onToggle}
            className={cn("ui-btn ui-btn-sm min-h-[44px] flex-1", inPlan ? "ui-btn-primary" : "ui-btn-secondary")}
          >
            {inPlan ? "✓ In my plan" : "+ Add to my plan"}
          </button>
        )}
        <SmartLink
          href={s.slug ? serviceHref(s.id) : brand.links.bookCall}
          className="ui-link text-[14px]"
          aria-label={`${s.name} details`}
        >
          Details
        </SmartLink>
      </div>
    </article>
  );
}
