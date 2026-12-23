import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Tick } from "@/components/ui/Marks";
import { SectionHead } from "@/components/ui/SectionHead";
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
    <PageShell seo={seo} flavor="resources-hub" faq={s.faq} schema={[itemListSchema("Free resources for UK short-let hosts", d.resources)]}>
      <HubBrowser
        cards={cards}
        searchPlaceholder={s.hero.searchPlaceholder}
        hero={<Hero d={d} count={live.length} soon={cards.length - live.length} seo={seo} />}
      >
        {packs.length + soonPacks.length > 0 && (
          <section className="ui-section ui-grey" aria-labelledby="packs" data-packs>
            <div className="wrap">
              <SectionHead eyebrow="Starter packs" lead="A few resources that belong together, in one download.">
                <span id="packs">
                  Not sure where to start? <span className="ui-accent">Get a pack.</span>
                </span>
              </SectionHead>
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
          <section className="ui-section" aria-labelledby="featured" data-featured>
            <div className="wrap">
              <div className="ui-dark grid items-center gap-10 rounded-[36px] p-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:p-14">
                <div className="mx-auto w-full max-w-[280px] rotate-[-3deg]">
                  <Cover card={featured} eager />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-pink px-3 py-1 text-[12px] font-semibold text-navy" data-featured-label>
                      {featured.format === "guide" ? "Start here" : "Featured"}
                    </span>
                    <JobChip job={featured.job} />
                    <FormatChip format={featured.format} />
                    <FreeChip />
                    {featured.isNew && <NewBadge />}
                  </div>
                  <h2 id="featured" className="ui-h2 mt-6 text-[clamp(28px,3.4vw,44px)] text-white">
                    {featuredRes.content.h1 || featured.title}
                  </h2>
                  <p className="ui-lead mt-4 !text-grey-400">{featured.shortAnswer}</p>
                  <p className="m-0 mt-3 text-[13px] text-grey-400">{[featured.count, featured.updated].filter(Boolean).join(" · ")}</p>
                  <Link href={featured.href} className="ui-btn ui-btn-pink mt-8">
                    Get it free
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </HubBrowser>

      {pair.length > 0 && (
        <section className="ui-section" aria-labelledby="pair" data-pair-tools>
          <div className="wrap">
            <SectionHead eyebrow="Free tools">
              <span id="pair">
                Pair it with a <span className="ui-accent">free tool</span>
              </span>
            </SectionHead>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pair.map((t) => (
                <ToolCard key={t!.id} name={t!.name} q={t!.q} href={toolLink(t!)} icon={toolJobs[t!.job].icon} job={t!.job} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="ui-section ui-grey" id="request" aria-label="Request a resource and updates">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-2">
          <RequestForm />
          {s.updatesSignup && (
            <div className="ui-dark rounded-[28px] p-8 md:p-10" data-updates>
              <h2 className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.03em] text-white">Email me when resources are updated or rules change</h2>
              <p className="m-0 mt-2 mb-6 text-[15px] leading-[1.6] text-grey-400">Optional. One short email when a resource changes or a UK rule changes. The downloads never need it.</p>
              <EmailSignup id="updates" slug="free-resources-updates" consent={updatesConsent} button="Email me updates" label="Email" event="updates_signup" dark />
            </div>
          )}
        </div>
      </section>

      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions about the <span className="ui-accent">free resources</span>
            </h2>
          </div>
          <Faq items={s.faq} variant="home" />
        </div>
      </section>

      <NextStepBand />
    </PageShell>
  );
}

function Hero({ d, count, soon, seo }: { d: PublicResourceData; count: number; soon: number; seo: ReturnType<typeof hubSeo> }) {
  return (
    <>
      <Breadcrumbs seo={seo} className="mb-12 md:mb-16" />
      <div className="mx-auto max-w-[920px] text-center">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-grey-700">
          <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
          Rules last checked {d.rulesLastChecked ? formatDate(d.rulesLastChecked) : "monthly"}
        </p>
        <h1 className="ui-h1 text-[clamp(40px,5.4vw,72px)]">{accentLast(d.settings.hero.h1)}</h1>
        <p className="ui-lead mx-auto mt-7 max-w-[720px]">{d.settings.hero.answer}</p>
        <ul className="m-0 mt-8 flex list-none flex-wrap justify-center gap-x-7 gap-y-3 p-0 text-[14px] font-medium text-navy" data-hero-badges>
          <li className="inline-flex items-center gap-2">
            <Tick size={16} />
            {count} free {count === 1 ? "resource" : "resources"}
          </li>
          {soon > 0 && (
            <li className="inline-flex items-center gap-2 text-grey-500">
              <span className="size-2 rounded-full bg-grey-300" aria-hidden="true" />
              {soon} coming soon
            </li>
          )}
          <li className="inline-flex items-center gap-2">
            <Tick size={16} />
            Updated monthly
          </li>
          <li className="inline-flex items-center gap-2">
            <Tick size={16} />
            No sign-up needed
          </li>
        </ul>
      </div>
    </>
  );
}

/** Pink accent on the words after "for", e.g. "Free resources for <UK short-let hosts>"; otherwise the title as is. */
function accentLast(title: string) {
  const i = title.lastIndexOf(" for ");
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i + 5)}
      <span className="ui-accent">{title.slice(i + 5)}</span>
    </>
  );
}
