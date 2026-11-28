import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { PageSeo } from "@/lib/seo";
import type { PublicResourceData } from "@/lib/server/resources";
import { applyFilters, toCard, upcomingCard } from "@/lib/resources/logic";
import { hubPath, jobOrder, jobPath, jobs, type JobKey } from "@/lib/resources/types";
import { HubBrowser } from "./HubBrowser";
import { NextStepBand } from "./Sections";

/** A crawlable job page, e.g. /free-resources/stay-legal: its own title and intro, the job's resources, and links to the other jobs. */
export function JobPage({ job, d, seo }: { job: JobKey; d: PublicResourceData; seo: PageSeo }) {
  const p = d.settings.jobPages[job];
  const cards = [...applyFilters(d.resources, { job, format: null }).map((r) => toCard(r, d.today)), ...d.upcoming.filter((u) => u.kind === "resource" && u.job === job).map(upcomingCard)];
  return (
    <>
      <HubBrowser
        cards={cards}
        fixedJob={job}
        searchPlaceholder={d.settings.hero.searchPlaceholder}
        hero={
          <>
            <Breadcrumbs seo={seo} separator="›" className="mb-5" />
            <span className="inline-block h-[6px] w-16 rounded-full" style={{ background: jobs[job].c }} aria-hidden="true" />
            <h1 className="m-0 mt-3 max-w-[820px] text-[clamp(30px,4.6vw,48px)] leading-[1.06] font-extrabold tracking-[-1.4px]">{p.title}</h1>
            <p className="lead m-0 mt-4 max-w-[760px]">{p.intro}</p>
            <nav aria-label="Other jobs" className="mt-5 flex flex-wrap gap-2 text-[14px] font-bold">
              <Link href={hubPath} className="flex min-h-11 items-center rounded-full border border-sand-border bg-white px-4 text-ink">
                All free resources
              </Link>
              {jobOrder
                .filter((k) => k !== job)
                .map((k) => (
                  <Link key={k} href={jobPath(k)} className="flex min-h-11 items-center gap-1.5 rounded-full border border-sand-border bg-white px-4 text-ink">
                    <span className="size-2 rounded-full" style={{ background: jobs[k].c }} />
                    {jobs[k].t}
                  </Link>
                ))}
            </nav>
          </>
        }
      />
      <NextStepBand />
    </>
  );
}
