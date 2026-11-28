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
  const clear = () => {
    setQ("");
    choose({ job: fixedJob ?? null, format: null });
  };

  const matching = cards.filter((c) => cardMatches(c, q));
  const shown = applyFilters(matching, f);
  const counts = cardCounts(cards, f, q);
  const filtered = !!q.trim() || !!f.format || (!fixedJob && !!f.job);
  const grouped = !fixedJob && !f.job && !q.trim();

  const chip = (on: boolean) =>
    cn("inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[14px] font-bold no-underline", on ? "border-ink bg-ink text-white hover:text-white" : "border-sand-border bg-white text-ink hover:border-ink hover:text-ink");

  return (
    <>
      <section className="border-b border-sand-line bg-sand">
        <div className="wrap pt-10 pb-8 md:pt-14">
          {hero}
          <form role="search" className="mt-6 max-w-[720px]" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="res-search" className="sr-only">
              Search free resources
            </label>
            <div className="flex min-h-14 items-center gap-3 rounded-[16px] border-2 border-ink bg-white px-4 shadow-[0_6px_0_#14212b]">
              <SearchIcon size={20} />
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
                className="min-h-12 min-w-0 flex-1 border-0 bg-transparent text-[16px] font-semibold outline-none"
                data-search
              />
              {q && (
                <button type="button" onClick={() => setQ("")} className="min-h-11 cursor-pointer border-0 bg-transparent px-2 text-sm font-bold text-brand">
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="border-b border-sand-line bg-sand/70" aria-label="Filters">
        <div className="wrap grid gap-3 py-5">
          {!fixedJob && (
            <div className="flex flex-wrap gap-2" data-job-filters>
              <a href={filterHref({ job: null, format: f.format })} onClick={(e) => (e.preventDefault(), choose({ ...f, job: null }))} className={chip(!f.job)} aria-current={!f.job ? "true" : undefined} data-job-filter="all">
                All <span className="opacity-70">{counts.job.all}</span>
              </a>
              {jobOrder.map((k) => (
                <a key={k} href={filterHref({ job: k, format: f.format })} onClick={(e) => (e.preventDefault(), choose({ ...f, job: k }))} className={chip(f.job === k)} aria-current={f.job === k ? "true" : undefined} data-job-filter={jobs[k].slug}>
                  <span className="size-2 rounded-full" style={{ background: f.job === k ? "#fff" : jobs[k].c }} />
                  {jobs[k].t} <span className="opacity-70">{counts.job[k]}</span>
                </a>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2" data-format-filters>
            {formatOrder.map((k) => (
              <a
                key={k}
                href={filterHref({ job: fixedJob ? null : f.job, format: f.format === k ? null : k }).replace("/free-resources", fixedJob ? jobPath(fixedJob) : "/free-resources")}
                onClick={(e) => (e.preventDefault(), choose({ ...f, format: f.format === k ? null : k }))}
                className={cn(chip(f.format === k), "min-h-11 px-3 text-[13px]")}
                aria-current={f.format === k ? "true" : undefined}
                data-format-filter={k}
              >
                <LineIcon name={formatIcon[k]} size={14} />
                {formats[k].label} <span className="opacity-70">{counts.format[k]}</span>
              </a>
            ))}
            {filtered && (
              <button type="button" onClick={clear} className="min-h-11 cursor-pointer border-0 bg-transparent px-2 text-sm font-bold text-brand" data-clear>
                Clear filters
              </button>
            )}
          </div>
          <p className="m-0 text-[13px] text-muted" aria-live="polite" data-result-count>
            {shown.length} {shown.length === 1 ? "resource" : "resources"}
            {filtered ? " match" : ""}
          </p>
        </div>
      </section>

      {!filtered && children}

      <section className="sec pt-10" id="all" aria-label="Resources">
        <div className="wrap">
          {shown.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-sand-border bg-white p-8 text-center" data-empty>
              <p className="m-0 text-lg font-extrabold">{q.trim() ? `No resources match '${q.trim()}'. Try another word, or request a resource below.` : "No resources match these filters yet. Try another filter, or request a resource below."}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn btn-outline" onClick={clear}>
                  Clear search and filters
                </button>
                <a href="#request" className="btn btn-ink">
                  Request a resource
                </a>
              </div>
            </div>
          ) : grouped ? (
            <div className="grid gap-12">
              {jobOrder
                .filter((k) => shown.some((c) => c.job === k))
                .map((k) => (
                  <Shelf key={k} job={k} cards={shown.filter((c) => c.job === k)} />
                ))}
            </div>
          ) : (
            <Grid cards={shown} />
          )}
        </div>
      </section>
    </>
  );
}

function Shelf({ job, cards }: { job: JobKey; cards: CardData[] }) {
  return (
    <section aria-labelledby={`shelf-${job}`} data-shelf={job}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b-[3px] pb-3" style={{ borderColor: jobs[job].c }}>
        <h2 id={`shelf-${job}`} className="m-0 text-[24px] font-extrabold tracking-[-0.5px]">
          {jobs[job].t} <span className="text-[15px] font-bold text-muted">{cards.length}</span>
        </h2>
        <Link href={jobPath(job)} className="flex min-h-11 items-center text-sm font-extrabold" style={{ color: jobs[job].c === "#14212B" ? "#14212B" : jobs[job].c }}>
          See all {jobs[job].t.toLowerCase()} resources →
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

