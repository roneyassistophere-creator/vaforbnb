import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { serviceById, serviceHref } from "@/content/services";
import { isLive, jobs as toolJobs, toolBySlug, toolLink } from "@/content/tools/catalog";
import type { PageSeo } from "@/lib/seo";
import { applyEmergency, nationFills } from "@/lib/resources/emergency";
import type { Emergency } from "@/lib/tools/welcome-guide/content";
import { countLabel, currentFiles, dayMonthYear, extFor, fileSize, previews, primaryFile, toCard } from "@/lib/resources/logic";
import { downloadPath, formats, jobs, previewPath, rulesHubHref, type Resource } from "@/lib/resources/types";
import { Cover, FormatChip, FreeChip, JobChip, NewBadge, ResourceCard, ToolCard } from "./Cards";
import { DownloadBox, PreviewGallery, type BoxFile } from "./ResourceParts";
import { NextStepBand } from "./Sections";
import { TemplatesSection } from "./TemplatesSection";
import { GuideArticle } from "./GuideArticle";
import { SheetArticle, WorksIn, type TabImage } from "./SheetArticle";
import { PackResource } from "./PackResource";
import { guideText, readingMinutes, wordCount, type SharedTemplates } from "@/lib/resources/guide";
import type { IntervalRow } from "@/lib/tools/certificates/intervals";

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
    {children}
  </h2>
);

/** The single resource page (/free-resources/[slug]). Every word on it comes from the resource's admin record. */
export function ResourcePage({ r, seo, related, today, emailToMe, rulesLastChecked, emergency, shared = {}, published = [], intervals = [] }: { r: Resource; seo: PageSeo; related: Resource[]; today: string; emailToMe: boolean; rulesLastChecked?: string | null; /** The stored emergency numbers (shared with the Welcome guide builder). */ emergency?: Emergency | null; /** Template resources' stored cards, by slug, for guides that show them. */ shared?: SharedTemplates; /** Published resource slugs: guide links to these are live, the rest say "(coming soon)". */ published?: string[]; /** The stored usual intervals (sheets with an intervals table). */ intervals?: IntervalRow[] }) {
  const c = r.content;
  const linked = c.templates?.emergency && emergency ? emergency : null;
  const minutes = c.guide ? readingMinutes(wordCount(guideText(c.guide, shared, [c.shortAnswer]))) : null;
  const card = toCard(r, today);
  const main = primaryFile(r);
  // Pack-format resources list their items' downloads in What's inside; the box offers "Download all".
  const others = c.pack ? [] : currentFiles(r.files).filter((f) => f.id !== main?.id);
  const box = (f: NonNullable<typeof main>): BoxFile => ({ id: f.id, formatLabel: f.formatLabel, size: fileSize(f.size), href: downloadPath(r.slug, f.id), pdf: f.contentType === "application/pdf" });
  const count = countLabel(r);
  const meta = [formats[r.format].label, count, r.lastUpdated ? `Updated ${dayMonthYear(r.lastUpdated)}` : null, main ? `v${main.version}` : null].filter(Boolean).join(" · ");
  const sheet = c.sheet;
  const tabName = (file: string) => sheet?.tabs.find((t) => t.image === file)?.name;
  const imgs = previews(r.files).map((p, i) => ({ src: previewPath(r.slug, p.id), width: p.width ?? 1240, height: p.height ?? 1754, alt: p.alt || `${r.title}, page ${i + 1}`, caption: sheet ? (tabName(p.filename) ?? (/quick start/i.test(p.alt ?? "") ? "PDF quick start" : undefined)) : undefined }));
  const tabImages: Record<string, TabImage> = Object.fromEntries(previews(r.files).map((p) => [p.filename, { src: previewPath(r.slug, p.id), width: p.width ?? 1240, height: p.height ?? 800 }]));
  const hero = sheet?.heroImage ? tabImages[sheet.heroImage] : undefined;
  const details =
    sheet && main
      ? { name: main.filename, format: extFor(main.filename) === "xlsx" ? "Excel workbook (.xlsx)" : main.formatLabel, size: fileSize(main.size), version: `v${main.version}`, updated: r.lastUpdated ? dayMonthYear(r.lastUpdated) : null, note: sheet.dataNote || "Free, no sign-up." }
      : null;
  const myTools = [c.relatedTool, ...c.alsoTools].filter((x): x is string => !!x).map((x) => toolBySlug(x)).filter((t): t is NonNullable<typeof t> => !!t && isLive(t));
  const service = c.relatedService ? serviceById(c.relatedService) : undefined;

  return (
    <>
      <section className="border-b border-sand-line bg-sand">
        <div className="wrap grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0">
            <Breadcrumbs seo={seo} separator="›" className="mb-5" />
            <div className="flex flex-wrap items-center gap-2" data-resource-chips>
              <FormatChip format={r.format} />
              <JobChip job={r.job} />
              {card.isNew && <NewBadge />}
              <FreeChip />
            </div>
            <h1 className="m-0 mt-4 max-w-[760px] text-[clamp(30px,4.4vw,46px)] leading-[1.08] font-extrabold tracking-[-1.2px]">{c.h1 || r.title}</h1>
            <p className="lead m-0 mt-4 max-w-[720px]" data-short-answer>
              {c.shortAnswer}
            </p>
            <p className="m-0 mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[14px] font-semibold text-body" data-resource-meta>
              <span>{formats[r.format].label}</span>
              {minutes && <span data-reading-time>{minutes} min read</span>}
              {count && <span>{count}</span>}
              {main && <span>{fileSize(main.size)}</span>}
              {r.lastUpdated && <span data-last-updated>Updated {dayMonthYear(r.lastUpdated)}</span>}
              {c.showRulesDate && rulesLastChecked && <span data-rules-date>Rules last checked {dayMonthYear(rulesLastChecked)}</span>}
              <span className="text-green">Free · No sign-up</span>
            </p>
            {sheet ? <WorksIn apps={sheet.worksIn} /> : c.spreadsheetWorksIn?.length ? <WorksIn apps={c.spreadsheetWorksIn} label="Spreadsheet works in:" /> : null}
            {c.pack?.counts && (
              <p className="m-0 mt-3 text-[15px] font-extrabold" data-pack-counts>
                {c.pack.counts}
              </p>
            )}
            {hero && (
              <figure className="m-0 mt-6 max-w-[760px] overflow-hidden rounded-[14px] border border-sand-line bg-white shadow-[0_18px_40px_rgba(20,33,43,0.12)]" data-hero-screenshot>
                {/* eslint-disable-next-line @next/next/no-img-element -- the main preview, above the fold */}
                <img src={hero.src} width={hero.width} height={hero.height} alt={sheet?.tabs.find((t) => t.image === sheet.heroImage)?.name ? `${r.title} ${sheet.tabs.find((t) => t.image === sheet.heroImage)!.name} tab, with example figures` : r.title} className="block h-auto w-full" fetchPriority="high" />
              </figure>
            )}
          </div>
          <div className="lg:sticky lg:top-6 lg:row-span-2">
            <DownloadBox slug={r.slug} title={r.title} main={main ? box(main) : null} others={others.map(box)} emailToMe={emailToMe} meta={meta} details={details} mainLabel={c.pack && main ? `Download all (ZIP, ${fileSize(main.size)})` : undefined} />
          </div>
        </div>
      </section>

      {c.pack && <PackResource r={r} />}

      {sheet && <SheetArticle sheet={sheet} images={tabImages} today={today} downloadHref={main ? downloadPath(r.slug, main.id) : null} intervals={intervals} />}

      {c.guide && <GuideArticle guide={c.guide} shared={shared} rulesLastChecked={rulesLastChecked ?? null} published={new Set(published)} slug={r.slug} />}

      {c.templates && (
        <div className="wrap max-w-[920px] pt-12" data-section="templates">
          <TemplatesSection block={linked ? applyEmergency(c.templates, linked) : c.templates} today={today} nations={linked ? nationFills(linked) : []} />
        </div>
      )}

      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-12">
          <section aria-labelledby="preview" data-section="preview">
            <H2 id="preview">{sheet ? "Screenshots" : "Preview"}</H2>
            {imgs.length ? (
              <PreviewGallery images={imgs} sheet={r.format === "sheet"} title={r.title} />
            ) : (
              <div className="max-w-[240px]">
                <Cover card={card} />
              </div>
            )}
          </section>

          {c.inside.length > 0 && (
            <section aria-labelledby="inside" data-section="inside">
              <H2 id="inside">What’s inside</H2>
              <ul className="m-0 grid gap-2 p-0">
                {c.inside.map((x) => (
                  <li key={x} className="flex list-none gap-3 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.5]">
                    <span className="mt-1.5 size-2 flex-none rounded-full" style={{ background: jobs[r.job].c }} />
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {c.notes.length > 0 && (
            <div className="grid gap-2" data-section="notes">
              {c.notes.map((n) => {
                const at = n.linkText ? n.text.indexOf(n.linkText) : -1;
                return (
                  <p key={n.text} className="m-0 rounded-[14px] bg-violet-50 px-4 py-3 text-[14.5px] leading-[1.55]">
                    {at < 0 ? (
                      n.text
                    ) : (
                      <>
                        {n.text.slice(0, at)}
                        <Link href={n.href} className="font-bold text-brand">
                          {n.linkText}
                        </Link>
                        {n.text.slice(at + n.linkText.length)}
                      </>
                    )}
                  </p>
                );
              })}
            </div>
          )}

          {c.howTo.length > 0 && (
            <section aria-labelledby="how" data-section="how">
              <H2 id="how">How to use it</H2>
              <ol className="m-0 grid gap-3 p-0">
                {c.howTo.map((x, i) => (
                  <li key={x} className="flex list-none gap-3 text-[15px] leading-[1.55]">
                    <span className="flex size-7 flex-none items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-white">{i + 1}</span>
                    <span className="pt-0.5">{x}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {c.whoFor.length > 0 && (
            <section aria-labelledby="who" data-section="who">
              <H2 id="who">Who it’s for</H2>
              <ul className="m-0 flex flex-wrap gap-2 p-0">
                {c.whoFor.map((w) => (
                  <li key={w} className="list-none rounded-full border border-sand-border bg-white px-3.5 py-1.5 text-[14px] font-bold">
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {myTools.length > 0 && (
            <section aria-labelledby="yours" data-section="make-it-yours">
              <H2 id="yours">Make it yours</H2>
              <div className="grid gap-4 sm:grid-cols-2">
                {myTools.map((t, k) => (
                  <ToolCard key={t.id} name={t.name} q={t.q} href={toolLink(t)} icon={toolJobs[t.job].icon} job={t.job} cta={k === 0 && r.job === "time" ? "Build one for your property →" : "Open the tool →"} />
                ))}
              </div>
            </section>
          )}

          {c.nationNotes.length > 0 && (
            <section aria-labelledby="nations" data-section="nations">
              <H2 id="nations">Differences by nation</H2>
              <div className="overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box>
                <table className="w-full min-w-[520px] border-collapse text-left text-[14.5px]">
                  <thead>
                    <tr className="bg-sand text-[13px]">
                      <th scope="col" className="px-4 py-2.5 font-extrabold">Nation</th>
                      <th scope="col" className="px-4 py-2.5 font-extrabold">What’s different</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.nationNotes.map((n) => (
                      <tr key={n.nation} className="border-t border-sand-line align-top">
                        <th scope="row" className="px-4 py-3 font-extrabold whitespace-nowrap">{n.nation}</th>
                        <td className="px-4 py-3 leading-[1.55]">
                          {n.note}
                          {n.anchor && (
                            <>
                              {" "}
                              <Link href={rulesHubHref(n.anchor)} className="font-bold whitespace-nowrap text-brand">
                                UK Rules Hub →
                              </Link>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(c.sources.length > 0 || c.rulesAnchors.length > 0) && (
            <section aria-labelledby="sources" className="rounded-[18px] border border-sand-line bg-white p-5" data-section="sources">
              <H2 id="sources">Rules and sources</H2>
              {c.sources.length > 0 && (
                <ul className="m-0 grid gap-2 p-0">
                  {c.sources.map((s) => (
                    <li key={s.url || s.title} className="list-none text-[15px]">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand">
                          {s.title}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className="text-body">{s.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {c.rulesAnchors.length > 0 && (
                <p className="m-0 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                  <span className="font-bold">UK Rules Hub:</span>
                  {c.rulesAnchors.map((a) => (
                    <Link key={a.anchor} href={rulesHubHref(a.anchor)} className="font-bold text-ink">
                      {a.label}
                    </Link>
                  ))}
                </p>
              )}
            </section>
          )}

          {c.faq.length > 0 && (
            <section aria-labelledby="faq" data-section="faq">
              <H2 id="faq">Questions</H2>
              <Faq items={c.faq} variant="tools" />
            </section>
          )}

          {r.content.changelog.length > 0 && (
            <section aria-labelledby="changelog" data-section="changelog">
              <H2 id="changelog">Changelog</H2>
              <ol className="m-0 grid gap-0 border-l-2 border-sand-border p-0 pl-5" data-changelog>
                {r.content.changelog.map((e) => (
                  <li key={`${e.date}-${e.version}-${e.note}`} className="relative list-none pb-4 text-[15px] leading-[1.5]">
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

          {c.disclaimer && (
            <p className="m-0 border-t border-sand-line pt-5 text-[13px] leading-[1.6] text-muted" data-disclaimer>
              {c.disclaimer}
            </p>
          )}
        </div>
      </div>

      {(related.length > 0 || service) && (
        <section className="sec border-t border-sand-line bg-white" aria-labelledby="related" data-section="related">
          <div className="wrap">
            <H2 id="related">Related</H2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
              {related.map((x) => (
                <ResourceCard key={x.slug} card={toCard(x, today)} from="related" />
              ))}
              {service && (
                <Link href={serviceHref(service.id)} className="flex flex-col justify-center gap-2 self-stretch rounded-[18px] bg-ink p-5 text-white no-underline hover:text-white" data-related-service>
                  <span className="text-[12px] font-extrabold tracking-[1px] text-coral-200 uppercase">Service</span>
                  <span className="text-[19px] font-extrabold">{service.name}</span>
                  <span className="text-[14px] leading-[1.5] text-white/80">{c.serviceLine || service.benefit}</span>
                  <span className="mt-2 text-[14px] font-extrabold text-coral">See how it works →</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}
      <NextStepBand />
    </>
  );
}
