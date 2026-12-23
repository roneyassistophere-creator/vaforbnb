import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { isToolLive, toolBySlug, toolLink } from "@/content/tools/catalog";
import { toolSlug as titleCheckerSlug } from "@/content/tools/titleCheckerId";
import { toolSlug as photoShotListSlug } from "@/content/tools/photoShotListId";
import { toolSlug as descriptionBuilderSlug } from "@/content/tools/descriptionBuilderId";
import { AiSimulator, AuditForm, PhotoTourNav, ReadinessCheck } from "./_components/Interactive";
import {
  amenities,
  auditItems,
  competitorChecks,
  cover,
  descSteps,
  events,
  facts,
  faq,
  funnel,
  guestFavourite,
  honest,
  included,
  keyPoints,
  launched,
  longStayGuests,
  oldNew,
  packageCta,
  photoMistakes,
  photoTour,
  platforms,
  process,
  proof,
  ranking,
  related,
  rules8,
  sources,
  struggle,
  titles,
  topFive,
} from "./content";
import { seo } from "./seo";

/*
 * Theme: "The gallery". The page is built like a listing: a photo grid hero with numbered
 * annotation pins, a sticky photo-tour strip, gallery tiles and captions. Brand palette only.
 */

const sec = "py-20 md:py-[120px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[820px]", className)}>{children}</h2>;
}

function H3({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("m-0 mb-6 text-[26px] leading-[1.2] font-bold tracking-[-0.03em] text-navy md:text-[30px]", className)}>{children}</h3>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[660px]", className)}>{children}</p>;
}

function Src({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={cn("m-0 mt-5 text-[12px] leading-[1.6]", dark ? "text-white/45" : "text-grey-500")}>{children}</p>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

/** Numbered annotation pin: the page's signature. */
function Pin({ n, className }: { n: number; className?: string }) {
  return (
    <span
      className={cn("flex size-7 flex-none items-center justify-center rounded-full bg-pink text-[12px] font-semibold text-white shadow-[0_0_0_4px_rgba(255,255,255,0.9)] tabular-nums", className)}
      aria-hidden="true"
    >
      {n}
    </span>
  );
}

function Tick() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#F0595A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ToolCard({ data, children, href, cta }: { data: Record<string, string>; children: ReactNode; href: string; cta: string }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[24px] border border-grey-200 bg-white p-6 md:px-8" {...data}>
      <p className="m-0 max-w-[680px] text-[15px] leading-[1.6] text-grey-700">{children}</p>
      <SmartLink href={href} className="ui-btn ui-btn-primary ui-btn-sm">
        {cta}
      </SmartLink>
    </div>
  );
}

const annotations = [
  { n: 1, h: "Cover photo", t: "The canal view, not the hallway" },
  { n: 2, h: "Title", t: "43 of 50 characters, front-loaded" },
  { n: 3, h: "AI summary", t: "Built only from facts the listing gives" },
  { n: 4, h: "Amenities", t: "Every true filter ticked" },
];

export default function ListingOptimisationPage() {
  return (
    <>
      <PhotoTourNav />

      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="wrap pt-14 pb-20 md:pt-20 md:pb-28">
          <div className="mx-auto max-w-[980px] text-center">
            <div className="mb-8 flex justify-center">
              <Breadcrumbs seo={seo} />
            </div>
            <h1 className="ui-h1">
              Airbnb listing optimisation for UK hosts, <A>ready for AI search</A>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[760px]">
              Airbnb’s new AI search lets guests describe what they need, like “a quiet flat near the station with a desk”. It’s starting in the US. Listings with clear, specific, consistent facts are
              easiest to match. We make every part of yours work harder: cover photo, photo order, title, description, amenities, longer-stay settings and event updates.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="#audit" className="ui-btn ui-btn-primary">
                Get a free AI-readiness audit
              </a>
              <a href="#ai" className="ui-btn ui-btn-secondary">
                What AI search changes
              </a>
            </div>
          </div>

          {/* Annotated listing */}
          <div className="mx-auto mt-16 grid max-w-[1100px] grid-cols-1 items-center gap-10 md:mt-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
            <div className="relative" aria-hidden="true">
              <div className="grid h-[300px] grid-cols-4 grid-rows-2 gap-2 md:h-[400px]">
                <div className="relative col-span-2 row-span-2 overflow-hidden rounded-l-[28px] bg-grey-200">
                  <div className="absolute inset-x-0 bottom-0 h-[38%] bg-grey-300" />
                  <div className="absolute bottom-[38%] left-[12%] h-[40%] w-[46%] rounded-t-[10px] bg-grey-100" />
                  <div className="absolute bottom-[56%] left-[18%] size-[12%] rounded-[4px] bg-grey-300" />
                  <div className="absolute bottom-[56%] left-[38%] size-[12%] rounded-[4px] bg-grey-300" />
                  <div className="absolute right-[10%] bottom-[38%] h-[52%] w-[26%] rounded-t-[10px] bg-white/70" />
                  <Pin n={1} className="absolute top-5 left-5" />
                </div>
                <div className="bg-grey-100" />
                <div className="rounded-tr-[28px] bg-grey-300" />
                <div className="bg-grey-300" />
                <div className="relative rounded-br-[28px] bg-grey-100">
                  <Pin n={4} className="absolute right-4 bottom-4" />
                </div>
              </div>
              <div className="mt-5 px-1">
                <div className="mb-1 flex items-center gap-3">
                  <Pin n={2} />
                  <p className="m-0 text-[20px] font-semibold tracking-[-0.02em] text-navy">Canal-view flat · free parking · fast Wi-Fi</p>
                </div>
                <p className="m-0 mb-4 pl-10 text-[14px] text-grey-400 line-through">Lovely 2 Bed Flat in Manchester</p>
                <div className="flex items-start gap-3 rounded-[18px] bg-grey-50 p-4">
                  <Pin n={3} />
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-700">
                    <strong className="font-semibold text-navy">AI summary (how AI search may describe you):</strong> quiet top-floor flat · desk + 300 Mbps Wi-Fi · 4-min walk to Piccadilly · free
                    parking
                  </p>
                </div>
              </div>
            </div>
            <div>
              <p className="m-0 mb-5 text-[13px] font-medium text-grey-500">How guests see you in search · example</p>
              <ol className="m-0 list-none border-t border-navy p-0">
                {annotations.map((a) => (
                  <li key={a.n} className="flex items-start gap-4 border-b border-grey-200 py-4">
                    <Pin n={a.n} />
                    <span>
                      <span className="block text-[16px] font-semibold text-navy">{a.h}</span>
                      <span className="block text-[14px] text-grey-500">{a.t}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-5 text-[13px] text-grey-500">
                Reviewed by <strong className="font-semibold text-navy">{brand.team.founder.name}</strong>, {brand.team.founder.role} · Updated November 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KEY POINTS */}
      <section className="bg-grey-50 py-16 md:py-20">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[15px] font-semibold text-navy">Key points · 10-second read</p>
            <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-grey-700">Airbnb 2026 Fall Update</span>
          </div>
          <div className="grid grid-cols-1 border-t border-navy sm:grid-cols-2 lg:grid-cols-5">
            {keyPoints.map((k, i) => (
              <div key={k} className={cn("pt-6 pr-6 pb-2", i > 0 && "lg:border-l lg:border-grey-200 lg:pl-6")}>
                <p className="m-0 mb-3 text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <p className="m-0 text-[15px] leading-[1.55] text-grey-700">{k}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FACTS */}
      <section className="ui-dark py-16 md:py-20">
        <div className="wrap">
          <p className="m-0 mb-10 text-[14px] font-medium text-white/60">Airbnb’s own numbers, in one place</p>
          <div className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.n} className={cn("pr-6", i > 0 && "lg:border-l lg:border-white/10 lg:pl-8")}>
                <p className="m-0 mb-3 text-[48px] leading-none font-bold tracking-[-0.045em] text-white tabular-nums md:text-[64px]">{f.n}</p>
                <p className="m-0 max-w-[240px] text-[14px] leading-[1.5] text-white/60">{f.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI SEARCH */}
      <section id="ai" className={sec}>
        <div className="wrap">
          <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>New · AI search</Label>
              <H2>
                Airbnb’s AI search is changing <A>how guests find listings</A>
              </H2>
            </div>
            <Lead className="mt-0">
              Guests can now <strong className="text-navy">“search across homes, experiences, and services using your own words or voice.”</strong> It’s starting in the US. Airbnb hasn’t announced a
              UK date, and we won’t guess one, but hosts who prepare now will be ready on day one.
            </Lead>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {launched.map((l) => (
              <div key={l.k} className={cn("flex flex-col justify-between gap-6 rounded-[24px] p-6 sm:min-h-[220px]", l.dark ? "bg-navy text-white" : "bg-grey-50 text-navy")}>
                <p className={cn("m-0 flex items-center gap-2 text-[13px] font-semibold", l.dark ? "text-[#F8A3A4]" : "text-pink")}>{l.k}</p>
                <div>
                  <p className="m-0 mb-2 text-[16px] leading-[1.35] font-semibold">{l.h}</p>
                  <p className={cn("m-0 text-[14px] leading-[1.55]", l.dark ? "text-white/65" : "text-grey-500")}>{l.t}</p>
                </div>
              </div>
            ))}
          </div>
          <Src>Sources: Airbnb Newsroom, Airbnb 2026 Fall Update (30 September 2026); Skift, 30 September 2026 (US-only availability).</Src>

          <AiSimulator />

          {/* old vs new + struggle */}
          <div className="mt-24 grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <Label>Old search vs AI search</Label>
              <H3>The search pattern is changing</H3>
              <div className="border-t border-navy">
                {oldNew.map((o) => (
                  <div key={o.k} className="grid grid-cols-1 gap-2 border-b border-grey-200 py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-5">
                    <span className="text-[14px] font-semibold text-navy">{o.k}</span>
                    <span className="text-[14px] leading-[1.55]">
                      <span className="mb-1 block text-grey-400 line-through decoration-grey-300">{o.a}</span>
                      <span className="font-medium text-navy">{o.b}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-[20px] bg-grey-50 p-5 text-[15px] leading-[1.6] text-grey-700">
                <strong className="text-navy">An honest note:</strong> Airbnb hasn’t published exactly how AI search ranks or matches listings. What’s certain: an AI can only match, summarise and
                compare the information your listing gives it. That’s what we optimise for, and we’ll update this page as Airbnb shares more.
              </div>
            </div>
            <div>
              <Label>Who will struggle</Label>
              <H3>Five listing habits that won’t survive AI search</H3>
              <div className="border-t border-navy">
                {struggle.map((w) => (
                  <div key={w.b} className="flex gap-4 border-b border-grey-200 py-4">
                    <span className="flex size-6 flex-none items-center justify-center rounded-full bg-[#FDECEC] text-[13px] font-semibold text-pink" aria-hidden="true">
                      ×
                    </span>
                    <p className="m-0 text-[15px] leading-[1.55] text-grey-700">
                      <strong className="text-navy">{w.b}</strong> {w.t}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 8 rules */}
          <div className="mt-24">
            <Label>Our 8 rules for an AI-ready listing</Label>
            <H3>
              Write for people. <A>Make it readable for AI.</A>
            </H3>
            <div className="grid grid-cols-1 border-t border-l border-grey-200 sm:grid-cols-2 lg:grid-cols-4">
              {rules8.map((r, i) => (
                <div key={r.h} className="border-r border-b border-grey-200 p-6">
                  <p className="m-0 mb-3 text-[12px] font-semibold text-pink tabular-nums">Rule {i + 1}</p>
                  <p className="m-0 mb-2 text-[17px] leading-[1.3] font-semibold text-navy">{r.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{r.t}</p>
                </div>
              ))}
            </div>
          </div>

          {/* before/after + readiness */}
          <div className="mt-24 grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <Label>Before and after</Label>
              <H3>
                Same flat. <A>One version AI can match.</A>
              </H3>
              <div className="mb-3 rounded-[24px] bg-grey-50 p-6">
                <p className="m-0 mb-2 text-[12px] font-medium text-grey-500">Before · vague</p>
                <p className="m-0 text-[16px] leading-[1.65] text-grey-500">Cosy flat in a great location, close to everything. Perfect for business or leisure. Fast Wi-Fi and parking available.</p>
              </div>
              <div className="rounded-[24px] bg-navy p-6 text-white">
                <p className="m-0 mb-2 text-[12px] font-medium text-[#F8A3A4]">After · AI-ready, still human</p>
                <p className="m-0 text-[16px] leading-[1.65]">
                  Quiet top-floor flat with double glazing, a 12-minute walk to [Station name]. A proper desk (120 cm) with 300 Mbps Wi-Fi, a king bed with blackout blinds, and free parking for one
                  car. Ideal for work trips and couples.
                </p>
              </div>
              <Src>Example only (invented property).</Src>
              <div className="mt-6 rounded-[20px] border border-dashed border-pink/60 p-5 text-[15px] leading-[1.6] text-grey-700">
                <strong className="text-navy">Why prepare before the UK launch?</strong> Rewriting a description is quick. Captioning 30 photos, re-shooting rooms, checking every amenity and fixing
                contradictions across platforms takes time. Start now and you’re ready the day AI search reaches UK guests.
              </div>
            </div>
            <ReadinessCheck />
          </div>
        </div>
      </section>

      {/* INCLUDED */}
      <section id="included" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Label>What’s included</Label>
          <H2>
            Ten areas we audit, <A>fix and maintain</A>
          </H2>
          <Lead>From the first photo guests see in search to the platforms you list on. You approve every change before it goes live.</Lead>
          <div className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
            {included.map((i, idx) => (
              <div key={i.h} className={cn("flex flex-col justify-between gap-5 rounded-[22px] p-5 sm:min-h-[220px]", idx === 0 ? "bg-navy text-white" : "bg-white text-navy")}>
                <span className={cn("flex size-9 items-center justify-center rounded-[10px] text-[12px] font-semibold tabular-nums", idx === 0 ? "bg-pink text-white" : "bg-grey-100 text-grey-700")}>
                  {i.n}
                </span>
                <div>
                  <h3 className="m-0 mb-1.5 text-[16px] leading-[1.3] font-semibold">{i.h}</h3>
                  <p className={cn("m-0 text-[13px] leading-[1.5]", idx === 0 ? "text-white/65" : "text-grey-500")}>{i.t}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DIAGNOSE */}
      <section id="diagnose" className={sec}>
        <div className="wrap">
          <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Step one</Label>
              <H2>
                Diagnose <A>before you change anything</A>
              </H2>
            </div>
            <Lead className="mt-0">
              Most hosts react to slow bookings by dropping the price. Airbnb’s performance data splits the guest journey into stages, and each stage points to a different fix.
            </Lead>
          </div>
          <div className="grid gap-3">
            {funnel.map((s, i) => (
              <div key={s.h} className="grid grid-cols-1 items-center gap-4 rounded-[24px] border border-grey-200 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-10 md:p-7">
                <div>
                  <p className="m-0 mb-1 text-[12px] text-grey-500 tabular-nums">Stage {i + 1}</p>
                  <h3 className="m-0 mb-2 text-[20px] font-semibold tracking-[-0.02em] text-navy">{s.h}</h3>
                  <p className="m-0 mb-3 text-[14px] leading-[1.55] text-grey-500">{s.t}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-700">
                    <strong className="text-navy">If weak, look at:</strong> {s.fix}
                  </p>
                </div>
                <div className="h-12 overflow-hidden rounded-[12px] bg-grey-50" aria-hidden="true">
                  <div className={cn("h-12 rounded-[12px]", i === 0 ? "bg-navy" : i === 1 ? "bg-grey-400" : "bg-pink")} style={{ width: s.w }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-wrap items-center gap-6 rounded-[24px] bg-navy p-7 text-white">
              <p className="m-0 text-[56px] leading-none font-bold tracking-[-0.05em] text-pink tabular-nums">1 in 47</p>
              <div className="flex-[1_1_220px]">
                <p className="m-0 mb-1.5 text-[16px] font-semibold">first-page search impressions turns into a booking</p>
                <p className="m-0 text-[12px] leading-[1.5] text-white/55">Median across 24,000+ US listings, Uplisting and IntelliHost, May 2026. A guide, not a UK benchmark.</p>
              </div>
            </div>
            <div className="rounded-[24px] bg-grey-50 p-7">
              <p className="m-0 mb-2 text-[17px] font-semibold text-navy">Our rule: one big change at a time</p>
              <p className="m-0 text-[15px] leading-[1.6] text-grey-700">Change the cover photo, wait 2 to 3 weeks, compare the data. Change everything at once and you never know what worked.</p>
            </div>
          </div>
          <Src>Source: Airbnb Help, Understanding performance data for conversion.</Src>
        </div>
      </section>

      {/* RANKING */}
      <section id="ranking" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>How search works</Label>
            <H2>
              What Airbnb says <A>it ranks on</A>
            </H2>
            <Lead>
              Airbnb publishes its main ranking factors. It says they are not weighted equally, and that <strong className="text-navy">price, quality and popularity</strong> have the strongest
              influence.
            </Lead>
            <Src>Source: Airbnb Resource Centre, How search works on Airbnb.</Src>
          </div>
          <div className="rounded-[28px] bg-white p-6 md:p-8">
            <div className="hidden grid-cols-[160px_minmax(0,1fr)] gap-4 border-b border-navy pb-3 text-[12px] font-medium text-grey-500 md:grid">
              <span>Factor</span>
              <span>What we optimise</span>
            </div>
            {ranking.map((r, i) => (
              <div key={r.f} className="grid grid-cols-1 gap-1 border-b border-grey-200 py-4 last:border-b-0 md:grid-cols-[160px_minmax(0,1fr)] md:gap-4">
                <span className="flex items-center gap-2 text-[15px] font-semibold text-navy">
                  {i < 3 && <span className="size-1.5 rounded-full bg-pink" aria-hidden="true" />}
                  {r.f}
                </span>
                <span className="text-[14px] leading-[1.55] text-grey-500">{r.o}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PHOTOS */}
      <section id="photos" className={sec}>
        <div className="wrap">
          <Label>Photos</Label>
          <H2>
            Win the click, <A>then win the booking</A>
          </H2>
          <Lead>Your first photo is the big image in search. Your first five make the grid at the top of your listing. Airbnb’s advice: “Make sure the first one is amazing.”</Lead>
          <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
            <div className="grid grid-cols-2 gap-2 md:h-[380px] md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2">
              <div className="col-span-2 flex min-h-[200px] flex-col justify-between rounded-[20px] bg-navy p-5 text-white md:col-span-1 md:row-span-2 md:rounded-l-[28px] md:rounded-r-none">
                <Pin n={1} />
                <span className="text-[18px] font-semibold tracking-[-0.015em]">Cover: your standout feature</span>
              </div>
              {topFive.map((p, i) => (
                <div
                  key={p.n}
                  className={cn(
                    "flex min-h-[120px] flex-col justify-between rounded-[16px] p-4 md:rounded-none",
                    i % 2 ? "bg-grey-200" : "bg-grey-100",
                    i === 1 && "md:rounded-tr-[28px]",
                    i === 3 && "md:rounded-br-[28px]",
                  )}
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-white text-[12px] font-semibold text-navy tabular-nums">{p.n}</span>
                  <span className="text-[14px] font-semibold text-navy">{p.t}</span>
                </div>
              ))}
            </div>
            <div>
              <H3 className="text-[24px] md:text-[26px]">The cover photo</H3>
              <div className="border-t border-navy">
                {cover.map((c) => (
                  <p key={c.b} className="m-0 flex gap-3 border-b border-grey-200 py-4 text-[15px] leading-[1.55] text-grey-700">
                    <Tick />
                    <span>
                      <strong className="text-navy">{c.b}</strong> {c.t}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[28px] bg-grey-50 p-7 md:p-8">
              <h3 className="m-0 mb-5 text-[19px] font-semibold text-navy">Airbnb’s photo tour, done properly</h3>
              {photoTour.map((t, i) => (
                <p key={t} className="m-0 mb-3 flex gap-3 text-[15px] leading-[1.55] text-grey-700">
                  <span className="mt-0.5 w-5 flex-none text-[12px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {t}
                </p>
              ))}
            </div>
            <div className="rounded-[28px] border border-grey-200 p-7 md:p-8">
              <h3 className="m-0 mb-5 text-[19px] font-semibold text-navy">Photo mistakes we fix</h3>
              {photoMistakes.map((m) => (
                <p key={m} className="m-0 mb-3 flex gap-3 text-[15px] leading-[1.55] text-grey-700">
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="mt-1 flex-none">
                    <path d="M6 6l12 12M18 6L6 18" stroke="#A1A1A6" strokeWidth="2.6" strokeLinecap="round" />
                  </svg>
                  {m}
                </p>
              ))}
            </div>
          </div>
          {isToolLive(photoShotListSlug) && (
            <ToolCard data={{ "data-photo-planner-link": "" }} href={toolLink(toolBySlug(photoShotListSlug)!)} cta="Plan my photos (free tool)">
              <strong className="text-navy">Plan your own shoot.</strong> Our free planner gives you your photo order, a shot list for every room and captions with your real details.
            </ToolCard>
          )}
          <Src>Source: Airbnb Resource Centre, How to organise listing photos into a home tour.</Src>
        </div>
      </section>

      {/* TITLE */}
      <section id="title" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Label>Title</Label>
          <H2>
            Under 50 characters, <A>front-loaded</A>
          </H2>
          <Lead>
            Airbnb recommends fewer than 50 characters, because longer titles get cut off. No capitals on every word, no emojis, and don’t repeat the city or bed count: search already shows them.
          </Lead>
          <div className="mt-10 flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-navy px-5 py-3 text-[15px] font-semibold text-white">Standout feature</span>
            <span className="text-[20px] font-semibold text-pink">+</span>
            <span className="rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-navy">Who it’s ideal for, or a key benefit</span>
            <span className="text-[20px] font-semibold text-pink">+</span>
            <span className="rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-navy">Location hook</span>
          </div>
          <div className="mt-10 overflow-hidden rounded-[28px] bg-white">
            {titles.map((t) => (
              <div key={t.weak} className="grid grid-cols-1 items-center gap-x-8 gap-y-2 border-b border-grey-200 px-6 py-5 last:border-b-0 md:grid-cols-[1fr_1.3fr_1fr] md:px-8">
                <span className="text-[14px] text-grey-400 line-through">{t.weak}</span>
                <span className="flex flex-wrap items-center gap-2.5 text-[16px] font-semibold text-navy">
                  {t.good}
                  <span className="rounded-full bg-grey-100 px-2 py-0.5 text-[11px] font-semibold text-grey-700 tabular-nums">{t.len}/50</span>
                </span>
                <span className="text-[14px] leading-[1.5] text-grey-500">{t.why}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <p className="m-0 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">The data:</strong> in a 2026 study of 70,000+ US two-bed listings, titles of 1 to 20 characters sat about 7% below their area’s median nightly rate. The
              authors stress it’s a correlation, not proof. Use the space you have, wisely.
            </p>
            <p className="m-0 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Seasonal tip:</strong> swap one phrase for an event, like “walk to the Christmas market” or “10 min to the racecourse”, then switch back afterwards.
            </p>
          </div>
          {isToolLive(titleCheckerSlug) && (
            <ToolCard data={{ "data-title-checker-link": "" }} href={toolLink(toolBySlug(titleCheckerSlug)!)} cta="Check my title (free tool)">
              <strong className="text-navy">Check your own title in a minute.</strong> Our free checker counts characters, flags capitals, emoji and repeated details, and suggests titles that fit.
            </ToolCard>
          )}
          <Src>Sources: Airbnb, Guidelines for writing your listing title; IntelliHost, title length study (US data).</Src>
        </div>
      </section>

      {/* DESCRIPTION */}
      <section id="description" className={sec}>
        <div className="wrap">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <Label>Description</Label>
              <H2>
                Answer questions <A>before guests ask them</A>
              </H2>
              <Lead>The main description holds 500 characters, and it’s what most guests read. Sell here; put the detail in the other sections.</Lead>
              <ol className="m-0 mt-8 list-none border-t border-navy p-0">
                {descSteps.map((d, i) => (
                  <li key={d.b} className="flex items-start gap-4 border-b border-grey-200 py-4">
                    <Pin n={i + 1} className="shadow-none" />
                    <p className="m-0 mt-0.5 text-[15px] leading-[1.55] text-grey-700">
                      <strong className="text-navy">{d.b}</strong> {d.t}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <div className="rounded-[28px] border border-grey-200 p-7 md:p-8">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-[13px] font-medium text-grey-500">Example description</span>
                  <span className="rounded-full bg-grey-100 px-2.5 py-1 text-[12px] font-semibold text-grey-700 tabular-nums">418 / 500</span>
                </div>
                <p className="m-0 text-[16px] leading-[1.75] text-navy">
                  Wake up to canal views in this bright 2-bed flat, a 4-minute walk from Piccadilly station. Perfect for couples, small families and work trips: a king bed, a sofa bed, a proper desk
                  and 300 Mbps Wi-Fi. Free secure parking for one car, self check-in, and a fully equipped kitchen. Bars and cafes on the doorstep, and the city centre 10 minutes away on foot. Book
                  your dates; we look forward to hosting you.
                </p>
              </div>
              <div className="mt-4 rounded-[24px] bg-grey-50 p-6">
                <p className="m-0 text-[15px] leading-[1.6] text-grey-700">
                  <strong className="text-navy">Honest note on keywords:</strong> Airbnb matches guests mainly on location, dates, price and filters. Your description drives the decision to book more
                  than your ranking. Write for people first. With AI search (live in the US since the 2026 Fall Update), clear, specific facts matter even more, because they’re what AI can match and
                  summarise. Say the downsides too (stairs, street noise): it protects your accuracy rating.
                </p>
              </div>
            </div>
          </div>
          {isToolLive(descriptionBuilderSlug) && (
            <ToolCard data={{ "data-description-builder-link": "" }} href={toolLink(toolBySlug(descriptionBuilderSlug)!)} cta="Build my description (free tool)">
              <strong className="text-navy">Write your own in three minutes.</strong> Our free builder turns your facts into all four description sections, within the limits and with no vague words.
            </ToolCard>
          )}
        </div>
      </section>

      {/* AMENITIES */}
      <section id="amenities" className={cn(sec, "ui-dark")}>
        <div className="wrap">
          <Label>Amenities</Label>
          <H2>
            Show up in every filter <A>you qualify for</A>
          </H2>
          <Lead>Guests filter by amenities, so one missing tick can hide you from a search. Airbnb’s most-searched amenities worldwide in 2025:</Lead>
          <ol className="m-0 mt-12 grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-3 lg:grid-cols-5">
            {amenities.map((a, i) => (
              <li key={a.h} className="flex min-h-[150px] flex-col justify-between gap-4 rounded-[22px] bg-white/[0.06] p-5">
                <span className="text-[12px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="mb-1 block text-[17px] font-semibold text-white">{a.h}</span>
                  <span className="block text-[13px] leading-[1.5] text-white/60">{a.t}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="m-0 mt-10 max-w-[860px] text-[16px] leading-[1.6] text-white/75">
            <strong className="text-white">Often missed in UK listings:</strong> dedicated workspace, EV charger, pets allowed, travel cot and high chair, garden, step-free access, long-term stays
            allowed.
          </p>
          <Src dark>Source: Airbnb Resource Centre, The amenities guests want (2025 search data).</Src>
        </div>
      </section>

      {/* GUEST FAVOURITES */}
      <section id="favourites" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Reviews and badges</Label>
            <H2>
              How Guest Favourites <A>are chosen</A>
            </H2>
            <Lead>Airbnb’s Guest Favourite badge goes to its most-loved homes. Top listings can show a top 1%, 5% or 10% highlight; the bottom 10% get a label instead.</Lead>
            <p className="m-0 mt-6 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Where optimisation helps:</strong> accurate photos protect your accuracy score, clear check-in photos protect your check-in score, and honest notes prevent
              the disappointment behind low ratings.
            </p>
            <Src>Source: Airbnb Help, Guest favourites and highlights.</Src>
          </div>
          <div className="rounded-[28px] bg-grey-50 p-7 md:p-8">
            <p className="m-0 mb-4 text-[14px] font-semibold text-navy">What Airbnb looks at</p>
            {guestFavourite.map((g) => (
              <div key={g} className="flex gap-3 border-t border-grey-200 py-3.5">
                <Tick />
                <span className="text-[15px] leading-[1.5] text-grey-700">{g}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LONG STAYS */}
      <section id="longstays" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Label>Longer stays</Label>
          <H2>
            Fill quiet months <A>and cut turnovers</A>
          </H2>
          <Lead>Longer bookings mean fewer cleans, fewer empty nights and steadier income.</Lead>
          <div className="mt-12 grid grid-cols-1 border-t border-navy md:grid-cols-3">
            {[
              ["7+ nights", "Weekly discount applies"],
              ["28+ nights", "Monthly discount applies"],
              ["10% or more", "Discounts at this level show in search results"],
            ].map(([h, t], i) => (
              <div key={h} className={cn("pt-6 pr-6 pb-2", i > 0 && "md:border-l md:border-grey-200 md:pl-8")}>
                <p className="m-0 mb-2 text-[40px] leading-none font-bold tracking-[-0.045em] text-navy tabular-nums">{h}</p>
                <p className="m-0 text-[14px] text-grey-500">{t}</p>
              </div>
            ))}
          </div>
          <H3 className="mt-16">Write for the guests who stay longer</H3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {longStayGuests.map((g) => (
              <div key={g.h} className="rounded-[24px] bg-white p-6">
                <h4 className="m-0 mb-2.5 text-[17px] font-semibold text-navy">{g.h}</h4>
                <p className="m-0 mb-4 text-[14px] leading-[1.55] text-grey-500">{g.want}</p>
                <p className="m-0 border-t border-grey-200 pt-4 text-[14px] leading-[1.55] text-navy">
                  <strong className="font-semibold">Show:</strong> {g.show}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-start gap-4 rounded-[24px] bg-navy p-6 text-white">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
              <path d="M12 3l10 18H2L12 3z" fill="none" stroke="#F0595A" strokeWidth="2" strokeLinejoin="round" />
              <path d="M12 10v5M12 18v.5" stroke="#F0595A" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p className="m-0 text-[15px] leading-[1.6] text-white/80">
              <strong className="text-white">Check the rules first.</strong> In London, homes can be let short-term for up to 90 nights a year without planning permission. In England, a stay that
              becomes a guest’s main home may be treated as a tenancy. For stays of several months, get advice before you accept.
            </p>
          </div>
          <Src>Source: Airbnb Help, Weekly and monthly discounts.</Src>
        </div>
      </section>

      {/* EVENTS */}
      <section id="events" className={sec}>
        <div className="wrap">
          <Label>Seasonal and event updates</Label>
          <H2>
            Be the obvious choice <A>when demand peaks</A>
          </H2>
          <Lead>Before big events, we update your cover photo, a title phrase and your opening line, then switch back afterwards.</Lead>
          <div className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-4">
            {events.map((e, i) => (
              <div key={e.m} className={cn("flex flex-col justify-between gap-5 rounded-[22px] p-5 sm:min-h-[200px]", i === 7 ? "bg-navy text-white" : i % 2 ? "bg-grey-100" : "bg-grey-50")}>
                <p className={cn("m-0 text-[13px] font-semibold", i === 7 ? "text-[#F8A3A4]" : "text-pink")}>{e.m}</p>
                <div>
                  <p className={cn("m-0 mb-2 text-[15px] leading-[1.4] font-semibold", i === 7 ? "text-white" : "text-navy")}>{e.ev}</p>
                  <p className={cn("m-0 text-[13px] leading-[1.5]", i === 7 ? "text-white/65" : "text-grey-500")}>{e.up}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-grey-200 p-7">
              <h3 className="m-0 mb-4 flex items-center gap-2 text-[18px] font-semibold text-navy">
                <Tick />
                Event cover photos: do
              </h3>
              <p className="m-0 mb-2.5 text-[15px] leading-[1.55] text-grey-700">Use a real seasonal photo of your home: the living room at Christmas, the garden in bloom.</p>
              <p className="m-0 mb-2.5 text-[15px] leading-[1.55] text-grey-700">Keep any caption small, with the property as the main image (Airbnb cover only).</p>
              <p className="m-0 text-[15px] leading-[1.55] text-grey-700">Switch back after the event, so the listing stays accurate.</p>
            </div>
            <div className="rounded-[24px] bg-[#FDECEC] p-7">
              <h3 className="m-0 mb-4 text-[18px] font-semibold text-navy">Don’t</h3>
              <p className="m-0 mb-2.5 text-[15px] leading-[1.55] text-grey-700">Add logos, phone numbers, websites or QR codes: they break off-platform rules.</p>
              <p className="m-0 text-[15px] leading-[1.55] text-grey-700">Use text on Vrbo or Booking.com photos: Vrbo reportedly blocks photos with text.</p>
            </div>
          </div>
          <Src>Check exact event dates every year; some, like Glastonbury, take fallow years.</Src>
        </div>
      </section>

      {/* COMPETITORS */}
      <section id="competitors" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Competitor analysis</Label>
            <H2>
              See your listing the way guests do: <A>next to the others</A>
            </H2>
            <Lead>For every audit we review 8 to 12 comparable listings: same area, similar size and guest numbers.</Lead>
            <div className="mt-8 border-t border-navy">
              {competitorChecks.map((c) => (
                <div key={c.w} className="grid grid-cols-1 gap-1 border-b border-grey-200 py-3.5 sm:grid-cols-[1fr_1fr] sm:gap-4">
                  <span className="text-[14px] font-semibold text-navy">{c.w}</span>
                  <span className="text-[14px] text-grey-500">{c.s}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[28px] bg-white p-7 md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-[16px] font-semibold text-navy">Your one-page snapshot</span>
              <span className="rounded-full bg-grey-100 px-2.5 py-1 text-[12px] font-medium text-grey-700">Sample layout</span>
            </div>
            <p className="m-0 mb-1.5 text-[13px] font-semibold text-navy">Where you lead</p>
            <p className="m-0 mb-5 text-[15px] leading-[1.55] text-grey-700">[Rating above area average · Parking · Self check-in]</p>
            <p className="m-0 mb-1.5 text-[13px] font-semibold text-pink">Where you lag</p>
            <p className="m-0 mb-6 text-[15px] leading-[1.55] text-grey-700">[Cover photo · No monthly discount · 3-night minimum]</p>
            <div className="rounded-[20px] bg-navy p-5 text-white">
              <p className="m-0 mb-3 text-[13px] font-semibold text-[#F8A3A4]">3 changes most likely to help</p>
              <p className="m-0 mb-2 text-[15px]">1. [Swap cover to the garden photo]</p>
              <p className="m-0 mb-2 text-[15px]">2. [Add a 15% monthly discount]</p>
              <p className="m-0 text-[15px]">3. [Allow 2-night stays mid-week]</p>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORMS */}
      <section id="platforms" className={sec}>
        <div className="wrap">
          <Label>Multi-platform listing</Label>
          <H2>
            Don’t rely <A>on one platform</A>
          </H2>
          <Lead>We set up and keep your listing consistent on other channels, connected through your channel manager so your calendar never double-books.</Lead>
          <div className="mt-12 border-t border-navy">
            {platforms.map((p) => (
              <div key={p.n} className="grid grid-cols-1 gap-2 border-b border-grey-200 py-5 md:grid-cols-[1fr_1fr_1.4fr] md:gap-8">
                <span className="text-[17px] font-semibold tracking-[-0.01em] text-navy">{p.n}</span>
                <span className="text-[14px] font-medium text-pink">{p.best}</span>
                <span className="text-[14px] leading-[1.55] text-grey-500">{p.note}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[24px] bg-grey-50 p-6 md:p-7">
            <p className="m-0 mb-3 text-[16px] font-semibold text-navy">Two platforms that no longer fit</p>
            <p className="m-0 mb-2 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">Holiday Lettings and FlipKey:</strong> Tripadvisor stopped taking holiday rental bookings for stays from 1 November 2024.
            </p>
            <p className="m-0 text-[15px] leading-[1.6] text-grey-700">
              <strong className="text-navy">OpenRent:</strong> built for long-term tenancies, not short lets.
            </p>
          </div>
          <Src>Sources: Skift, September 2024; Short Term Rentalz, October 2020 (HomeAway became Vrbo in the UK).</Src>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Label>How it works</Label>
          <H2>
            Six steps, <A>and you approve every change</A>
          </H2>
          <ol className="m-0 mt-12 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2 lg:grid-cols-3">
            {process.map((s, i) => (
              <li key={s.h} className="flex items-start gap-4 rounded-[24px] bg-white p-6">
                <Pin n={i + 1} className="shadow-none" />
                <div>
                  <h3 className="m-0 mt-0.5 mb-1.5 text-[17px] font-semibold text-navy">{s.h}</h3>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{s.t}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* HONEST + PROOF */}
      <section id="proof" className={sec}>
        <div className="wrap grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>What to expect, honestly</Label>
            <H2>
              No hype, <A>no guaranteed rankings</A>
            </H2>
            <div className="mt-10 border-t border-navy">
              {honest.map((h) => (
                <div key={h.b} className="border-b border-grey-200 py-4">
                  <p className="m-0 mb-1 text-[16px] font-semibold text-navy">{h.b}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{h.t}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Label>Proof</Label>
            <H2>
              Before <A>and after</A>
            </H2>
            <div className="mt-10 grid gap-3">
              {proof.map((p) => (
                <div key={p.l} className="rounded-[24px] border border-grey-200 p-6">
                  <div className="mb-4 flex flex-wrap justify-between gap-3">
                    <span className="text-[16px] font-semibold text-navy">{p.l}</span>
                    <span className="text-[13px] text-grey-500">{p.c}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[16px] bg-grey-50 p-4">
                      <p className="m-0 mb-1 text-[12px] text-grey-500">Before</p>
                      <p className="m-0 text-[24px] font-bold tracking-[-0.03em] text-grey-500 tabular-nums">{p.b}</p>
                    </div>
                    <div className="rounded-[16px] bg-navy p-4 text-white">
                      <p className="m-0 mb-1 text-[12px] text-white/60">After</p>
                      <p className="m-0 text-[24px] font-bold tracking-[-0.03em] tabular-nums">{p.a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Src>Real client data, shared with permission. Screenshots dated.</Src>
          </div>
        </div>
      </section>

      {/* AUDIT */}
      <section id="audit" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Free listing audit</Label>
            <H2>
              Find out what’s holding <A>your listing back</A>
            </H2>
            <Lead>Send your listing link. Within 48 hours you get a scored report, plus the 3 changes most likely to make a difference, which you can make yourself.</Lead>
            <ol className="m-0 mt-8 grid list-none grid-cols-1 gap-x-6 border-t border-white/10 p-0 sm:grid-cols-2">
              {auditItems.map((a, i) => (
                <li key={a} className="flex items-center gap-3 border-b border-white/10 py-3 text-[15px] text-white/80">
                  <span className="text-[12px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {a}
                </li>
              ))}
            </ol>
          </div>
          <AuditForm />
        </div>
      </section>

      {/* PACKAGE */}
      <section id="call" className="py-20 md:py-28">
        <div className="wrap">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[32px] bg-grey-50 p-8 md:p-12 lg:grid-cols-[minmax(0,1.4fr)_auto]">
            <div>
              <h2 className="m-0 mb-3 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-navy md:text-[34px]">{packageCta.title}</h2>
              <p className="m-0 max-w-[640px] text-[16px] leading-[1.6] text-grey-500">{packageCta.text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#audit" className="ui-btn ui-btn-primary">
                Get a free audit
              </a>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={cn(sec, "pt-0 md:pt-0")}>
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+6rem)] lg:self-start">
            <Label>FAQ</Label>
            <H2>
              Questions hosts ask us <A>(and Google)</A>
            </H2>
            <Lead>Short, sourced answers. Can’t find yours? Ask us in the audit form.</Lead>
          </div>
          <div className="border-t border-navy">
            {faq.map((q, i) => (
              <details key={q.q} className="group border-b border-grey-200">
                <summary className="flex cursor-pointer list-none items-start gap-5 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="w-7 flex-none pt-0.5 text-[13px] font-semibold text-pink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="m-0 flex-1 text-[17px] leading-[1.4] font-semibold tracking-[-0.01em] text-navy">{q.q}</h3>
                  <span className="mt-0.5 text-[20px] leading-none text-grey-400 transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="m-0 pr-8 pb-5 pl-12 text-[16px] leading-[1.65] text-grey-700">{q.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED + SOURCES */}
      <section className="bg-grey-50 py-16 md:py-20">
        <div className="wrap">
          <h2 className="m-0 mb-8 text-[24px] font-bold tracking-[-0.03em] text-navy">Keep going</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <SmartLink
                key={r.h}
                href={r.href}
                className="group flex min-h-[150px] flex-col gap-2 rounded-[24px] bg-white p-6 text-navy no-underline transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(20,33,43,0.35)]"
              >
                <span className="text-[12px] font-semibold text-pink">{r.k}</span>
                <span className="text-[17px] font-semibold">{r.h}</span>
                <span className="text-[14px] leading-[1.5] text-grey-500">{r.t}</span>
              </SmartLink>
            ))}
          </div>
          <details className="group mt-10 border-t border-grey-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[15px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
              Sources used on this page
              <span className="text-[20px] leading-none text-grey-400 transition-transform group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            {sources.map((s) => (
              <p key={s} className="m-0 mb-2 text-[14px] leading-[1.5] text-grey-500">
                {s}
              </p>
            ))}
          </details>
        </div>
      </section>
    </>
  );
}
