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
import { FaqBoxes, FitPicker, Funnel, Phone, Pillars, PlatformPicker, RulesQuiz, SampleMonth } from "./_components/Interactive";
import { highlights, honest, profileGrid, proof, related, stories, weDo, why, youDo } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The feed". The page reads like a social profile: story circles for navigation,
 * a phone in the hero, square post tiles and message bubbles. Brand palette only.
 */

const sec = "py-20 md:py-[120px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[820px]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[640px]", className)}>{children}</p>;
}

/** iOS-style notification card that floats beside the hero phone. */
function Notice({ app, children, className }: { app: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("absolute z-10 hidden w-[230px] rounded-[20px] bg-white/90 p-3.5 shadow-[0_18px_50px_-12px_rgba(20,33,43,0.25)] ring-1 ring-grey-200 backdrop-blur lg:block", className)}>
      <p className="m-0 mb-1 flex items-center gap-2 text-[11px] font-medium text-grey-500">
        <span className="size-4 rounded-[5px] bg-pink" aria-hidden="true" />
        {app}
        <span className="ml-auto">now</span>
      </p>
      <p className="m-0 text-[13px] leading-[1.4] font-medium text-navy">{children}</p>
    </div>
  );
}

export default function SocialMediaPage() {
  return (
    <>
      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="wrap grid grid-cols-1 items-center gap-14 pt-14 pb-16 md:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <div>
            <Breadcrumbs seo={seo} className="mb-8" />
            <Label>Social media for short lets</Label>
            <h1 className="ui-h1">
              From a listing to a <span className="ui-accent">brand</span> guests remember.
            </h1>
            <p className="ui-lead mt-7 max-w-[540px]">
              Social media helps guests find you outside the OTAs, trust you before they book, and come back to book <strong className="font-semibold text-navy">direct</strong>. You share the moments.
              We plan, write, post and reply to messages, {brand.hours.label}.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a href="#price" className="ui-btn ui-btn-primary">
                Book a 20-minute call
              </a>
              <a href="#month" className="ui-btn ui-btn-secondary">
                See a sample content plan
              </a>
            </div>
            {isToolLive(directToolSlug) && (
              <SmartLink href={directToolPath} className="ui-link mt-7 inline-flex text-[15px]" data-direct-tool-link>
                What would direct bookings save you? (free tool)
              </SmartLink>
            )}
          </div>

          <div className="relative flex justify-center py-4">
            <span className="absolute top-1/2 left-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-grey-50" aria-hidden="true" />
            <Notice app="New follower" className="top-[300px] -left-2 xl:-left-6">
              +1 new property in [area]. Your followers see it first.
            </Notice>
            <Notice app="Message" className="right-0 bottom-[90px] xl:-right-4">
              “Is the 2-bed free in March for 3 weeks? It’s for my team.”
            </Notice>
            <Phone className="relative">
              <div className="flex items-center gap-3 px-4 pt-11 pb-2.5" aria-hidden="true">
                <div className="flex size-[60px] items-center justify-center rounded-full bg-white p-[3px] ring-2 ring-pink">
                  <span className="flex size-full items-center justify-center rounded-full bg-navy text-[13px] font-semibold text-white">[B]</span>
                </div>
                <div className="grid flex-1 grid-cols-3 text-center text-[11px] text-grey-500">
                  {["posts", "followers", "following"].map((l) => (
                    <span key={l}>
                      <strong className="block text-[15px] font-semibold text-navy">[X]</strong>
                      {l}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-4 pb-2.5">
                <p className="m-0 text-[13px] font-semibold text-navy">[Your Brand] Stays</p>
                <p className="m-0 mt-0.5 text-[12px] leading-[1.45] text-grey-500">
                  Serviced apartments in [City] · Long stays &amp; contractors welcome
                  <br />
                  <span className="font-semibold text-navy">yourbrand.co.uk/book</span>
                </p>
              </div>
              <div className="flex gap-3 px-4 pt-1 pb-3" aria-hidden="true">
                {highlights.map((h) => (
                  <div key={h.t} className="text-center text-[10px] font-medium text-navy">
                    <div className="mb-1 size-[48px] rounded-full ring-1 ring-grey-200 ring-offset-2" style={{ background: h.c }} />
                    {h.t}
                  </div>
                ))}
              </div>
              <div className="grid flex-1 grid-cols-3 gap-[2px]" aria-hidden="true">
                {profileGrid.map((g) => (
                  <div key={g.t} className="flex items-end p-1.5 text-[9px] font-semibold" style={{ background: g.c, color: g.f }}>
                    {g.t}
                  </div>
                ))}
              </div>
            </Phone>
          </div>
        </div>
      </section>

      {/* STORY NAV: the page's own "on this page", pinned while you scroll. */}
      <nav aria-label="On this page" className="sticky transition-[top] duration-300 ease-out top-[var(--hdr,0px)] z-20 border-y border-grey-100 bg-white/85 backdrop-blur-xl">
        <div className="wrap flex gap-5 overflow-x-auto py-3.5 md:justify-center md:gap-7 [&::-webkit-scrollbar]:hidden">
          {stories.map((s) => (
            <a key={s.h} href={s.h} className="group flex-none text-center text-[12px] font-medium text-grey-500 no-underline hover:text-navy">
              <span className="mx-auto mb-1.5 box-border flex size-[52px] rounded-full bg-pink p-[2px] transition-transform group-hover:scale-105">
                <span className="flex flex-1 items-center justify-center rounded-full border-[3px] border-white bg-grey-50 text-[16px] font-semibold text-navy">{s.n}</span>
              </span>
              {s.t}
            </a>
          ))}
        </div>
      </nav>

      {/* FIT */}
      <section className={sec} id="fit">
        <div className="wrap">
          <Label>Honest fit</Label>
          <H2>
            Is social media <span className="ui-accent">right for you?</span>
          </H2>
          <Lead>It works best for hosts who want to build a business, not just fill a calendar. Pick the one that sounds like you.</Lead>
          <FitPicker />
          <p className="m-0 mt-6 text-[15px] leading-[1.6] text-grey-500">
            <strong className="font-semibold text-navy">The key:</strong> social media needs somewhere to send people. No direct booking website yet?{" "}
            <SmartLink href={anchors.service("website")} className="font-semibold text-navy underline underline-offset-4">
              Start there
            </SmartLink>
            , or we’ll send enquiries to your inbox while you build one.
          </p>
        </div>
      </section>

      {/* WHY */}
      <section className={cn(sec, "ui-dark")} id="why">
        <div className="wrap">
          <Label>Why it matters</Label>
          <H2>
            On an OTA you’re one of thousands. <span className="ui-accent">On your profile, it’s all you.</span>
          </H2>
          <div className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {why.map((y, i) => (
              <div key={y.h} className={cn("flex min-h-[220px] flex-col justify-between rounded-[28px] p-7", i === 0 ? "bg-pink text-navy" : "bg-white/[0.06] text-white")}>
                <span className={cn("text-[14px] font-medium", i === 0 ? "text-navy/70" : "text-grey-400")}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="m-0 mb-2 text-[22px] leading-[1.2] font-semibold tracking-[-0.025em]">{y.h}</p>
                  <p className={cn("m-0 text-[15px] leading-[1.55]", i === 0 ? "text-navy/80" : "text-grey-400")}>{y.t}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FUNNEL */}
      <section className={sec} id="funnel">
        <div className="wrap">
          <Funnel
            heading={
              <>
                <Label>Follower to booking</Label>
                <H2>
                  It’s not about likes. It’s about <span className="ui-accent">enquiries.</span>
                </H2>
                <Lead>Tap through the six steps. Most agencies stop at posting. As an operations team, we also reply to messages and turn enquiries into bookings.</Lead>
              </>
            }
          />
        </div>
      </section>

      {/* PILLARS */}
      <section className={cn(sec, "bg-grey-50")} id="pillars">
        <div className="wrap">
          <Label>What we post</Label>
          <H2>
            Five <span className="ui-accent">content pillars</span>
          </H2>
          <Lead>A steady mix keeps your profile useful, real and growing.</Lead>
          <Pillars />
        </div>
      </section>

      {/* SAMPLE MONTH */}
      <section className={sec} id="month">
        <div className="wrap">
          <Label>Sample month</Label>
          <H2>
            12 posts, <span className="ui-accent">one plan.</span>
          </H2>
          <Lead>An example only. Your plan is built around your properties, area and guests. Filter by pillar.</Lead>
          <SampleMonth />
        </div>
      </section>

      {/* PLATFORMS */}
      <section className={cn(sec, "bg-grey-50")} id="platforms">
        <div className="wrap">
          <Label>Platforms</Label>
          <H2>
            Who do you want <span className="ui-accent">to reach?</span>
          </H2>
          <Lead>We don’t need you everywhere. We start with the two or three platforms that match your guests, and do them well.</Lead>
          <PlatformPicker />
        </div>
      </section>

      {/* WE DO / YOU DO: a conversation */}
      <section className={sec} id="split">
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <Label>The split</Label>
            <H2 className="mx-auto">
              You share the moments. <span className="ui-accent">We do the rest.</span>
            </H2>
          </div>
          <div className="mx-auto max-w-[920px] rounded-[36px] bg-grey-50 p-5 md:p-10">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
              <div>
                <p className="m-0 mb-4 flex items-center gap-2.5 text-[14px] font-semibold text-navy">
                  <span className="flex size-7 items-center justify-center rounded-full bg-white text-[12px] ring-1 ring-grey-200">You</span>
                  You (or your cleaners)
                </p>
                <div className="grid gap-2">
                  {youDo.map((y) => (
                    <div key={y} className="max-w-[92%] justify-self-start rounded-[20px_20px_20px_6px] bg-white px-4 py-3 text-[15px] leading-[1.45] text-navy">
                      {y}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="m-0 mb-4 flex items-center justify-end gap-2.5 text-[14px] font-semibold text-navy">
                  {brand.name}
                  <span className="size-7 rounded-full bg-pink" aria-hidden="true" />
                </p>
                <div className="grid justify-items-end gap-2">
                  {weDo.map((y) => (
                    <div key={y} className="max-w-[92%] rounded-[20px_20px_6px_20px] bg-navy px-4 py-3 text-[15px] leading-[1.45] text-white">
                      {y}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="mx-auto mt-6 max-w-[920px] text-center text-[15px] leading-[1.6] text-grey-500">
            <strong className="font-semibold text-navy">Easy content tip:</strong> ask your cleaner for a 15-second clip of the finished room at every turnover. One clip a week is enough for a steady
            stream of “ready for you” posts.
          </p>
        </div>
      </section>

      {/* RULES */}
      <section className={cn(sec, "bg-grey-50")} id="rules">
        <div className="wrap">
          <Label>Safe, legal, honest</Label>
          <H2>
            Post it, <span className="ui-accent">or don’t?</span>
          </H2>
          <Lead>Tap each card to see our rule. We check every post against these before it goes out.</Lead>
          <RulesQuiz />
          <p className="m-0 mt-6 text-[13px] leading-normal text-grey-500">
            Sources: CMA price transparency guidance (DMCC Act 2024) · ASA and CMA influencer guidance · ICO UK GDPR guidance · Airbnb off-platform policy (2799).
          </p>
        </div>
      </section>

      {/* EXPECTATIONS */}
      <section id="expectations" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+8rem)]">
            <Label>Honest expectations</Label>
            <H2>
              We measure enquiries, <span className="ui-accent">not likes.</span>
            </H2>
            <Lead>Tracked links show how many visits and enquiries came from social. That’s the number in your monthly report.</Lead>
          </div>
          <ol className="m-0 grid list-none gap-0 p-0">
            {honest.map((h, i) => (
              <li key={h.b} className="flex items-start gap-6 border-t border-grey-200 py-7 last:border-b">
                <span className="w-10 flex-none text-[28px] leading-none font-semibold tracking-[-0.04em] text-pink">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <strong className="block text-[19px] font-semibold tracking-[-0.02em] text-navy">{h.b}</strong>
                  <span className="mt-1 block text-[16px] leading-[1.55] text-grey-500">{h.t}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROOF + PRICE */}
      <section className={cn(sec, "ui-dark")} id="price">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Label>Real results</Label>
            <H2>
              Proof, <span className="ui-accent">with permission.</span>
            </H2>
            <Lead>Real client profiles, link clicks and direct enquiries from social. Real data only.</Lead>
            <div className="mt-10 grid gap-3">
              {proof.map((p) => (
                <div key={p.c} className="rounded-[24px] bg-white/[0.06] px-6 py-5">
                  <p className="m-0 mb-1 text-[16px] font-semibold">{p.c}</p>
                  <p className="m-0 mb-4 text-[13px] text-grey-400">{p.pl}</p>
                  <div className="flex flex-wrap gap-6 text-[14px]">
                    <span>
                      <span className="text-grey-400">Before</span> <strong className="font-semibold">{p.b}</strong>
                    </span>
                    <span>
                      <span className="text-pink">After</span> <strong className="font-semibold">{p.a}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[32px] bg-white p-8 text-navy md:p-10">
            <p className="m-0 mb-6 inline-flex items-center gap-2 text-[13px] font-medium text-grey-500">
              <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
              Part of the Grow package
            </p>
            <p className="m-0 mb-1 text-[22px] font-semibold tracking-[-0.02em]">Social media for short lets</p>
            <p className="m-0 mb-5 text-[60px] leading-none font-bold tracking-[-0.05em]">
              {showPrice(prices.socialMonthly)}
              <span className="ml-1 text-[18px] font-medium tracking-normal text-grey-500">/month</span>
            </p>
            <p className="m-0 mb-8 text-[15px] leading-[1.6] text-grey-500">
              [X] platforms and [X] posts a month, including replies to comments and DMs, {brand.hours.short}. Alongside direct booking websites and SEO.
            </p>
            <div className="grid gap-2.5">
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary w-full">
                Book a 20-minute call
              </SmartLink>
              <a href="#month" className="ui-btn ui-btn-secondary w-full">
                See a sample content plan
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={sec} id="faq">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+8rem)]">
            <Label>FAQ</Label>
            <H2>
              Questions <span className="ui-accent">hosts ask</span>
            </H2>
          </div>
          <div>
            <FaqBoxes />
            <div className="mt-10 flex flex-wrap gap-2">
              <span className="mr-1.5 self-center text-[13px] font-medium text-grey-500">Related:</span>
              {related.map((r) => (
                <SmartLink key={r.label} href={r.href} className="rounded-full bg-grey-100 px-4 py-2 text-[14px] font-medium text-navy no-underline transition-colors hover:bg-navy hover:text-white">
                  {r.label}
                </SmartLink>
              ))}
            </div>
            <p className="m-0 mt-8 text-[13px] leading-[1.7] text-grey-500">
              {reviewedBy("November 2026")} Not affiliated with Meta, TikTok, LinkedIn, YouTube, Airbnb or any platform named on this page.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
