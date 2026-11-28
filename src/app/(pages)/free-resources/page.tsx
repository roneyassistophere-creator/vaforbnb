import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Cover, FormatChip, FreeChip, JobChip, NewBadge, PackCard, ToolCard } from "@/components/resources/Cards";
import { EmailSignup, RequestForm } from "@/components/resources/Forms";
import { NextStepBand, updatesConsent } from "@/components/resources/Sections";
import { HubBrowser } from "@/components/resources/HubBrowser";
import { isLive, jobs as toolJobs, toolBySlug, toolLink } from "@/content/tools/catalog";
import { createMetadata } from "@/lib/seo";
import { getPublicResourceData, type PublicResourceData } from "@/lib/server/resources";
import { packResources, toCard, upcomingCard } from "@/lib/resources/logic";
import { packPath } from "@/lib/resources/types";
import { formatDate } from "@/lib/tools/figures";
import { hubSeo, itemListSchema } from "./seo";

export async function generateMetadata(): Promise<Metadata> {
  const d = await getPublicResourceData();
  return createMetadata(hubSeo(d.settings, null, d.resources.length));
}

export default async function FreeResourcesPage() {
  const d = await getPublicResourceData();
  const seo = hubSeo(d.settings, null, d.resources.length);
  const s = d.settings;
  const live = d.resources.map((r) => toCard(r, d.today));
  // Published first, then the ones still being written ("Coming soon", not linked).
  const cards = [...live, ...d.upcoming.filter((u) => u.kind === "resource").map(upcomingCard)];
  const packOrder = ["new-host-pack", "compliance-pack", "growing-host-pack"];
  const rank = (slug: string) => (packOrder.includes(slug) ? packOrder.indexOf(slug) : packOrder.length);
  const soonPacks = d.upcoming.filter((u) => u.kind === "pack").sort((a, b) => rank(a.slug) - rank(b.slug));
  const featured = live.find((c) => c.featured);
  const featuredRes = featured ? d.resources.find((r) => r.slug === featured.slug) : undefined;
  const packs = [...d.packs].sort((a, b) => Number(b.featured) - Number(a.featured) || rank(a.slug) - rank(b.slug)).slice(0, 3);
  const pair = s.pairTools.map((x) => toolBySlug(x)).filter((t) => t && isLive(t));

  return (
    <PageShell seo={seo} flavor="resources" faq={s.faq} schema={[itemListSchema("Free resources for UK short-let hosts", d.resources)]}>
      <HubBrowser
        cards={cards}
        searchPlaceholder={s.hero.searchPlaceholder}
        hero={<Hero d={d} count={live.length} soon={cards.length - live.length} seo={seo} />}
      >
        {packs.length + soonPacks.length > 0 && (
          <section className="pt-12" aria-labelledby="packs" data-packs>
            <div className="wrap">
              <p className="eyebrow">Starter packs</p>
              <h2 id="packs" className="h2 m-0 mb-5">
                Not sure where to start? Get a pack.
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {packs.map((p) => {
                  const list = packResources(p, d.resources);
                  return <PackCard key={p.id} title={p.title} description={p.content.forLine || p.content.description} href={packPath(p.slug)} count={list.length} covers={list.map((r) => toCard(r, d.today))} />;
                })}
                {soonPacks.slice(0, Math.max(0, 3 - packs.length)).map((p) => (
                  <PackCard key={p.slug} title={p.title} description={p.forLine || `${p.resources?.length ?? 0} resources in one place.`} href={packPath(p.slug)} count={p.resources?.length ?? 0} covers={cards.filter((c) => p.resources?.includes(c.slug))} comingSoon />
                ))}
              </div>
            </div>
          </section>
        )}
        {featured && featuredRes && (
          <section className="pt-12" aria-labelledby="featured" data-featured>
            <div className="wrap">
              <div className="grid items-center gap-8 rounded-[24px] border border-sand-line bg-white p-6 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:p-10">
                <div className="mx-auto w-full max-w-[280px] rotate-[-2deg]">
                  <Cover card={featured} eager />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="pill bg-coral-50 font-extrabold text-brand" data-featured-label>
                      {featured.format === "guide" ? "Start here" : "Featured"}
                    </span>
                    <JobChip job={featured.job} />
                    <FormatChip format={featured.format} />
                    <FreeChip />
                    {featured.isNew && <NewBadge />}
                  </div>
                  <h2 id="featured" className="h2 m-0 mt-3">
                    {featuredRes.content.h1 || featured.title}
                  </h2>
                  <p className="lead m-0 mt-2">{featured.shortAnswer}</p>
                  <p className="m-0 mt-2 text-[13px] text-muted">{[featured.count, featured.updated].filter(Boolean).join(" · ")}</p>
                  <Link href={featured.href} className="btn btn-coral mt-5">
                    Get it free →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </HubBrowser>

      {pair.length > 0 && (
        <section className="sec border-t border-sand-line bg-white" aria-labelledby="pair" data-pair-tools>
          <div className="wrap">
            <p className="eyebrow">Free tools</p>
            <h2 id="pair" className="h2 m-0 mb-5">
              Pair it with a free tool
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pair.map((t) => (
                <ToolCard key={t!.id} name={t!.name} q={t!.q} href={toolLink(t!)} icon={toolJobs[t!.job].icon} job={t!.job} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec" id="request" aria-label="Request a resource and updates">
        <div className="wrap grid grid-cols-1 gap-5 md:grid-cols-2">
          <RequestForm />
          {s.updatesSignup && (
            <div className="rounded-[20px] border border-coral-100 bg-coral-50 p-6 md:p-7" data-updates>
              <h2 className="m-0 text-[22px] font-extrabold">Email me when resources are updated or rules change</h2>
              <p className="m-0 mt-1.5 mb-4 text-[14px] leading-[1.6] text-body">Optional. One short email when a resource changes or a UK rule changes. The downloads never need it.</p>
              <EmailSignup id="updates" slug="free-resources-updates" consent={updatesConsent} button="Email me updates" label="Email" event="updates_signup" />
            </div>
          )}
        </div>
      </section>

      <section className="pb-[72px]">
        <div className="wrap max-w-[860px]">
          <p className="eyebrow">FAQ</p>
          <h2 className="h2 mb-5">Questions about the free resources</h2>
          <Faq items={s.faq} variant="tools" />
        </div>
      </section>

      <NextStepBand />
    </PageShell>
  );
}

function Hero({ d, count, soon, seo }: { d: PublicResourceData; count: number; soon: number; seo: ReturnType<typeof hubSeo> }) {
  return (
    <>
      <Breadcrumbs seo={seo} separator="›" className="mb-5" />
      <h1 className="m-0 max-w-[820px] text-[clamp(32px,5vw,52px)] leading-[1.05] font-extrabold tracking-[-1.5px]">{d.settings.hero.h1}</h1>
      <p className="lead m-0 mt-4 max-w-[760px]">{d.settings.hero.answer}</p>
      <div className="mt-5 flex flex-wrap gap-2" data-hero-badges>
        <span className="pill bg-white font-bold text-ink">
          {count} free {count === 1 ? "resource" : "resources"}
        </span>
        {soon > 0 && <span className="pill bg-white font-bold text-muted">{soon} coming soon</span>}
        <span className="pill bg-white font-bold text-ink">Updated monthly</span>
        <span className="pill bg-green-100 font-bold text-green">Rules last checked {d.rulesLastChecked ? formatDate(d.rulesLastChecked) : "monthly"}</span>
      </div>
    </>
  );
}
