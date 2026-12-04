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
  <h2 id={id} className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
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
      <section className="border-b border-sand-line bg-sand" data-pack-hero>
        <div className="wrap grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="min-w-0">
            <Breadcrumbs seo={seo} separator="›" className="mb-5" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill bg-white font-bold text-ink">Starter pack</span>
              <FreeChip />
            </div>
            <h1 className="m-0 mt-4 max-w-[820px] text-[clamp(30px,4.6vw,48px)] leading-[1.06] font-extrabold tracking-[-1.4px]">{c.h1 || pack.title}</h1>
            {c.shortAnswer && (
              <p className="lead m-0 mt-4 max-w-[760px]" data-short-answer>
                {c.shortAnswer}
              </p>
            )}
            {c.whoForLine && (
              <p className="m-0 mt-4 max-w-[760px] text-[15px] text-body" data-who-for>
                <strong className="text-ink">Who it’s for:</strong> {c.whoForLine}
              </p>
            )}
            <p className="m-0 mt-4 text-[15px] font-extrabold" data-pack-counts>
              {counts.resources} resources · {counts.tools} free tools · {counts.stages} weeks
            </p>
          </div>
          <aside className="rounded-[20px] border-2 border-ink bg-white p-5 shadow-[0_8px_0_#14212b]" aria-label={`Download ${pack.title}`} data-download-box>
            <p className="m-0 text-[13px] font-extrabold tracking-[1px] text-green uppercase">Free · No sign-up</p>
            {b ? <PackDownloadAll slug={pack.slug} href={packDownloadPath(pack.slug)} label={`Download all (ZIP, ${fileSize(b.zipSize)})`} /> : <p className="m-0 mt-3 rounded-[12px] bg-sand px-3 py-3 text-sm font-bold">The download is being prepared. Check back soon.</p>}
            <a href={`${packPath(pack.slug)}/plan`} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-2 min-h-12 w-full" data-print-plan>
              Print the plan<span className="sr-only"> (opens the PDF in a new tab)</span>
            </a>
            <p className="m-0 mt-3 text-[13px] text-muted" data-pack-meta>
              {[b ? `v${b.version}` : null, updated ? `Updated ${updated}` : null, b ? `${b.files.length + 2} files, one folder` : null].filter(Boolean).join(" · ")}
            </p>
            <p className="m-0 mt-2 text-[13px] text-muted">Always the latest version of each resource. Or download each one below.</p>
          </aside>
        </div>
      </section>

      <div className="wrap grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-12 py-12">
        <PackPlanner slug={pack.slug} intro={plan.intro} stages={plan.stages.map((s) => s.title)} steps={steps} nations={nations} doneText={plan.doneText} />

        <section aria-labelledby="inside" data-section="inside">
          <H2 id="inside">What’s inside</H2>
          <div className="max-w-full overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box tabIndex={0} role="region" aria-label="What’s inside, scroll sideways on small screens">
            <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]" data-inside-table>
              <thead>
                <tr className="bg-sand text-[13px]">
                  {["Resource", "Format", "Version", "Updated", "Size", "Download"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-extrabold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map(({ slug, r, title }, i) => {
                  const f = r ? primaryFile(r) : null;
                  return (
                    <tr key={slug} className="border-t border-sand-line align-middle" data-inside-row={slug}>
                      <th scope="row" className="px-4 py-3 font-bold">
                        <span className="text-muted">{i + 1}.</span>{" "}
                        {r ? (
                          <Link href={resourcePath(slug)} className="text-ink">
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </th>
                      {r && f ? (
                        <>
                          <td className="px-4 py-3 text-body">{formats[r.format].label}</td>
                          <td className="px-4 py-3 text-body" data-inside-version>
                            v{f.version}
                          </td>
                          <td className="px-4 py-3 text-body">{r.lastUpdated ? dayMonthYear(r.lastUpdated) : ""}</td>
                          <td className="px-4 py-3 text-body">{fileSize(f.size)}</td>
                          <td className="px-4 py-3">
                            <TrackedDownload slug={slug} format={f.formatLabel} href={downloadPath(slug, f.id)} label={`Download (${f.formatLabel})`} name={title} />
                          </td>
                        </>
                      ) : (
                        <td colSpan={5} className="px-4 py-3">
                          <span className="rounded-full border border-dashed border-sand-border px-2.5 py-0.5 text-[12px] font-extrabold text-muted" data-coming-soon>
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
          <section aria-labelledby="how" data-section="how">
            <H2 id="how">How to use this pack</H2>
            <ul className="m-0 grid gap-2 p-0">
              {c.howTo.map((t) => (
                <li key={t} className="flex list-none gap-3 text-[15.5px] leading-[1.55]">
                  <span aria-hidden="true" className="mt-2.5 size-2 flex-none rounded-full bg-coral" />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.faq.length > 0 && (
          <section aria-labelledby="faq" data-section="faq">
            <H2 id="faq">Questions</H2>
            <Faq items={c.faq} variant="tools" />
          </section>
        )}

        {c.serviceLine && (
          <p className="m-0 text-[15px] text-body" data-service-line>
            {c.serviceLine.text.slice(0, c.serviceLine.text.indexOf(c.serviceLine.linkText))}
            <a href={brandHref(c.serviceLine.href)} className="font-bold text-brand">
              {c.serviceLine.linkText}
            </a>
            {c.serviceLine.text.slice(c.serviceLine.text.indexOf(c.serviceLine.linkText) + c.serviceLine.linkText.length)}
          </p>
        )}

        {c.changelog.length > 0 && (
          <section aria-labelledby="changelog" data-section="changelog">
            <H2 id="changelog">Pack changelog</H2>
            <ol className="m-0 grid gap-0 border-l-2 border-sand-border p-0 pl-5" data-changelog>
              {c.changelog.map((e) => (
                <li key={`${e.date}-${e.version}`} className="relative list-none pb-4 text-[15px] leading-[1.5]">
                  <span className="absolute top-1.5 -left-[27px] size-3 rounded-full border-2 border-white bg-ink" />
                  <strong>
                    v{e.version}, {dayMonthYear(e.date)}
                  </strong>
                  : {e.note}
                </li>
              ))}
            </ol>
          </section>
        )}

        {disclaimer && (
          <p className="m-0 border-t border-sand-line pt-5 text-[13px] leading-[1.6] text-muted" data-disclaimer>
            {disclaimer}
          </p>
        )}
      </div>
      <NextStepBand />
    </>
  );
}
