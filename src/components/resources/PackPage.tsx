import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { isLive, jobs as toolJobs, toolBySlug, toolLink } from "@/content/tools/catalog";
import type { PageSeo } from "@/lib/seo";
import { countLabel, fileSize, primaryFile, toCard } from "@/lib/resources/logic";
import { downloadPath, formats, packDownloadPath, type Pack, type Resource } from "@/lib/resources/types";
import { Cover, FormatChip, FreeChip, ToolCard } from "./Cards";
import { PackDownloadAll, TrackedDownload } from "./PackParts";
import { PlanPack } from "./PlanPack";
import { NextStepBand } from "./Sections";

/** A starter pack page. Packs with a launch plan get the full layout (PlanPack); others list their resources. */
export function PackPage({ pack, list, seo, today, published = list, titles = {}, rulesLastChecked = null }: { pack: Pack; list: Resource[]; seo: PageSeo; today: string; /** Every published resource (step links, reading times). */ published?: Resource[]; /** Every member's title, drafts too ("Coming soon"). */ titles?: Record<string, string>; rulesLastChecked?: string | null }) {
  if (pack.content.plan) return <PlanPack pack={pack} published={published} titles={titles} seo={seo} rulesLastChecked={rulesLastChecked} />;
  const c = pack.content;
  const tools = c.relatedTools.map((s) => toolBySlug(s)).filter((t) => t && isLive(t));
  const withFiles = list.filter((r) => primaryFile(r));
  return (
    <>
      <section className="border-b border-sand-line bg-sand">
        <div className="wrap pt-8 pb-10">
          <Breadcrumbs seo={seo} separator="›" className="mb-5" />
          <span className="pill bg-white font-bold text-ink">Starter pack · {list.length} free resources</span>
          <h1 className="m-0 mt-4 max-w-[820px] text-[clamp(30px,4.6vw,48px)] leading-[1.06] font-extrabold tracking-[-1.4px]">{pack.title}</h1>
          {c.description && <p className="lead m-0 mt-4 max-w-[760px]">{c.description}</p>}
          {c.whoFor.length > 0 && (
            <p className="m-0 mt-4 flex flex-wrap items-center gap-2 text-[14px]">
              <span className="font-bold">For:</span>
              {c.whoFor.map((w) => (
                <span key={w} className="rounded-full border border-sand-border bg-white px-3 py-1 font-bold">
                  {w}
                </span>
              ))}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {withFiles.length > 0 && <PackDownloadAll slug={pack.slug} href={packDownloadPath(pack.slug)} count={withFiles.length} />}
            <span className="text-[13px] text-muted">Free · No sign-up · Or download each one below</span>
          </div>
        </div>
      </section>

      <section className="sec pt-10" aria-label="Resources in this pack">
        <div className="wrap">
          <ol className="m-0 grid gap-4 p-0" data-pack-list>
            {list.map((r, i) => {
              const f = primaryFile(r);
              const card = toCard(r, today);
              return (
                <li key={r.slug} className="grid list-none grid-cols-[64px_minmax(0,1fr)] items-center gap-4 rounded-[18px] border border-sand-line bg-white p-4 md:grid-cols-[72px_minmax(0,1fr)_auto]" data-pack-item={r.slug}>
                  <div className="w-16 md:w-[72px]">
                    <Cover card={card} />
                  </div>
                  <div className="min-w-0">
                    <p className="m-0 text-[12px] font-bold text-muted">{i + 1}.</p>
                    <h2 className="m-0 text-[18px] font-extrabold">
                      <Link href={card.href} className="inline-flex min-h-11 items-center text-ink">
                        {r.title}
                      </Link>
                    </h2>
                    {r.content.forLine && <p className="m-0 mt-0.5 text-[14px] text-body">{r.content.forLine}</p>}
                    <p className="m-0 mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-muted">
                      <FormatChip format={r.format} />
                      <FreeChip />
                      {countLabel(r)}
                      {card.updated ? ` · ${card.updated}` : ""}
                    </p>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    {f ? (
                      <TrackedDownload slug={r.slug} format={f.formatLabel} href={downloadPath(r.slug, f.id)} label={`Download (${f.formatLabel}, ${fileSize(f.size)})`} name={r.title} />
                    ) : (
                      <span className="text-[13px] text-muted">{formats[r.format].label}: file coming soon</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {tools.length > 0 && (
        <section className="sec border-t border-sand-line bg-white" aria-labelledby="pack-tools">
          <div className="wrap">
            <h2 id="pack-tools" className="h2 m-0 mb-5">
              Free tools that go with this pack
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {tools.map((t) => (
                <ToolCard key={t!.id} name={t!.name} q={t!.q} href={toolLink(t!)} icon={toolJobs[t!.job].icon} job={t!.job} />
              ))}
            </div>
          </div>
        </section>
      )}
      <NextStepBand />
    </>
  );
}
