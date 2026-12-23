import type { ReactNode } from "react";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as directToolPath, toolSlug as directToolSlug } from "@/content/tools/directBookingId";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { BuildProgress, BuilderVsCustom, CheckoutMock, FaqSearch, PlugBoard, PreviewBuilder, SyncDemo, Win } from "./_components/Interactive";
import { blueprint, dbPages, gallery, honest, landlord, localNav, miniCal, own, payPoints, plans, pmPages, rightWay, sitemap, sourcesNote, ukEssentials, why } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The browser". Built like a product launch page: a sticky product bar, the site
 * itself as the hero (in a browser window, with finish-style pickers), bento tiles, and
 * every demo framed as a window. Brand palette only.
 */

const sec = "py-20 md:py-[130px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function Head({ label, title, lead, center, className }: { label: string; title: ReactNode; lead?: ReactNode; center?: boolean; className?: string }) {
  return (
    <div className={cn("mb-14 md:mb-16", center && "mx-auto max-w-[820px] text-center", className)}>
      <Label>{label}</Label>
      <h2 className={cn("ui-h2", !center && "max-w-[820px]")}>{title}</h2>
      {lead && <p className={cn("ui-lead mt-5 max-w-[660px]", center && "mx-auto")}>{lead}</p>}
    </div>
  );
}

function Tick({ light }: { light?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 flex-none">
      <circle cx="12" cy="12" r="11" fill={light ? "rgba(255,255,255,0.1)" : "#ECECEF"} />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke={light ? "#F0595A" : "#14212B"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function DirectBookingWebsitesPage() {
  return (
    <>
      {/* PRODUCT BAR: this page's own navigation, pinned while you scroll. */}
      <nav aria-label="On this page" className="sticky top-0 z-20 border-b border-grey-200 bg-white/80 backdrop-blur-xl">
        <div className="wrap flex h-[52px] items-center gap-6">
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-navy">Direct booking websites</span>
          <div className="ml-auto hidden items-center gap-6 lg:flex">
            {localNav.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="text-[13px] font-medium text-grey-500 no-underline transition-colors hover:text-navy">
                {label}
              </a>
            ))}
          </div>
          <a href="#call" className="ui-btn ui-btn-pink ui-btn-sm ml-auto hidden min-h-[30px] px-3.5 text-[12px] sm:inline-flex lg:ml-0">
            Book a call
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="overflow-hidden bg-white">
        <div className="wrap pt-14 pb-20 md:pt-20 md:pb-28">
          <div className="mx-auto mb-14 max-w-[920px] text-center md:mb-20">
            <div className="mb-8 flex justify-center">
              <Breadcrumbs seo={seo} />
            </div>
            <h1 className="ui-h1">
              Your properties. Your brand. <span className="ui-accent">Your bookings.</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[700px]">
              We build direct booking websites and property management websites for UK short-let businesses, synced with your channel manager, with secure payments and pages that win landlords. From
              domain to first booking, A to Z.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="#call" className="ui-btn ui-btn-primary">
                Book a 20-minute website call
              </a>
              <a href="#included" className="ui-btn ui-btn-secondary">
                See what’s included
              </a>
            </div>
            {isToolLive(directToolSlug) && (
              <SmartLink href={directToolPath} className="ui-link mt-6 inline-flex text-[15px]" data-direct-tool-link>
                See what you’d save
              </SmartLink>
            )}
          </div>
          <PreviewBuilder />
        </div>
      </section>

      {/* WHY: bento */}
      <section id="why" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Head
            label="Why a website"
            title={
              <>
                A website is your <span className="ui-accent">business identity.</span>
              </>
            }
            lead="It’s where guests book without commission, where landlords decide whether to trust you, and where your brand lives when platforms change the rules."
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ui-dark flex min-h-[260px] flex-col justify-between rounded-[32px] p-8 sm:col-span-2 sm:min-h-[300px] md:p-10">
              <p className="m-0 text-[14px] font-medium text-grey-400">The fee you skip</p>
              <div>
                <p className="m-0 text-[88px] leading-none font-bold tracking-[-0.06em] text-pink md:text-[120px]">15.5%</p>
                <p className="m-0 mt-5 max-w-[460px] text-[16px] leading-[1.6] text-grey-300">
                  Airbnb’s single host-only fee now comes out of your payout. Every direct booking avoids it (you still pay payment processing and any channel manager fees).
                </p>
                <p className="m-0 mt-3 text-[12px] text-grey-400">Source: Airbnb Resource Centre, 2026.</p>
              </div>
            </div>
            {why.map((y, i) => (
              <div key={y.k} className={cn("flex min-h-[200px] flex-col justify-between gap-8 rounded-[32px] bg-white p-8 sm:min-h-[300px]", i === 4 && "sm:col-span-2")}>
                <span className="flex size-11 items-center justify-center rounded-full bg-grey-50 text-[15px] font-semibold text-navy">{i + 1}</span>
                <div>
                  <p className="m-0 mb-2 text-[22px] leading-[1.2] font-semibold tracking-[-0.025em] text-navy">{y.h}</p>
                  <p className="m-0 text-[15px] leading-[1.55] text-grey-500">{y.t}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SYNC */}
      <section id="sync" className={sec}>
        <div className="wrap">
          <Head
            center
            label="Calendar sync"
            title={
              <>
                One booking. Every calendar. <span className="ui-accent">Instantly.</span>
              </>
            }
            lead="We connect your site to your channel manager, so availability matches everywhere. Try it: pick where the booking comes from, then click a date."
          />
          <SyncDemo />
        </div>
      </section>

      {/* TWO KINDS */}
      <section id="included" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Head
            center
            label="Two kinds of site"
            title={
              <>
                Two kinds of website. <span className="ui-accent">Or both in one.</span>
              </>
            }
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex flex-col rounded-[36px] bg-white p-8 md:p-12">
              <div className="mb-10 flex h-[240px] items-end justify-center rounded-[24px] bg-grey-50 pt-8" aria-hidden="true">
                <div className="w-[132px] rounded-t-[28px] bg-navy p-[7px] pb-0">
                  <div className="box-border flex h-[220px] flex-col gap-1.5 rounded-t-[22px] bg-white p-3">
                    <div className="h-[72px] rounded-[10px] bg-grey-100" />
                    <div className="h-2 w-[70%] rounded-full bg-navy" />
                    <div className="h-1.5 w-1/2 rounded-full bg-grey-300" />
                    <div className="mt-1 grid grid-cols-7 gap-0.5">
                      {miniCal.map((c, i) => (
                        <span key={i} className="h-[7px] rounded-sm" style={{ background: c }} />
                      ))}
                    </div>
                    <div className="mt-auto h-[22px] rounded-full bg-pink" />
                  </div>
                </div>
              </div>
              <p className="m-0 mb-2 text-[14px] font-medium text-grey-500">For hosts and operators</p>
              <h3 className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] text-navy">Direct booking website</h3>
              <p className="m-0 mt-3 text-[17px] leading-[1.6] text-grey-500">
                <strong className="font-semibold text-navy">Goal:</strong> bookings and payments.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {dbPages.map((p) => (
                  <span key={p} className="ui-tag px-3 py-1.5 text-[13px]">
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="ui-dark flex flex-col rounded-[36px] p-8 md:p-12">
              <div className="mb-10 flex h-[240px] items-end justify-center rounded-[24px] bg-white/[0.06] pt-8" aria-hidden="true">
                <div className="w-[260px] max-sm:w-[200px]">
                  <div className="rounded-t-[14px] bg-grey-700 p-[7px]">
                    <div className="box-border grid h-[150px] grid-cols-2 gap-[5px] rounded-[8px] bg-white p-2.5">
                      <div className="col-span-2 h-[30px] rounded-[6px] bg-grey-100" />
                      <div className="rounded-[6px] bg-grey-200" />
                      <div className="rounded-[6px] bg-grey-100" />
                      <div className="rounded-[6px] bg-grey-100" />
                      <div className="rounded-[6px] bg-pink" />
                    </div>
                  </div>
                  <div className="-mx-4 h-3 rounded-b-[10px] bg-grey-500" />
                </div>
              </div>
              <p className="m-0 mb-2 text-[14px] font-medium text-grey-400">For property managers</p>
              <h3 className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] text-white">Property management website</h3>
              <p className="m-0 mt-3 text-[17px] leading-[1.6] text-grey-400">
                <strong className="font-semibold text-white">Goal:</strong> trust, portfolio and landlord enquiries, plus bookings.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {pmPages.map((p) => (
                  <span key={p} className="rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LANDLORD BLUEPRINT */}
      <section id="landlord" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>For landlords</Label>
            <h2 className="ui-h2">
              The landlord page: <span className="ui-accent">your sales page.</span>
            </h2>
            <p className="ui-lead mt-5">If you manage, or plan to manage, properties, owners will check your website before they call. This blueprint answers their questions first.</p>
            <ol className="m-0 mt-10 list-none p-0">
              {landlord.map((l, i) => (
                <li key={l.h} className="flex gap-4 border-t border-white/10 py-4">
                  <span className="w-6 flex-none text-[15px] font-semibold text-pink">{i + 1}</span>
                  <span className="text-[16px] leading-normal">
                    <strong className="font-semibold">{l.h}</strong> <span className="text-grey-400">{l.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Win url="yourbrand.co.uk/landlords" className="bg-navy-deep ring-white/10">
              <div className="grid gap-2 bg-navy-deep p-4" aria-hidden="true">
                {blueprint.map((b, i) => (
                  <div key={b.t} className="relative box-border flex items-center gap-3 rounded-[12px] border border-dashed border-white/20 p-3.5" style={{ minHeight: b.h }}>
                    <span className="flex size-6 flex-none items-center justify-center rounded-full bg-pink text-[12px] font-semibold text-navy">{i + 1}</span>
                    <span className="text-[13px] font-medium text-grey-300">{b.t}</span>
                  </div>
                ))}
              </div>
            </Win>
            <p className="m-0 mt-5 text-[13px] text-grey-400">Only show performance figures you can prove, with permission and dates.</p>
          </div>
        </div>
      </section>

      {/* CHANNEL MANAGERS */}
      <section id="channel-managers" className={sec}>
        <div className="wrap">
          <Head
            label="Connect"
            title={
              <>
                Plugs into the channel manager <span className="ui-accent">you already use.</span>
              </>
            }
            lead="If your channel manager offers a booking engine or API, we can usually connect it. We check your plan includes it before we start."
          />
          <PlugBoard />
          <p className="m-0 mt-6 text-[13px] leading-normal text-grey-500">
            Sources: Uplisting direct booking website page; Hostaway direct booking feature page; HostAway Connector plugin (WordPress.org); Tokeet API documentation via Boostly. Features change by
            plan.
          </p>
          <BuilderVsCustom />
        </div>
      </section>

      {/* PAYMENTS */}
      <section id="payments" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Payments</Label>
            <h2 className="ui-h2">
              Secure payments, deposits and <span className="ui-accent">damage holds.</span>
            </h2>
            <p className="ui-lead mt-5">Usually through Stripe or the payment provider your channel manager supports, with card authentication handled by the provider.</p>
            <ul className="m-0 mt-10 grid list-none gap-4 p-0">
              {payPoints.map((p) => (
                <li key={p} className="flex gap-3 text-[16px] leading-normal text-grey-700">
                  <Tick />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <CheckoutMock />
        </div>
      </section>

      {/* SITEMAP */}
      <section id="sitemap" className={sec}>
        <div className="wrap">
          <Head
            center
            label="What every site needs"
            title={
              <>
                Everything a good direct booking site <span className="ui-accent">needs.</span>
              </>
            }
          />
          <div className="flex justify-center">
            <span className="rounded-full bg-navy px-7 py-3 text-[15px] font-semibold text-white">Home</span>
          </div>
          <div className="mx-auto h-8 w-px bg-grey-300" aria-hidden="true" />
          <div className="mx-[12.5%] border-t border-grey-300 max-md:hidden" aria-hidden="true" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            {sitemap.map((s) => (
              <div key={s.h} className="flex flex-col items-center">
                <div className="h-6 w-px bg-grey-300 max-md:hidden" aria-hidden="true" />
                <div className="box-border w-full rounded-[22px] bg-grey-50 p-5">
                  <p className="m-0 mb-1.5 text-[16px] font-semibold tracking-[-0.01em] text-navy">{s.h}</p>
                  <p className="m-0 text-[14px] leading-normal text-grey-500">{s.t}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UK ESSENTIALS + RIGHT WAY */}
      <section id="uk-essentials" className={cn(sec, "bg-grey-50")}>
        <div className="wrap grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>UK must-haves</Label>
            <h2 className="ui-h2 text-[clamp(30px,3.4vw,44px)]">
              The UK must-haves, <span className="ui-accent">set up for you.</span>
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ukEssentials.map((u) => (
                <div key={u.h} className="rounded-[24px] bg-white p-6">
                  <p className="m-0 mb-2 text-[17px] font-semibold tracking-[-0.015em] text-navy">{u.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{u.t}</p>
                </div>
              ))}
            </div>
            <p className="m-0 mt-5 text-[13px] leading-normal text-grey-500">Source: ICO, Data protection fee. Not legal advice: have your terms reviewed by a qualified adviser.</p>
          </div>
          <div>
            <Label>Getting bookings</Label>
            <h2 className="ui-h2 text-[clamp(30px,3.4vw,44px)]">
              Getting direct bookings <span className="ui-accent">the right way.</span>
            </h2>
            <div className="ui-dark mt-10 mb-6 rounded-[24px] p-6">
              <p className="m-0 mb-2 text-[13px] font-semibold text-pink">One rule matters most</p>
              <p className="m-0 text-[16px] leading-[1.6]">
                Don’t use Airbnb messages to send guests to your website. Airbnb’s off-platform policy doesn’t allow encouraging guests to book or pay outside Airbnb.
              </p>
              <p className="m-0 mt-3 text-[12px] text-grey-400">Source: Airbnb Help, article 2799.</p>
            </div>
            <ul className="m-0 list-none p-0">
              {rightWay.map((r) => (
                <li key={r.h} className="flex gap-3 border-b border-grey-200 py-4 text-[15px] leading-normal text-grey-700">
                  <Tick />
                  <span>
                    <strong className="font-semibold text-navy">{r.h}</strong> {r.t}
                  </span>
                </li>
              ))}
            </ul>
            <p className="m-0 mt-5 text-[13px] leading-normal text-grey-500">
              Google Vacation Rentals: for professional property management companies via an approved connectivity provider (Google Hotel Center help).
            </p>
          </div>
        </div>
      </section>

      {/* BUILD PROGRESS */}
      <section id="build" className={sec}>
        <div className="wrap">
          <Head
            label="Build timeline"
            title={
              <>
                From discovery call <span className="ui-accent">to first booking.</span>
              </>
            }
            lead="Click through the build. Timelines are agreed in writing at the plan stage."
          />
          <BuildProgress />
        </div>
      </section>

      {/* OWN IT + HONEST */}
      <section id="own-it" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>No lock-in</Label>
            <h2 className="ui-h2">
              No lock-in. <span className="ui-accent">It’s yours.</span>
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {own.map((o) => (
                <div key={o} className="rounded-[24px] bg-white/[0.06] p-6">
                  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="8" cy="12" r="4" fill="none" stroke="#F0595A" strokeWidth="1.8" />
                    <path d="M12 12h9M18 12v3M21 12v2" stroke="#F0595A" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  <p className="m-0 mt-5 text-[16px] leading-[1.45] font-semibold">{o}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Label>What to expect</Label>
            <h2 className="ui-h2">
              Honest <span className="ui-accent">expectations.</span>
            </h2>
            <div className="mt-10">
              {honest.map((h) => (
                <div key={h.b} className="border-t border-white/10 py-5">
                  <p className="m-0 mb-1 text-[17px] font-semibold tracking-[-0.015em]">{h.b}</p>
                  <p className="m-0 text-[15px] leading-[1.55] text-grey-400">{h.t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROOF GALLERY */}
      <section id="proof" className={sec}>
        <div className="wrap">
          <Head
            label="Portfolio"
            title={
              <>
                Sites <span className="ui-accent">we’ve built.</span>
              </>
            }
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {gallery.map((g, i) => (
              <div key={i}>
                <Win url="[clientbrand.co.uk]" className="shadow-[0_20px_50px_-24px_rgba(20,33,43,0.25)]">
                  <div className="flex h-[200px] items-center justify-center text-[13px] font-medium text-grey-500" style={{ background: g.bg }}>
                    [Screenshot]
                  </div>
                </Win>
                <div className="flex flex-wrap justify-between gap-2.5 px-1 pt-4">
                  <span className="text-[16px] font-semibold text-navy">{g.t}</span>
                  <span className="text-[13px] font-medium text-grey-500">{g.cm}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="m-0 mt-6 text-[13px] leading-normal text-grey-500">Real client sites only, with permission and launch dates.</p>
        </div>
      </section>

      {/* GROW PRICING */}
      <section id="call" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Head
            center
            label="Grow package"
            title={
              <>
                Part of the <span className="ui-accent">Grow package.</span>
              </>
            }
            lead="Alongside SEO and social media. Prices confirmed after a short call about your business."
          />
          <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-3 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.k} className={cn("flex flex-col rounded-[32px] p-8", p.dark ? "ui-dark" : "bg-white text-navy")}>
                <p className={cn("m-0 mb-10 inline-flex items-center gap-2 text-[14px] font-medium", p.dark ? "text-grey-400" : "text-grey-500")}>
                  <span className={cn("size-2 rounded-full", p.dark ? "bg-pink" : "bg-grey-300")} aria-hidden="true" />
                  {p.k}
                </p>
                <p className="m-0 text-[40px] leading-none font-bold tracking-[-0.045em]">{p.price}</p>
                <p className={cn("m-0 mt-4 mb-10 text-[15px] leading-[1.55]", p.dark ? "text-grey-400" : "text-grey-500")}>{p.t}</p>
                <SmartLink href={brand.links.bookCall} className={cn("ui-btn mt-auto w-full", p.dark ? "ui-btn-pink" : "ui-btn-primary")}>
                  Book a website call
                </SmartLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap max-w-[880px]">
          <Head
            center
            label="FAQ"
            className="mb-10 md:mb-12"
            title={
              <>
                Questions about <span className="ui-accent">direct booking websites</span>
              </>
            }
          />
          <FaqSearch />
          <p className="m-0 mt-10 text-center text-[13px] leading-[1.7] text-grey-500">
            <strong className="font-semibold text-navy">Sources:</strong> {sourcesNote} {reviewedBy("November 2026")}
          </p>
        </div>
      </section>
    </>
  );
}
