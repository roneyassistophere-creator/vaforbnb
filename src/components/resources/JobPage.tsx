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
            <Breadcrumbs seo={seo} className="mb-12 md:mb-16" />
            <div className="mx-auto max-w-[920px] text-center">
              <p className="ui-eyebrow">Free resources</p>
              <h1 className="ui-h1 text-[clamp(38px,5vw,64px)]">{p.title}</h1>
              <p className="ui-lead mx-auto mt-6 max-w-[720px]">{p.intro}</p>
              <nav aria-label="Other jobs" className="mt-8 flex flex-wrap justify-center gap-2 text-[14px] font-semibold">
                <Link href={hubPath} className="flex min-h-11 items-center gap-1.5 rounded-full bg-navy px-4 text-white no-underline hover:text-white">
                  <span aria-hidden="true">‹</span> All free resources
                </Link>
                {jobOrder
                  .filter((k) => k !== job)
                  .map((k) => (
                    <Link key={k} href={jobPath(k)} className="flex min-h-11 items-center gap-2 rounded-full bg-grey-50 px-4 text-navy no-underline ring-1 ring-grey-200 hover:bg-grey-100 hover:text-navy">
                      <span className="size-2 rounded-full" style={{ background: jobs[k].c }} />
                      {jobs[k].t}
                    </Link>
                  ))}
              </nav>
            </div>
          </>
        }
      />
      <NextStepBand />
    </>
  );
}
