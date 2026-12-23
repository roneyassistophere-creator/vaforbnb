import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { serviceById, serviceHref } from "@/content/services";
import { isLive, jobs as toolJobs, toolBySlug, toolLink } from "@/content/tools/catalog";
import type { PageSeo } from "@/lib/seo";
import { applyEmergency, nationFills } from "@/lib/resources/emergency";
import type { Emergency } from "@/lib/tools/welcome-guide/content";
import { countLabel, currentFiles, dayMonthYear, extFor, fileSize, previews, primaryFile, toCard } from "@/lib/resources/logic";
import { downloadPath, formats, previewPath, rulesHubHref, type Resource } from "@/lib/resources/types";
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
  <h2 id={id} className="m-0 mb-6 text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-navy md:text-[30px]">
    {children}
  </h2>
);

/** A white card on the grey page, one per section. */
const card = "rounded-[28px] bg-white p-7 md:p-10";

/** The single resource page (/free-resources/[slug]). Every word on it comes from the resource's admin record. */
export function ResourcePage({
  r,
  seo,
  related,
  today,
  emailToMe,
  rulesLastChecked,
  emergency,
  shared = {},
  published = [],
  intervals = [],
}: {
  r: Resource;
  seo: PageSeo;
  related: Resource[];
  today: string;
  emailToMe: boolean;
  rulesLastChecked?: string | null;
  /** The stored emergency numbers (shared with the Welcome guide builder). */ emergency?: Emergency | null;
  /** Template resources' stored cards, by slug, for guides that show them. */ shared?: SharedTemplates;
  /** Published resource slugs: guide links to these are live, the rest say "(coming soon)". */ published?: string[];
  /** The stored usual intervals (sheets with an intervals table). */ intervals?: IntervalRow[];
}) {
  const c = r.content;
  const linked = c.templates?.emergency && emergency ? emergency : null;
  const minutes = c.guide ? readingMinutes(wordCount(guideText(c.guide, shared, [c.shortAnswer]))) : null;
  const cardData = toCard(r, today);
  const main = primaryFile(r);
  // Pack-format resources list their items' downloads in What's inside; the box offers "Download all".
  const others = c.pack ? [] : currentFiles(r.files).filter((f) => f.id !== main?.id);
  const box = (f: NonNullable<typeof main>): BoxFile => ({ id: f.id, formatLabel: f.formatLabel, size: fileSize(f.size), href: downloadPath(r.slug, f.id), pdf: f.contentType === "application/pdf" });
  const count = countLabel(r);
  const meta = [formats[r.format].label, count, r.lastUpdated ? `Updated ${dayMonthYear(r.lastUpdated)}` : null, main ? `v${main.version}` : null].filter(Boolean).join(" · ");
  const sheet = c.sheet;
  const tabName = (file: string) => sheet?.tabs.find((t) => t.image === file)?.name;
  const imgs = previews(r.files).map((p, i) => ({
    src: previewPath(r.slug, p.id),
    width: p.width ?? 1240,
    height: p.height ?? 1754,
    alt: p.alt || `${r.title}, page ${i + 1}`,
    caption: sheet ? (tabName(p.filename) ?? (/quick start/i.test(p.alt ?? "") ? "PDF quick start" : undefined)) : undefined,
  }));
  const tabImages: Record<string, TabImage> = Object.fromEntries(previews(r.files).map((p) => [p.filename, { src: previewPath(r.slug, p.id), width: p.width ?? 1240, height: p.height ?? 800 }]));
  const hero = sheet?.heroImage ? tabImages[sheet.heroImage] : undefined;
  const details =
    sheet && main
      ? {
          name: main.filename,
          format: extFor(main.filename) === "xlsx" ? "Excel workbook (.xlsx)" : main.formatLabel,
          size: fileSize(main.size),
          version: `v${main.version}`,
          updated: r.lastUpdated ? dayMonthYear(r.lastUpdated) : null,
          note: sheet.dataNote || "Free, no sign-up.",
        }
      : null;
  const myTools = [c.relatedTool, ...c.alsoTools]
    .filter((x): x is string => !!x)
    .map((x) => toolBySlug(x))
    .filter((t): t is NonNullable<typeof t> => !!t && isLive(t));
  const service = c.relatedService ? serviceById(c.relatedService) : undefined;

  return (
    <>
      <section className="bg-white">
        <div className="wrap grid gap-10 pt-8 pb-14 md:pb-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-14">
          <div className="min-w-0">
            <Breadcrumbs seo={seo} className="mb-10" />
            <div className="flex flex-wrap items-center gap-2" data-resource-chips>
              <FormatChip format={r.format} />
              <JobChip job={r.job} />
              {cardData.isNew && <NewBadge />}
              <FreeChip />
            </div>
            <h1 className="ui-h1 m-0 mt-6 max-w-[780px] text-[clamp(34px,4.4vw,54px)]">{c.h1 || r.title}</h1>
            <p className="ui-lead m-0 mt-5 max-w-[720px] !text-[clamp(17px,1.4vw,19px)]" data-short-answer>
              {c.shortAnswer}
            </p>
            <p className="m-0 mt-6 flex flex-wrap gap-x-3 gap-y-1 text-[14px] font-medium text-grey-500" data-resource-meta>
              <span>{formats[r.format].label}</span>
              {minutes && <span data-reading-time>{minutes} min read</span>}
              {count && <span>{count}</span>}
              {main && <span>{fileSize(main.size)}</span>}
              {r.lastUpdated && <span data-last-updated>Updated {dayMonthYear(r.lastUpdated)}</span>}
              {c.showRulesDate && rulesLastChecked && <span data-rules-date>Rules last checked {dayMonthYear(rulesLastChecked)}</span>}
              <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-pink" />
                Free · No sign-up
              </span>
            </p>
            {sheet ? <WorksIn apps={sheet.worksIn} /> : c.spreadsheetWorksIn?.length ? <WorksIn apps={c.spreadsheetWorksIn} label="Spreadsheet works in:" /> : null}
            {c.pack?.counts && (
              <p className="m-0 mt-4 text-[15px] font-semibold text-navy" data-pack-counts>
                {c.pack.counts}
              </p>
            )}
            {hero && (
              <figure className="m-0 mt-8 max-w-[780px] overflow-hidden rounded-[20px] bg-white shadow-[0_20px_60px_rgba(20,33,43,0.14)] ring-1 ring-grey-200" data-hero-screenshot>
                {/* eslint-disable-next-line @next/next/no-img-element -- the main preview, above the fold */}
                <img
                  src={hero.src}
                  width={hero.width}
                  height={hero.height}
                  alt={sheet?.tabs.find((t) => t.image === sheet.heroImage)?.name ? `${r.title} ${sheet.tabs.find((t) => t.image === sheet.heroImage)!.name} tab, with example figures` : r.title}
                  className="block h-auto w-full"
                  fetchPriority="high"
                />
              </figure>
            )}
          </div>
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)] lg:row-span-2">
            <DownloadBox
              slug={r.slug}
              title={r.title}
              main={main ? box(main) : null}
              others={others.map(box)}
              emailToMe={emailToMe}
              meta={meta}
              details={details}
              mainLabel={c.pack && main ? `Download all (ZIP, ${fileSize(main.size)})` : undefined}
            />
          </div>
        </div>
      </section>

      {c.pack && <PackResource r={r} />}

      {sheet && <SheetArticle sheet={sheet} images={tabImages} today={today} downloadHref={main ? downloadPath(r.slug, main.id) : null} intervals={intervals} />}

      {c.guide && <GuideArticle guide={c.guide} shared={shared} rulesLastChecked={rulesLastChecked ?? null} published={new Set(published)} slug={r.slug} />}

      {c.templates && (
        <div className="wrap max-w-[920px] pt-14 md:pt-20" data-section="templates">
          <TemplatesSection block={linked ? applyEmergency(c.templates, linked) : c.templates} today={today} nations={linked ? nationFills(linked) : []} />
        </div>
      )}

      <div className="wrap py-14 md:py-20">
        <div className="grid max-w-[880px] min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
          <section aria-labelledby="preview" className={card} data-section="preview">
            <H2 id="preview">{sheet ? "Screenshots" : "Preview"}</H2>
            {imgs.length ? (
              <PreviewGallery images={imgs} sheet={r.format === "sheet"} title={r.title} />
            ) : (
              <div className="max-w-[240px]">
                <Cover card={cardData} />
              </div>
            )}
          </section>

          {c.inside.length > 0 && (
            <section aria-labelledby="inside" className={card} data-section="inside">
              <H2 id="inside">What’s inside</H2>
              <ul className="m-0 grid p-0">
                {c.inside.map((x) => (
                  <li key={x} className="flex list-none gap-3 border-t border-grey-200 py-3.5 text-[16px] leading-[1.55] text-grey-700 first:border-t-0 first:pt-0 last:pb-0">
                    <span aria-hidden="true" className="mt-[9px] size-1.5 flex-none rounded-full bg-pink" />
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
                  <p key={n.text} className="m-0 flex gap-3 rounded-[20px] bg-white px-6 py-5 text-[15px] leading-[1.6] text-grey-700">
                    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                      i
                    </span>
                    <span>
                      {at < 0 ? (
                        n.text
                      ) : (
                        <>
                          {n.text.slice(0, at)}
                          <Link href={n.href} className="font-semibold text-navy underline underline-offset-2">
                            {n.linkText}
                          </Link>
                          {n.text.slice(at + n.linkText.length)}
                        </>
                      )}
                    </span>
                  </p>
                );
              })}
            </div>
          )}

          {c.howTo.length > 0 && (
            <section aria-labelledby="how" className={card} data-section="how">
              <H2 id="how">How to use it</H2>
              <ol className="m-0 grid gap-4 p-0">
                {c.howTo.map((x, i) => (
                  <li key={x} className="flex list-none gap-4 text-[16px] leading-[1.55] text-grey-700">
                    <span className="flex size-8 flex-none items-center justify-center rounded-full bg-navy text-[14px] font-semibold text-white">{i + 1}</span>
                    <span className="pt-1">{x}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {c.whoFor.length > 0 && (
            <section aria-labelledby="who" className={card} data-section="who">
              <H2 id="who">Who it’s for</H2>
              <ul className="m-0 flex flex-wrap gap-2 p-0">
                {c.whoFor.map((w) => (
                  <li key={w} className="list-none rounded-full bg-grey-50 px-4 py-2 text-[15px] font-semibold text-navy">
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {myTools.length > 0 && (
            <section aria-labelledby="yours" className={card} data-section="make-it-yours">
              <H2 id="yours">Make it yours</H2>
              <div className="grid gap-4 sm:grid-cols-2">
                {myTools.map((t, k) => (
                  <ToolCard
                    key={t.id}
                    name={t.name}
                    q={t.q}
                    href={toolLink(t)}
                    icon={toolJobs[t.job].icon}
                    job={t.job}
                    cta={k === 0 && r.job === "time" ? "Build one for your property →" : "Open the tool →"}
                  />
                ))}
              </div>
            </section>
          )}

          {c.nationNotes.length > 0 && (
            <section aria-labelledby="nations" className={card} data-section="nations">
              <H2 id="nations">Differences by nation</H2>
              <div className="overflow-x-auto rounded-[20px] ring-1 ring-grey-200" data-scroll-box>
                <table className="w-full min-w-[520px] border-collapse text-left text-[14.5px]">
                  <thead>
                    <tr className="bg-grey-50 text-[13px] text-grey-500">
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Nation
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        What’s different
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.nationNotes.map((n) => (
                      <tr key={n.nation} className="border-t border-grey-200 align-top">
                        <th scope="row" className="px-4 py-3 font-semibold whitespace-nowrap text-navy">
                          {n.nation}
                        </th>
                        <td className="px-4 py-3 leading-[1.6] text-grey-700">
                          {n.note}
                          {n.anchor && (
                            <>
                              {" "}
                              <Link href={rulesHubHref(n.anchor)} className="font-semibold whitespace-nowrap text-navy underline underline-offset-2">
                                UK Rules Hub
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
            <section aria-labelledby="sources" className={card} data-section="sources">
              <H2 id="sources">Rules and sources</H2>
              {c.sources.length > 0 && (
                <ul className="m-0 grid gap-2 p-0">
                  {c.sources.map((s) => (
                    <li key={s.url || s.title} className="list-none text-[15px]">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="ui-link">
                          {s.title}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className="text-grey-500">{s.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {c.rulesAnchors.length > 0 && (
                <p className="m-0 mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
                  <span className="font-semibold text-grey-500">UK Rules Hub:</span>
                  {c.rulesAnchors.map((a) => (
                    <Link key={a.anchor} href={rulesHubHref(a.anchor)} className="font-semibold text-navy underline underline-offset-2">
                      {a.label}
                    </Link>
                  ))}
                </p>
              )}
            </section>
          )}
        </div>
      </div>

      {c.faq.length > 0 && (
        <section aria-labelledby="faq" className="bg-white" data-section="faq">
          <div className="wrap grid grid-cols-1 items-start gap-10 py-[72px] md:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
            <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)]">
              <p className="ui-eyebrow">FAQ</p>
              <h2 id="faq" className="ui-h2 text-[clamp(30px,3.6vw,44px)]">
                Questions
              </h2>
            </div>
            <Faq items={c.faq} variant="home" />
          </div>
        </section>
      )}

      {(related.length > 0 || service || r.content.changelog.length > 0 || c.disclaimer) && (
        <div className="wrap py-[72px] md:py-24">
          {(related.length > 0 || service) && (
            <section aria-labelledby="related" data-section="related">
              <h2 id="related" className="ui-h2 mb-8 text-[clamp(28px,3vw,36px)]">
                Related
              </h2>
              <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((x) => (
                  <ResourceCard key={x.slug} card={toCard(x, today)} from="related" />
                ))}
                {service && (
                  <Link href={serviceHref(service.id)} className="ui-dark group flex flex-col justify-center gap-3 self-stretch rounded-[28px] p-7 no-underline" data-related-service>
                    <span className="text-[14px] font-semibold text-grey-400">Service</span>
                    <span className="text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-white">{service.name}</span>
                    <span className="text-[15px] leading-[1.55] text-grey-400">{c.serviceLine || service.benefit}</span>
                    <span className="mt-2 text-[15px] font-semibold text-white">
                      See how it works <span className="text-pink transition-transform group-hover:translate-x-1">›</span>
                    </span>
                  </Link>
                )}
              </div>
            </section>
          )}

          {r.content.changelog.length > 0 && (
            <section aria-labelledby="changelog" className="mt-16 max-w-[860px] border-t border-grey-200 pt-8" data-section="changelog">
              <h2 id="changelog" className="m-0 mb-3 text-[15px] font-semibold text-navy">
                Changelog
              </h2>
              <ol className="m-0 grid list-none gap-2 p-0" data-changelog>
                {r.content.changelog.map((e) => (
                  <li key={`${e.date}-${e.version}-${e.note}`} className="grid gap-x-4 text-[14px] leading-[1.6] text-grey-500 sm:grid-cols-[150px_minmax(0,1fr)]">
                    <strong className="font-semibold text-navy">
                      v{e.version}, {dayMonthYear(e.date)}:
                    </strong>{" "}
                    <span>{e.note}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {c.disclaimer && (
            <p className="m-0 mt-8 max-w-[860px] text-[13px] leading-[1.6] text-grey-500" data-disclaimer>
              {c.disclaimer}
            </p>
          )}
        </div>
      )}
      <NextStepBand />
    </>
  );
}
