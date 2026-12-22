"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SearchIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { trackResource } from "@/lib/resources/analytics";
import { applyFilters, cardCounts, cardMatches, filterHref, filterQuery, parseFilters, type CardData, type Filters } from "@/lib/resources/logic";
import { formatOrder, formats, jobOrder, jobPath, jobs, type JobKey } from "@/lib/resources/types";
import { LineIcon, ResourceCard } from "./Cards";
import { formatIcon } from "@/components/layout/ResourcesMenu";

type Props = {
  cards: CardData[];
  hero: ReactNode;
  searchPlaceholder: string;
  /** Job pages start (and stay) on their job. */
  fixedJob?: JobKey;
  /** Shown between the filters and the grid when nothing is filtered (packs, featured). */
  children?: ReactNode;
};

/** Search + job and format filters + the resource shelf. Filters combine and are kept in the URL (?job=…&format=…). */
export function HubBrowser({ cards, hero, searchPlaceholder, fixedJob, children }: Props) {
  const [f, setF] = useState<Filters>({ job: fixedJob ?? null, format: null });
  const [q, setQ] = useState("");
  const searched = useRef(false);

  useEffect(() => {
    const p = parseFilters(window.location.search);
    // Read once after hydration: the server render has no URL query.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p.job || p.format) setF({ job: fixedJob ?? p.job, format: p.format });
  }, [fixedJob]);

  const choose = (next: Filters) => {
    setF(next);
    trackResource("filter_used", { job: next.job ? jobs[next.job].slug : "all", format: next.format ?? "all" });
    const url = new URL(window.location.href);
    url.search = filterQuery(fixedJob ? { ...next, job: null } : next);
    window.history.replaceState(null, "", url);
  };
  /** Job buttons: choose, then take the visitor to the results. */
  const pickJob = (job: JobKey | null) => {
    choose({ ...f, job });
    if (!job) return;
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("all")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };
  const clear = () => {
    setQ("");
    choose({ job: fixedJob ?? null, format: null });
  };

  const matching = cards.filter((c) => cardMatches(c, q));
  const shown = applyFilters(matching, f);
  const counts = cardCounts(cards, f, q);
  const filtered = !!q.trim() || !!f.format || (!fixedJob && !!f.job);
  const grouped = !fixedJob && !f.job && !q.trim();
  // A chosen job shows its resources first, then the other jobs' (same format filter) under "Explore other resources".
  const others = !fixedJob && f.job && !q.trim() ? applyFilters(matching, { job: null, format: f.format }).filter((c) => c.job !== f.job) : [];

  const chip = (on: boolean) =>
    cn(
      "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold no-underline transition-colors",
      on ? "bg-navy text-white hover:text-white" : "bg-grey-50 text-navy ring-1 ring-grey-200 hover:bg-grey-100 hover:text-navy",
    );

  return (
    <>
      <section className="bg-white pt-8 pb-10 md:pb-12">
        <div className="wrap">
          {hero}
          <form role="search" className="mx-auto mt-10 max-w-[640px]" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="res-search" className="sr-only">
              Search free resources
            </label>
            <div className="flex min-h-[64px] items-center gap-3 rounded-full bg-grey-50 px-6 ring-1 ring-grey-200 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-navy">
              <SearchIcon size={20} color="#14212B" />
              <input
                id="res-search"
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  if (!searched.current && e.target.value.trim()) {
                    searched.current = true;
                    trackResource("search_used");
                  }
                }}
                placeholder={searchPlaceholder}
                className="min-h-12 min-w-0 flex-1 border-0 bg-transparent text-[17px] text-navy outline-none placeholder:text-grey-400"
                data-search
              />
              {q && (
                <button type="button" onClick={() => setQ("")} className="min-h-11 cursor-pointer border-0 bg-transparent px-2 text-sm font-semibold text-navy">
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="bg-white pb-14 md:pb-16" aria-label="Filters">
        <div className="wrap grid justify-items-center gap-3 text-center">
          {!fixedJob && (
            <div className="flex flex-wrap justify-center gap-2" data-job-filters>
              <a href={filterHref({ job: null, format: f.format })} onClick={(e) => (e.preventDefault(), pickJob(null))} className={chip(!f.job)} aria-current={!f.job ? "true" : undefined} data-job-filter="all">
                All resources <span className={!f.job ? "text-grey-400" : "text-grey-500"}>{counts.job.all}</span>
              </a>
              {jobOrder.map((k) => (
                <a key={k} href={filterHref({ job: k, format: f.format })} onClick={(e) => (e.preventDefault(), pickJob(k))} className={chip(f.job === k)} aria-current={f.job === k ? "true" : undefined} data-job-filter={jobs[k].slug}>
                  <span className="size-2 rounded-full" style={{ background: f.job === k ? "#fff" : jobs[k].c }} />
                  {jobs[k].t} <span className={f.job === k ? "text-grey-400" : "text-grey-500"}>{counts.job[k]}</span>
                </a>
              ))}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2" data-format-filters>
            <span className="flex min-h-11 items-center pr-1 text-[13px] font-medium text-grey-500">Format:</span>
            {formatOrder.map((k) => (
              <a
                key={k}
                href={filterHref({ job: fixedJob ? null : f.job, format: f.format === k ? null : k }).replace("/free-resources", fixedJob ? jobPath(fixedJob) : "/free-resources")}
                onClick={(e) => (e.preventDefault(), choose({ ...f, format: f.format === k ? null : k }))}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium no-underline transition-colors",
                  f.format === k ? "bg-navy text-white hover:text-white" : "bg-white text-navy ring-1 ring-grey-200 hover:ring-navy hover:text-navy",
                )}
                aria-current={f.format === k ? "true" : undefined}
                data-format-filter={k}
              >
                <LineIcon name={formatIcon[k]} size={14} />
                {formats[k].label} <span className={f.format === k ? "text-grey-400" : "text-grey-500"}>{counts.format[k]}</span>
              </a>
            ))}
            {filtered && (
              <button type="button" onClick={clear} className="min-h-11 cursor-pointer border-0 bg-transparent px-3 text-[13px] font-semibold text-navy underline underline-offset-2" data-clear>
                Clear filters
              </button>
            )}
          </div>
          <p className="m-0 text-[13px] text-grey-500" aria-live="polite" data-result-count>
            {shown.length} {shown.length === 1 ? "resource" : "resources"}
            {filtered ? " match" : ""}
          </p>
        </div>
      </section>

      {!filtered && children}

      <section className="ui-section ui-grey scroll-mt-4" id="all" aria-label="Resources">
        <div className="wrap">
          {!fixedJob && f.job && !q.trim() && (
            <div className="mb-10">
              <p className="ui-eyebrow">Showing</p>
              <h2 className="ui-h2">
                {jobs[f.job].t} <span className="ui-accent">resources</span>
              </h2>
            </div>
          )}
          {shown.length === 0 ? (
            <div className="rounded-[28px] bg-white p-10 text-center md:p-12" data-empty>
              <p className="m-0 text-[19px] font-semibold text-navy">{q.trim() ? `No resources match '${q.trim()}'. Try another word, or request a resource below.` : "No resources match these filters yet. Try another filter, or request a resource below."}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" className="ui-btn ui-btn-secondary bg-white" onClick={clear}>
                  Clear search and filters
                </button>
                <a href="#request" className="ui-btn ui-btn-primary">
                  Request a resource
                </a>
              </div>
            </div>
          ) : grouped ? (
            <div className="grid gap-16">
              {jobOrder
                .filter((k) => shown.some((c) => c.job === k))
                .map((k) => (
                  <Shelf key={k} job={k} cards={shown.filter((c) => c.job === k)} />
                ))}
            </div>
          ) : (
            <Grid cards={shown} />
          )}

          {others.length > 0 && (
            <>
              <div className="mt-16 mb-10 flex items-center gap-5 md:mt-20" data-other-resources>
                <span className="h-px flex-1 bg-grey-200" />
                <p className="m-0 text-center">
                  <span className="block text-[13px] font-medium text-grey-500">Looking for something else?</span>
                  <span className="block text-[22px] font-semibold tracking-[-0.02em] text-navy">Explore other resources</span>
                </p>
                <span className="h-px flex-1 bg-grey-200" />
              </div>
              <div className="grid gap-16">
                {jobOrder
                  .filter((k) => others.some((c) => c.job === k))
                  .map((k) => (
                    <Shelf key={k} job={k} cards={others.filter((c) => c.job === k)} />
                  ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function Shelf({ job, cards }: { job: JobKey; cards: CardData[] }) {
  return (
    <section aria-labelledby={`shelf-${job}`} data-shelf={job}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 id={`shelf-${job}`} className="m-0 flex items-center gap-3 text-[24px] font-semibold tracking-[-0.03em] text-navy">
          <span className="size-2.5 rounded-full" style={{ background: jobs[job].c }} aria-hidden="true" />
          {jobs[job].t} <span className="text-[15px] font-medium text-grey-500">{cards.length}</span>
        </h2>
        <Link href={jobPath(job)} className="flex min-h-11 items-center text-[14px] font-semibold text-navy no-underline hover:underline">
          See all {jobs[job].t.toLowerCase()} resources <span className="ml-1 text-pink">›</span>
        </Link>
      </div>
      <Grid cards={cards} />
    </section>
  );
}

const Grid = ({ cards }: { cards: CardData[] }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4" data-grid>
    {cards.map((c, i) => (
      <ResourceCard key={c.slug} card={c} eager={i < 4} />
    ))}
  </div>
);
