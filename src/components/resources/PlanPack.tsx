import Link from "next/link";
import { brand } from "@/config/brand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import type { PageSeo } from "@/lib/seo";
import { dayMonthYear, fileSize, primaryFile } from "@/lib/resources/logic";
import { allSteps, nationNote, packCounts, stepLinks, stepTime } from "@/lib/resources/packs/plan";
import { downloadPath, formats, packDownloadPath, packPath, resourcePath, type Pack, type Resource } from "@/lib/resources/types";
import { FreeChip } from "./Cards";
import { PackDownloadAll, TrackedDownload } from "./PackParts";
import { PackPlanner, type PlannerStep } from "./PackPlanner";
import { NextStepBand } from "./Sections";

/**
 * The full pack page (packs with a launch plan): hero with counts and
 * "Download all", Personalise, the launch plan, What's inside, how to use it,
 * FAQ, one quiet service line, disclaimer and the pack changelog. Every word
 * comes from the pack record, its members and the live Rules Hub cards.
 */
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="m-0 mb-6 text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-navy md:text-[30px]">
    {children}
  </h2>
);

const brandHref = (h: string) => (h === "brand:freeAudit" ? brand.links.freeAudit : h === "brand:bookCall" ? brand.links.bookCall : h);

export function PlanPack({ pack, published, titles, seo, rulesLastChecked }: { pack: Pack; published: Resource[]; titles: Record<string, string>; seo: PageSeo; rulesLastChecked: string | null }) {
  const c = pack.content;
  const plan = c.plan!;
  const b = c.build;
  const members = c.resources.map((slug) => ({ slug, r: published.find((r) => r.slug === slug) ?? null, title: published.find((r) => r.slug === slug)?.title ?? titles[slug] ?? slug }));
  const counts = packCounts(plan, members.length);
  const steps: PlannerStep[] = allSteps(plan).map((st) => {
    const links = stepLinks(st, published, titles);
    const first = links[0];
    return {
      n: st.n,
      stage: st.stage,
      title: st.title,
      titleHref: first?.kind === "resource" && first.live ? resourcePath(first.slug) : first?.live ? first.href : null,
      why: st.why,
      kind: st.kind,
      time: stepTime(st, published),
      soon: links.some((l) => !l.live),
      fallback: st.fallback,
      nationNote: st.nationNote,
      buttons: links.map((l) => {
        if (l.kind === "tool") return { label: l.label, href: l.href, action: "open" as const, live: l.live };
        const r = published.find((x) => x.slug === l.slug);
        const f = r ? primaryFile(r) : null;
        if (st.kind === "read") return { label: l.label, href: l.href, action: "read" as const, live: l.live };
        return { label: l.label, href: r && f ? downloadPath(r.slug, f.id) : null, action: "download" as const, live: !!(r && f) };
      }),
    };
  });
  const nations = c.nations.map((n) => nationNote(n));
  const updated = b ? dayMonthYear(b.builtAt.slice(0, 10)) : null;
  const disclaimer = c.disclaimer.replace("[Rules Hub date]", rulesLastChecked ? dayMonthYear(rulesLastChecked) : "see the UK Rules Hub");

  return (
    <>
      <section className="bg-white" data-pack-hero>
        <div className="wrap grid gap-10 pt-8 pb-14 md:pb-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-14">
          <div className="min-w-0">
            <Breadcrumbs seo={seo} className="mb-10" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-grey-50 px-2.5 py-[3px] text-[12px] font-semibold text-navy ring-1 ring-grey-200">Starter pack</span>
              <FreeChip />
            </div>
            <h1 className="ui-h1 m-0 mt-6 max-w-[820px] text-[clamp(34px,4.4vw,54px)]">{c.h1 || pack.title}</h1>
            {c.shortAnswer && (
              <p className="ui-lead m-0 mt-5 max-w-[740px] !text-[clamp(17px,1.4vw,19px)]" data-short-answer>
                {c.shortAnswer}
              </p>
            )}
            {c.whoForLine && (
              <p className="m-0 mt-5 max-w-[740px] text-[15px] text-grey-500" data-who-for>
                <strong className="font-semibold text-navy">Who it’s for:</strong> {c.whoForLine}
              </p>
            )}
            <p className="m-0 mt-5 text-[15px] font-semibold text-navy" data-pack-counts>
              {counts.resources} resources · {counts.tools} free tools · {counts.stages} weeks
            </p>
          </div>
          <aside
            className="rounded-[28px] bg-white p-6 shadow-[0_10px_40px_rgba(20,33,43,0.10)] ring-1 ring-grey-200 md:p-7 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)]"
            aria-label={`Download ${pack.title}`}
            data-download-box
          >
            <p className="m-0 flex items-center gap-2 text-[15px] font-semibold text-grey-500">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-pink" />
              Free · No sign-up
            </p>
            {b ? (
              <PackDownloadAll slug={pack.slug} href={packDownloadPath(pack.slug)} label={`Download all (ZIP, ${fileSize(b.zipSize)})`} />
            ) : (
              <p className="m-0 mt-3 rounded-[16px] bg-grey-50 px-4 py-3 text-sm font-semibold text-navy">The download is being prepared. Check back soon.</p>
            )}
            <a href={`${packPath(pack.slug)}/plan`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary mt-2 min-h-12 w-full" data-print-plan>
              Print the plan<span className="sr-only"> (opens the PDF in a new tab)</span>
            </a>
            <p className="m-0 mt-3 text-[13px] text-grey-500" data-pack-meta>
              {[b ? `v${b.version}` : null, updated ? `Updated ${updated}` : null, b ? `${b.files.length + 2} files, one folder` : null].filter(Boolean).join(" · ")}
            </p>
            <p className="m-0 mt-2 text-[13px] text-grey-500">Always the latest version of each resource. Or download each one below.</p>
          </aside>
        </div>
      </section>

      <div className="wrap grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-5 py-14 md:py-20">
        <PackPlanner slug={pack.slug} intro={plan.intro} stages={plan.stages.map((s) => s.title)} steps={steps} nations={nations} doneText={plan.doneText} />

        <section aria-labelledby="inside" className="rounded-[28px] bg-white p-7 md:p-10" data-section="inside">
          <H2 id="inside">What’s inside</H2>
          <div className="max-w-full overflow-x-auto rounded-[20px] ring-1 ring-grey-200" data-scroll-box tabIndex={0} role="region" aria-label="What’s inside, scroll sideways on small screens">
            <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]" data-inside-table>
              <thead>
                <tr className="bg-grey-50 text-[13px] text-grey-500">
                  {["Resource", "Format", "Version", "Updated", "Size", "Download"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map(({ slug, r, title }, i) => {
                  const f = r ? primaryFile(r) : null;
                  return (
                    <tr key={slug} className="border-t border-grey-200 align-middle" data-inside-row={slug}>
                      <th scope="row" className="px-4 py-3 font-semibold text-navy">
                        <span className="text-grey-400">{i + 1}.</span>{" "}
                        {r ? (
                          <Link href={resourcePath(slug)} className="text-navy">
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </th>
                      {r && f ? (
                        <>
                          <td className="px-4 py-3 text-grey-500">{formats[r.format].label}</td>
                          <td className="px-4 py-3 text-grey-500" data-inside-version>
                            v{f.version}
                          </td>
                          <td className="px-4 py-3 text-grey-500">{r.lastUpdated ? dayMonthYear(r.lastUpdated) : ""}</td>
                          <td className="px-4 py-3 text-grey-500">{fileSize(f.size)}</td>
                          <td className="px-4 py-3">
                            <TrackedDownload slug={slug} format={f.formatLabel} href={downloadPath(slug, f.id)} label={`Download (${f.formatLabel})`} name={title} />
                          </td>
                        </>
                      ) : (
                        <td colSpan={5} className="px-4 py-3">
                          <span className="rounded-full bg-grey-50 px-2.5 py-1 text-[12px] font-semibold text-grey-500" data-coming-soon>
                            Coming soon
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {c.howTo.length > 0 && (
          <section aria-labelledby="how" className="rounded-[28px] bg-white p-7 md:p-10" data-section="how">
            <H2 id="how">How to use this pack</H2>
            <ul className="m-0 grid gap-2 p-0">
              {c.howTo.map((t) => (
                <li key={t} className="flex list-none gap-3 text-[16px] leading-[1.6] text-grey-700">
                  <span aria-hidden="true" className="mt-[10px] size-1.5 flex-none rounded-full bg-pink" />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.faq.length > 0 && (
          <section aria-labelledby="faq" className="grid grid-cols-1 items-start gap-8 rounded-[28px] bg-white p-7 md:p-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14" data-section="faq">
            <div>
              <p className="ui-eyebrow">FAQ</p>
              <h2 id="faq" className="ui-h2 text-[clamp(28px,3vw,36px)]">
                Questions
              </h2>
            </div>
            <Faq items={c.faq} variant="home" />
          </section>
        )}

        {c.serviceLine && (
          <p className="m-0 mt-6 text-[15px] text-grey-500" data-service-line>
            {c.serviceLine.text.slice(0, c.serviceLine.text.indexOf(c.serviceLine.linkText))}
            <a href={brandHref(c.serviceLine.href)} className="font-semibold text-navy underline underline-offset-2">
              {c.serviceLine.linkText}
            </a>
            {c.serviceLine.text.slice(c.serviceLine.text.indexOf(c.serviceLine.linkText) + c.serviceLine.linkText.length)}
          </p>
        )}

        {c.changelog.length > 0 && (
          <section aria-labelledby="changelog" className="mt-10 border-t border-grey-200 pt-8" data-section="changelog">
            <h2 id="changelog" className="m-0 mb-3 text-[15px] font-semibold text-navy">
              Pack changelog
            </h2>
            <ol className="m-0 grid list-none gap-2 p-0" data-changelog>
              {c.changelog.map((e) => (
                <li key={`${e.date}-${e.version}`} className="grid gap-x-4 text-[14px] leading-[1.6] text-grey-500 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <strong className="font-semibold text-navy">
                    v{e.version}, {dayMonthYear(e.date)}:
                  </strong>{" "}
                  <span>{e.note}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {disclaimer && (
          <p className="m-0 mt-2 text-[13px] leading-[1.6] text-grey-500" data-disclaimer>
            {disclaimer}
          </p>
        )}
      </div>
      <NextStepBand />
    </>
  );
}
