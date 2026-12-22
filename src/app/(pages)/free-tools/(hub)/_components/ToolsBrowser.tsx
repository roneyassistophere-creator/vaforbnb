"use client";

import { useEffect, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Icon, SearchIcon } from "@/components/ui/Icon";
import { Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { HUB_RETURN_KEY } from "@/components/tools/ToolBackNav";
import { hero, isLive, jobFromSlug, jobOrder, jobs, launchedPhase, tools, type JobKey, type Tool } from "../content";

const NAVY = "#14212B";

/**
 * Hero search + job filter and the "All tools" grid share state, so this
 * component renders both. Anything passed as children (kits, featured tool)
 * renders between them.
 */
export function ToolsBrowser({ breadcrumbs, children }: { breadcrumbs: ReactNode; children: ReactNode }) {
  const [job, setJob] = useState<"all" | JobKey>("all");
  const [query, setQuery] = useState("");

  const q = query.toLowerCase().trim();
  const visible = tools.filter((t) => t.phase <= launchedPhase + 1);
  // The search filters; a chosen job only moves its tools to the top (the rest follow under "Explore other tools").
  const match = visible.filter((t) => !q || `${t.name} ${t.q} ${t.keywords} ${jobs[t.job].t}`.toLowerCase().includes(q));
  const order: JobKey[] = job === "all" ? [...jobOrder] : [job, ...jobOrder.filter((k) => k !== job)];
  const groups = order.filter((k) => match.some((t) => t.job === k));
  const chosenCount = job === "all" ? 0 : match.filter((t) => t.job === job).length;
  const liveCount = visible.filter((t) => isLive(t)).length;
  const filtered = job !== "all" || !!q;

  // ?job=stay-legal (e.g. from a breadcrumb) pre-selects that job; choosing a job updates the URL.
  useEffect(() => {
    try {
      sessionStorage.removeItem(HUB_RETURN_KEY);
    } catch {
      // Storage blocked: nothing to clear.
    }
    const k = jobFromSlug(new URLSearchParams(window.location.search).get("job"));
    // Read once after hydration: the server render has no URL query.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (k) setJob(k);
  }, []);
  const chooseJob = (next: "all" | JobKey) => {
    setJob(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("job");
    else url.searchParams.set("job", jobs[next].slug);
    window.history.replaceState(null, "", url);
  };
  /** From the filter buttons: choose, then take the visitor to the results. */
  const pickJob = (next: "all" | JobKey) => {
    chooseJob(next);
    if (next === "all") return;
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("all")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };
  const clearAll = () => {
    chooseJob("all");
    setQuery("");
  };

  return (
    <>
      {/* HERO */}
      <section className="pt-8 pb-20 md:pb-24">
        <div className="wrap">
          <div className="mb-12 md:mb-16">{breadcrumbs}</div>
          <div className="mx-auto max-w-[980px] text-center">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-grey-700">
              <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
              Rules and figures last checked: {brand.content.rulesLastChecked}
            </p>
            <h1 className="ui-h1 mx-auto max-w-[900px] text-[clamp(40px,5.4vw,72px)]">
              Free tools for <span className="ui-accent">UK short-let hosts</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[720px]">{hero.lead}</p>

            <label className="mx-auto mt-10 flex min-h-[64px] max-w-[640px] items-center gap-3 rounded-full bg-grey-50 px-6 ring-1 ring-grey-200 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-navy">
              <SearchIcon size={20} color={NAVY} />
              <span className="sr-only-label">Search tools</span>
              <input
                type="search"
                placeholder={hero.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && document.getElementById("all")?.scrollIntoView({ behavior: "smooth" })}
                className="min-h-14 min-w-0 flex-1 border-none bg-transparent text-[17px] text-navy outline-none placeholder:text-grey-400"
              />
            </label>

            <div role="group" aria-label="Filter by job" className="mx-auto mt-8 grid max-w-[1100px] grid-cols-2 gap-2.5 md:grid-cols-5" data-job-filter>
              {(["all", ...jobOrder] as const).map((k) => {
                const on = job === k;
                const J = k === "all" ? null : jobs[k];
                const count = k === "all" ? visible.length : visible.filter((t) => t.job === k).length;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pickJob(k)}
                    className={cn(
                      "flex min-h-[68px] cursor-pointer items-center gap-3 rounded-[20px] px-4 py-3 text-left transition-colors",
                      k === "all" && "col-span-2 md:col-span-1",
                      on ? "bg-navy text-white" : "bg-grey-50 text-navy hover:bg-grey-100",
                    )}
                    data-job={k}
                  >
                    <span className={cn("flex size-10 flex-none items-center justify-center rounded-full", on ? "bg-white/10" : "bg-white")}>
                      {J ? <Icon name={J.icon} size={19} color={on ? "#FFFFFF" : NAVY} strokeWidth={2} /> : <AllIcon color={on ? "#FFFFFF" : NAVY} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] leading-tight font-semibold">{J ? J.t : "All tools"}</span>
                      <span className={cn("block text-[12.5px]", on ? "text-grey-400" : "text-grey-500")}>{count} tools</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <ul className="m-0 mt-8 flex list-none flex-wrap justify-center gap-x-7 gap-y-3 p-0 text-[14px] font-medium text-navy">
              {hero.promises.map((p) => (
                <li key={p} className="inline-flex items-center gap-2">
                  <Tick size={16} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Kits and the featured tool show with the full list; while filtering, results come straight after the filter. */}
      {!filtered && children}

      {/* ALL TOOLS */}
      <section id="all" className={cn("ui-section ui-grey scroll-mt-4", filtered && "pt-14 md:pt-16")}>
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="ui-eyebrow">{filtered ? "Showing" : "All tools"}</p>
              <h2 className="ui-h2">
                {job !== "all" ? (
                  <>
                    {jobs[job].t} <span className="ui-accent">tools</span>
                  </>
                ) : q ? (
                  <>
                    Tools matching <span className="ui-accent">“{query.trim()}”</span>
                  </>
                ) : (
                  <>
                    Every tool, <span className="ui-accent">by what you need</span>
                  </>
                )}
              </h2>
              <p className="m-0 mt-4 text-[15px] text-grey-500" aria-live="polite">
                {job !== "all"
                  ? `${chosenCount} ${jobs[job].t} tools first · ${match.length - chosenCount} more tools below`
                  : `${match.length} of ${visible.length} tools shown · ${liveCount} live now`}
              </p>
            </div>
            {filtered && (
              <button type="button" onClick={clearAll} className="ui-btn ui-btn-secondary ui-btn-sm bg-white" data-show-all>
                Show all tools
              </button>
            )}
          </div>

          {groups.map((k, i) => {
            const J = jobs[k];
            const chosen = job !== "all" && k === job;
            const firstOther = job !== "all" && i === (groups[0] === job ? 1 : 0);
            return (
              <div key={k} data-group={job === "all" ? k : chosen ? "chosen" : "other"}>
                {firstOther && (
                  <div className="mt-16 mb-10 flex items-center gap-5 md:mt-20" data-other-tools>
                    <span className="h-px flex-1 bg-grey-200" />
                    <p className="m-0 text-center">
                      <span className="block text-[13px] font-medium text-grey-500">Looking for something else?</span>
                      <span className="block text-[22px] font-semibold tracking-[-0.02em] text-navy">Explore other tools</span>
                    </p>
                    <span className="h-px flex-1 bg-grey-200" />
                  </div>
                )}
                <div className={cn(i > 0 && !firstOther && "mt-12")}>
                  <div className={cn("mb-5 flex flex-wrap items-center gap-3", chosen && "sr-only")}>
                    <span className="flex size-10 items-center justify-center rounded-full bg-navy">
                      <Icon name={J.icon} size={18} color="#FFFFFF" strokeWidth={2} />
                    </span>
                    <h3 className="ui-h3 text-[22px]">{J.t}</h3>
                    <span className="text-[14px] text-grey-500">{J.sub}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {match
                      .filter((t) => t.job === k)
                      .map((t) => (
                        <ToolCard key={t.id} t={t} />
                      ))}
                  </div>
                </div>
              </div>
            );
          })}

          {match.length === 0 && (
            <div className="rounded-[28px] bg-white p-12 text-center">
              <p className="m-0 mb-2 text-[19px] font-semibold text-navy">No tools match “{query}”</p>
              <p className="m-0 mb-6 text-grey-500">Try another word, or suggest the tool you need below.</p>
              <button type="button" onClick={clearAll} className="ui-btn ui-btn-secondary">
                Clear search
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Four squares: "All tools". */
function AllIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </svg>
  );
}

function ToolCard({ t }: { t: Tool }) {
  // Only tools set live in the catalogue show as Free and link to their page.
  const live = isLive(t);

  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          {t.badge && <span className="rounded-full bg-pink px-2.5 py-0.5 text-[12px] font-semibold text-navy">{t.badge}</span>}
          <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-semibold", live ? "bg-grey-100 text-navy" : "bg-grey-50 text-grey-500")}>
            {live ? "Free" : "Coming soon"}
          </span>
        </span>
        {live && (
          <span className="text-[18px] leading-none text-pink transition-transform group-hover:translate-x-0.5" aria-hidden="true">
            ›
          </span>
        )}
      </div>
      <div className="flex-1">
        <p className="m-0 mb-1.5 text-[18px] leading-[1.3] font-semibold tracking-[-0.02em]" data-tool-name>
          {t.name}
        </p>
        <p className="m-0 text-[14.5px] leading-normal text-grey-500">{t.q}</p>
      </div>
      <p className="m-0 border-t border-grey-100 pt-4 text-[13px] text-grey-500">
        {t.mins} min <span className="mx-1.5 text-grey-300">·</span> {t.out} <span className="mx-1.5 text-grey-300">·</span> {t.nations}
      </p>
    </>
  );

  const cls = cn(
    "group box-border flex flex-col sm:min-h-[208px] gap-4 rounded-[24px] bg-white p-6 text-navy no-underline transition-shadow",
    live ? "hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)]" : "opacity-60",
  );

  return live ? (
    <SmartLink
      id={t.id}
      href={t.href!}
      className={cls}
      onClick={() => {
        try {
          sessionStorage.setItem(HUB_RETURN_KEY, JSON.stringify({ to: t.href }));
        } catch {
          // Private mode: the back link still opens the hub.
        }
      }}
    >
      {body}
    </SmartLink>
  ) : (
    <article id={t.id} className={cls}>
      {body}
    </article>
  );
}
