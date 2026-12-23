import type { ReactNode } from "react";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as directToolPath, toolSlug as directToolSlug } from "@/content/tools/directBookingId";
import { brand } from "@/config/brand";
import { anchors } from "@/config/navigation";
import { prices, showPrice } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { FitSlider, GbpCheck, IncludedAreas, MythCards, PeopleAlsoAsk, SearchSimulator, SearchTabs, StreetCompare } from "./_components/Interactive";
import { honest, host, proof, related, searchMap, sources, steps, traits, versus } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The search". The page behaves like a results page: search-style tabs for
 * navigation, a search bar hero, and every heading introduced by a search-result
 * breadcrumb. Brand palette only.
 */

const sec = "py-20 md:py-[120px]";

/** Search-result breadcrumb shown above each heading: the page's signature. */
function Crumb({ path, icon, dark, center }: { path: string; icon: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <p className={cn("m-0 mb-4 flex items-center gap-2.5 text-[13px]", dark ? "text-grey-400" : "text-grey-500", center && "justify-center")}>
      <span className={cn("inline-flex size-7 flex-none items-center justify-center rounded-full", dark ? "bg-white/10" : "bg-grey-100")}>{icon}</span>
      <span>
        <span className={dark ? "text-white" : "font-medium text-navy"}>{host}</span> › seo › {path}
      </span>
    </p>
  );
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[860px]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[680px]", className)}>{children}</p>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

const ico = (d: ReactNode) => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
    {d}
  </svg>
);
const N = "#14212B";
const P = "#F0595A";

export default function SeoForShortLetsPage() {
  return (
    <>
      {/* HERO */}
      <section className="bg-grey-50">
        <div className="wrap pt-14 pb-24 text-center md:pt-20 md:pb-32">
          <div className="mb-8 flex justify-center">
            <Breadcrumbs seo={seo} />
          </div>
          <h1 className="ui-h1 mx-auto max-w-[980px]">
            Be the place they find <A>when they Google.</A>
          </h1>
          <p className="ui-lead mx-auto mt-7 max-w-[740px]">
            SEO helps your website appear when people search Google for somewhere to stay. It works best for <strong className="font-semibold text-navy">longer stays</strong>: contractors, companies,
            relocations and insurance placements who search directly to avoid OTA fees, then call the host they find. And if you have one to three properties, we’ll tell you honestly:{" "}
            <strong className="font-semibold text-navy">it’s probably not worth it yet.</strong>
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#fit" className="ui-btn ui-btn-primary">
              Check if SEO is right for you
            </a>
            <a href="#check" className="ui-btn ui-btn-secondary">
              Book a 20-minute call
            </a>
          </div>
          {isToolLive(directToolSlug) && (
            <SmartLink href={directToolPath} className="ui-link mt-6 inline-flex text-[15px]" data-direct-tool-link>
              See what platform fees cost you (free tool)
            </SmartLink>
          )}
          <div className="mt-16">
            <SearchSimulator />
          </div>
        </div>
      </section>

      <SearchTabs />

      {/* FIT */}
      <section className={sec} id="fit">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Crumb path="is-it-right-for-you" icon={ico(<path d="M4 20V10l8-6 8 6v10" fill="none" stroke={N} strokeWidth="2.2" strokeLinejoin="round" />)} />
            <H2>
              Is SEO right for you <A>yet?</A>
            </H2>
            <Lead>SEO pays back over months. Whether it’s worth it depends on how many nights you have to fill. Move the slider and we’ll give you our honest answer.</Lead>
            <p className="m-0 mt-8 border-l-2 border-pink pl-5 text-[15px] leading-[1.6] text-grey-500">
              <strong className="font-semibold text-navy">Why we say this:</strong> we’d rather you spend on what makes the biggest difference now. When your portfolio grows, SEO turns into a real
              asset, and we’ll be here.
            </p>
          </div>
          <FitSlider />
        </div>
      </section>

      {/* LONGER STAYS */}
      <section id="longer-stays" className={cn(sec, "ui-dark")}>
        <div className="wrap">
          <Crumb
            dark
            path="longer-stays"
            icon={ico(
              <>
                <rect x="4" y="7" width="16" height="12" rx="2" fill="none" stroke={P} strokeWidth="2" />
                <path d="M9 7V5h6v2" fill="none" stroke={P} strokeWidth="2" />
              </>,
            )}
          />
          <H2>
            Why SEO works best for <A>longer stays</A>
          </H2>
          <Lead>Business and long-stay guests book differently. If your site appears for their searches, you get the call, and the chance to convert them.</Lead>
          <ol className="m-0 mt-14 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {traits.map((t, i) => (
              <li key={t.h} className="flex min-h-[200px] flex-col justify-between rounded-[24px] bg-white/[0.06] p-6">
                <p className="m-0 text-[32px] leading-none font-semibold tracking-[-0.04em] text-pink">{String(i + 1).padStart(2, "0")}</p>
                <div>
                  <p className="m-0 mb-1.5 text-[16px] font-semibold tracking-[-0.01em]">{t.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-400">{t.t}</p>
                </div>
              </li>
            ))}
          </ol>
          <h3 className="m-0 mt-24 mb-6 text-[24px] font-semibold tracking-[-0.025em]">Matching real searches to the pages we build</h3>
          <div className="overflow-hidden rounded-[24px] ring-1 ring-white/10">
            <div className="hidden grid-cols-[1fr_1.3fr_1.6fr] gap-6 bg-white/[0.06] px-6 py-4 text-[13px] font-medium text-grey-400 md:grid">
              <span>Guest type</span>
              <span>What they might search</span>
              <span>The page we build</span>
            </div>
            {searchMap.map((m) => (
              <div key={m.g} className="grid grid-cols-1 gap-2 border-t border-white/10 px-6 py-5 text-[15px] leading-normal md:grid-cols-[1fr_1.3fr_1.6fr] md:gap-6">
                <strong className="font-semibold">{m.g}</strong>
                <span className="flex gap-2.5 text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="mt-[3px] flex-none">
                    <circle cx="11" cy="11" r="7" fill="none" stroke={P} strokeWidth="2.2" />
                    <path d="M16 16l5 5" stroke={P} strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                  {m.s}
                </span>
                <span className="text-grey-400">{m.p}</span>
              </div>
            ))}
          </div>
          <p className="m-0 mt-5 text-[13px] leading-normal text-grey-400">Illustrative searches. We research real search terms for your area before writing anything.</p>
        </div>
      </section>

      {/* WITHOUT SEO: street */}
      <section id="without-seo" className={sec}>
        <div className="wrap">
          <div className="mx-auto mb-12 max-w-[820px] text-center">
            <Crumb center path="without-seo" icon={ico(<path d="M3 20h18M6 20V9h12v11" fill="none" stroke={N} strokeWidth="2" />)} />
            <H2 className="mx-auto">
              A website without SEO is a shop on an <A>unmarked street.</A>
            </H2>
            <Lead className="mx-auto">It exists. But only people who already know your name will find it.</Lead>
          </div>
          <StreetCompare />
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section className={cn(sec, "bg-grey-50")} id="included">
        <div className="wrap">
          <IncludedAreas
            heading={
              <>
                <Crumb path="whats-included" icon={ico(<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={N} strokeWidth="2.4" strokeLinecap="round" />)} />
                <H2>
                  What our SEO <A>includes</A>
                </H2>
                <Lead>Eight areas, one plan. Tap any area to see what we do for you.</Lead>
              </>
            }
          />
        </div>
      </section>

      {/* GBP */}
      <section id="gbp" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Crumb
              path="google-maps-rules"
              icon={ico(
                <>
                  <path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" fill="none" stroke={N} strokeWidth="2" />
                  <circle cx="12" cy="10" r="2" fill={P} />
                </>,
              )}
            />
            <H2>
              Can my holiday home go on <A>Google Maps?</A>
            </H2>
            <Lead>
              Google’s guidelines say rental properties such as vacation homes <strong className="font-semibold text-navy">aren’t eligible</strong> for a Business Profile. A sales or leasing office
              can be, if it meets customers in person during its stated hours.
            </Lead>
            <p className="m-0 mt-4 text-[13px] leading-normal text-grey-500">Source: Google Business Profile Help, Business eligibility and ownership guidelines.</p>
            <figure className="m-0 mt-10 border-t border-grey-200 pt-8">
              <p className="m-0 mb-4 text-[15px] leading-[1.6] text-grey-500">
                For eligible businesses, local ranking is mainly based on <strong className="font-semibold text-navy">relevance, distance and prominence</strong>. Google says:
              </p>
              <blockquote className="m-0 text-[28px] leading-[1.2] font-semibold tracking-[-0.03em] text-navy">
                <span className="text-pink">“</span>There’s no way to request or pay for a better local ranking on Google.<span className="text-pink">”</span>
              </blockquote>
              <figcaption className="mt-3 text-[13px] leading-normal text-grey-500">Google Business Profile Help, How Google determines local ranking.</figcaption>
            </figure>
          </div>
          <div className="rounded-[32px] bg-grey-50 p-7 md:p-10">
            <p className="m-0 mb-1 text-[13px] font-medium text-grey-500">Quick eligibility check</p>
            <p className="m-0 mb-6 text-[24px] font-semibold tracking-[-0.025em] text-navy">What are you hoping to list?</p>
            <GbpCheck />
            <p className="m-0 mt-5 text-[13px] leading-[1.55] text-grey-500">
              Professional property managers may also appear on Google Vacation Rentals through an approved connectivity provider.{" "}
              <SmartLink href={anchors.service("website")} className="font-semibold text-navy underline underline-offset-4">
                See direct booking websites
              </SmartLink>
              .
            </p>
          </div>
        </div>
      </section>

      {/* SEO vs GEO */}
      <section id="seo-vs-geo" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[860px] text-center">
            <Crumb center path="seo-vs-geo" icon={ico(<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={P} />)} />
            <H2 className="mx-auto">
              SEO vs GEO: what about <A>AI search?</A>
            </H2>
            <Lead className="mx-auto">GEO (generative engine optimisation) means optimising for AI answers, like Google’s AI Overviews and AI Mode, or ChatGPT. Here’s what Google itself says:</Lead>
          </div>
          <figure className="mx-auto mb-14 max-w-[920px] rounded-[32px] bg-white px-7 py-10 text-center md:px-14 md:py-14">
            <span className="mx-auto mb-6 flex size-11 items-center justify-center rounded-full bg-navy">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={P} />
              </svg>
            </span>
            <blockquote className="m-0 text-[26px] leading-[1.2] font-semibold tracking-[-0.03em] text-navy md:text-[34px]">
              “Optimizing for generative AI search is optimizing for the search experience, and thus still SEO.”
            </blockquote>
            <figcaption className="mt-5 text-[13px] text-grey-500">Google Search Central, Optimizing your website for generative AI features (updated July 2026)</figcaption>
          </figure>
          <div className="mb-20 grid grid-cols-1 gap-3 md:grid-cols-3">
            {versus.map((v) => (
              <div key={v.k} className="rounded-[28px] bg-white p-7">
                <p className="m-0 mb-6 text-[17px] font-semibold tracking-[-0.015em] text-navy">{v.k}</p>
                <p className="m-0 mb-1 text-[12px] font-medium text-grey-500">SEO</p>
                <p className="m-0 mb-5 text-[15px] leading-normal text-grey-700">{v.seo}</p>
                <p className="m-0 mb-1 text-[12px] font-medium text-pink">GEO / AI search</p>
                <p className="m-0 text-[15px] leading-normal text-grey-700">{v.geo}</p>
              </div>
            ))}
          </div>
          <h3 className="m-0 mb-8 text-center text-[24px] font-semibold tracking-[-0.025em] text-navy">Myth or fact? Tap a card.</h3>
          <MythCards />
          <p className="m-0 mt-5 text-center text-[13px] leading-normal text-grey-500">
            Source: Google Search Central, AI optimisation guide. Google says Search doesn’t use llms.txt; other services may.
          </p>
          <div className="ui-dark mx-auto mt-12 max-w-[860px] rounded-[28px] px-8 py-7 text-[17px] leading-[1.6]">
            <strong className="font-semibold text-pink">Our approach:</strong> one strategy for both. Clear, accurate, first-hand pages about your properties and area, consistent business details
            everywhere, and genuine reviews. That’s what search engines and AI tools can trust and quote.
          </div>
        </div>
      </section>

      {/* PROCESS + EXPECTATIONS */}
      <section id="process" className={sec}>
        <div className="wrap">
          <Crumb path="how-we-work" icon={ico(<path d="M4 18l5-6 4 3 7-9" fill="none" stroke={N} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />)} />
          <H2>
            Months, <A>not weeks.</A>
          </H2>
          <Lead>SEO compounds. Here’s how we work, and why it’s a slow climb rather than a switch.</Lead>
          <div className="relative mt-14">
            <svg viewBox="0 0 1124 200" width="100%" height="200" aria-hidden="true" preserveAspectRatio="none" className="hidden md:block">
              <path d="M0 190 C 300 188, 500 170, 700 120 S 1000 20, 1124 10 L 1124 200 L 0 200 Z" fill="#F5F5F7" />
              <path d="M0 190 C 300 188, 500 170, 700 120 S 1000 20, 1124 10" fill="none" stroke={P} strokeWidth="3" strokeLinecap="round" />
            </svg>
            <ol className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3 md:mt-6 lg:grid-cols-6 lg:gap-4">
              {steps.map((s) => (
                <li key={s.h} className="border-t border-navy pt-4">
                  <p className="m-0 mb-1 text-[12px] font-medium text-pink">{s.n}</p>
                  <p className="m-0 mb-1.5 text-[17px] font-semibold tracking-[-0.015em] text-navy">{s.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{s.t}</p>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-5 text-[13px] leading-normal text-grey-500">The curve is illustrative, not a forecast.</p>
          </div>
          <div className="mt-20 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {honest.map((h) => (
              <div key={h.b} className="rounded-[24px] bg-grey-50 p-6">
                <p className="m-0 mb-2 text-[17px] leading-[1.3] font-semibold tracking-[-0.015em] text-navy">{h.b}</p>
                <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{h.t}</p>
              </div>
            ))}
          </div>
          <div className="ui-dark mt-3 flex flex-wrap items-center gap-4 rounded-[24px] px-7 py-6">
            <span className="rounded-full bg-pink px-3 py-1 text-[12px] font-semibold text-navy">Red flag</span>
            <span className="flex-1 text-[16px] leading-normal">
              If an SEO company guarantees a #1 ranking, Google’s advice is to <strong className="font-semibold">find someone else</strong>. “No one can guarantee a #1 ranking on Google.”
            </span>
            <span className="text-[12px] text-grey-400">Google Search Central, Do you need an SEO?</span>
          </div>
        </div>
      </section>

      {/* PROOF + PRICING */}
      <section className={cn(sec, "bg-grey-50")} id="check">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Crumb path="results" icon={ico(<path d="M4 20h16M7 16V10M12 16V6M17 16v-4" stroke={N} strokeWidth="2.2" strokeLinecap="round" />)} />
            <H2>
              Real results, <A>real data only.</A>
            </H2>
            <Lead>Anonymised client examples, shared with permission. Before and after compares the same months.</Lead>
            <div className="mt-10 grid gap-3">
              {proof.map((p) => (
                <div key={p.c} className="grid grid-cols-[1.4fr_1fr_1fr] items-center gap-3 rounded-[22px] bg-white px-6 py-5">
                  <div>
                    <p className="m-0 text-[15px] font-semibold text-navy">{p.c}</p>
                    <p className="m-0 mt-0.5 text-[13px] text-grey-500">{p.f}</p>
                  </div>
                  <div>
                    <p className="m-0 text-[11px] font-medium text-grey-500">Before</p>
                    <p className="m-0 text-[14px] font-semibold text-navy">{p.b}</p>
                  </div>
                  <div>
                    <p className="m-0 text-[11px] font-medium text-pink">After</p>
                    <p className="m-0 text-[14px] font-semibold text-navy">{p.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="ui-dark rounded-[32px] p-8 md:p-10">
            <p className="m-0 mb-6 inline-flex items-center gap-2 text-[13px] font-medium text-grey-400">
              <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
              Part of the Grow package
            </p>
            <p className="m-0 mb-1 text-[17px] text-grey-300">SEO for short lets</p>
            <p className="m-0 mb-5 text-[60px] leading-none font-bold tracking-[-0.05em]">
              {showPrice(prices.seoMonthly)}
              <span className="ml-1 text-[18px] font-medium tracking-normal text-grey-400">/month</span>
            </p>
            <p className="m-0 mb-8 text-[15px] leading-[1.6] text-grey-400">After a free SEO check. Minimum term [X] months. Alongside direct booking websites and social media.</p>
            <div className="grid gap-2.5">
              <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-pink w-full">
                Get a free SEO check
              </SmartLink>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light w-full">
                Book a 20-minute call
              </SmartLink>
            </div>
            <p className="m-0 mt-6 text-[13px] leading-[1.6] text-grey-400">
              Have 1–3 properties? Start with{" "}
              <SmartLink href={anchors.service("listing")} className="text-white underline underline-offset-4 hover:text-white">
                listing optimisation
              </SmartLink>{" "}
              or a{" "}
              <SmartLink href={anchors.service("website")} className="text-white underline underline-offset-4 hover:text-white">
                direct booking website
              </SmartLink>{" "}
              instead.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap max-w-[880px]">
          <Crumb
            path="faq"
            icon={ico(
              <>
                <circle cx="12" cy="12" r="9" fill="none" stroke={N} strokeWidth="2" />
                <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" fill="none" stroke={N} strokeWidth="2" strokeLinecap="round" />
              </>,
            )}
          />
          <H2 className="mb-12">
            People also <A>ask</A>
          </H2>
          <PeopleAlsoAsk />
          <div className="mt-10 flex flex-wrap gap-2">
            <span className="mr-1.5 self-center text-[13px] font-medium text-grey-500">Related:</span>
            {related.map((r) => (
              <SmartLink key={r.label} href={r.href} className="rounded-full bg-grey-100 px-4 py-2 text-[14px] font-medium text-navy no-underline transition-colors hover:bg-navy hover:text-white">
                {r.label}
              </SmartLink>
            ))}
          </div>
          <p className="m-0 mt-8 text-[13px] leading-[1.7] text-grey-500">
            <strong className="font-semibold text-navy">Sources:</strong> {sources} {reviewedBy("November 2026")}
          </p>
        </div>
      </section>
    </>
  );
}
