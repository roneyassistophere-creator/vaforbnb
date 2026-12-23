import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { isToolLive, toolBySlug } from "@/content/tools/catalog";
import { toolPath as hostingToolPath, toolSlug as hostingToolSlug } from "@/content/tools/hostingTimeId";
import { toolSlug as registerSlug } from "@/content/tools/guestRegisterId";
import { toolPath as messagesToolPath, toolSlug as messagesToolSlug } from "@/content/tools/guestMessagesId";
import { toolPath as guideToolPath, toolSlug as guideToolSlug } from "@/content/tools/welcomeGuideId";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SmartLink } from "@/components/ui/SmartLink";
import { FaqGrid, PackageCta, ProofGrid, RelatedLinks, reviewedBy } from "@/components/service/ServiceBlocks";
import { Composer } from "./_components/Composer";
import { HardMoments } from "./_components/HardMoments";
import { channels, compare, faq, glance, hero, inbox, journey, packageCta, proof, related, rules, sources, speed, steps } from "./content";
import { seo } from "./seo";

/*
 * Theme: "The conversation". The page reads like a messaging app: the hero is an inbox,
 * the guest journey is a thread with timestamps, cards take a speech-bubble shape (one
 * tighter corner), and a composer floats at the bottom as the call to action.
 */

const HOURS = Array.from({ length: 24 }, (_, i) => i >= 8 && i < 20);
const sec = "py-20 md:py-[120px]";
/** Speech-bubble corners: the page's signature shape. */
const bubbleIn = "rounded-[28px_28px_28px_8px]";
const bubbleOut = "rounded-[28px_28px_8px_28px]";

function Head({ label, title, lead, center = true, className }: { label?: string; title: ReactNode; lead?: ReactNode; center?: boolean; className?: string }) {
  return (
    <div className={cn("mb-14 md:mb-16", center && "mx-auto max-w-[820px] text-center", className)}>
      {label && <p className="ui-eyebrow">{label}</p>}
      <h2 className="ui-h2">{title}</h2>
      {lead && <p className={cn("ui-lead mt-5 max-w-[640px]", center && "mx-auto")}>{lead}</p>}
    </div>
  );
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

function Highlight({ children, n }: { children: ReactNode; n: string }) {
  return (
    <>
      <span className="rounded-[6px] bg-[#FDECEC] px-1 py-0.5">{children}</span> <sup className="text-[11px] font-semibold text-pink">{n}</sup>
    </>
  );
}

function Typing() {
  return (
    <span className="inline-flex items-center gap-1 self-start rounded-[18px_18px_18px_6px] bg-grey-100 px-4 py-3.5" aria-hidden="true">
      {[0, 150, 300].map((d) => (
        <span key={d} className="size-1.5 animate-pulse rounded-full bg-grey-400" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  );
}

export default function GuestCommunicationPage() {
  return (
    <>
      {/* HERO + INBOX */}
      <section className="overflow-hidden bg-white">
        <div className="wrap pt-14 text-center md:pt-20">
          <div className="mb-8 flex justify-center">
            <Breadcrumbs seo={seo} />
          </div>
          <p className="mb-6 inline-flex items-center gap-2.5 rounded-full bg-grey-50 px-4 py-2 text-[14px] font-medium text-grey-700">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-pink opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-pink" />
            </span>
            {hero.kicker}
          </p>
          <h1 className="ui-h1 mx-auto max-w-[980px]">
            Airbnb guest communication, <A>handled from enquiry to review</A>
          </h1>
          <p className="ui-lead mx-auto mt-7 max-w-[720px]">
            Our team replies to your guests on Airbnb, Booking.com, Vrbo, WhatsApp and email, written as you. General questions in <strong className="font-semibold text-navy">under 5 minutes</strong>;
            questions that need research in <strong className="font-semibold text-navy">10 to 15 minutes</strong>.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
              {hero.primary}
            </SmartLink>
            <a href="#templates" className="ui-btn ui-btn-secondary">
              {hero.secondary}
            </a>
            {isToolLive(messagesToolSlug) && (
              <SmartLink href={messagesToolPath} className="ui-btn ui-btn-secondary" data-messages-link="hero">
                Try our message templates
              </SmartLink>
            )}
          </div>
          {isToolLive(hostingToolSlug) && (
            <SmartLink href={hostingToolPath} className="ui-link mt-6 inline-flex text-[15px]" data-hosting-link>
              How many hours do your guest messages take? (free tool)
            </SmartLink>
          )}

          <div className="mx-auto mt-16 box-border max-w-[1040px] rounded-t-[36px] bg-grey-50 px-3 pt-3 md:mt-20 md:px-6 md:pt-6">
            <div className="flex min-h-[420px] overflow-hidden rounded-t-[26px] bg-white text-left shadow-[0_-20px_60px_-30px_rgba(20,33,43,0.25)]">
              <div className="hidden w-[280px] flex-none border-r border-grey-100 bg-grey-50/60 py-5 md:block">
                <p className="mx-5 mt-0 mb-4 text-[13px] font-semibold text-navy">
                  Inbox <span className="font-normal text-grey-500">· all channels</span>
                </p>
                {inbox.map((m) => (
                  <div key={m.n} className={cn("mx-2 flex items-center gap-3 rounded-[16px] px-3 py-3", m.active ? "bg-navy text-white" : "text-navy")}>
                    <span className={cn("flex size-10 flex-none items-center justify-center rounded-full text-[13px] font-semibold", m.active ? "bg-pink text-navy" : "bg-grey-200 text-navy")}>
                      {m.i}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between text-[14px] font-semibold">
                        {m.n}
                        <span className={cn("text-[11px] font-medium", m.active ? "text-grey-400" : "text-grey-500")}>{m.ch}</span>
                      </span>
                      <span className={cn("block truncate text-[13px]", m.active ? "text-grey-300" : "text-grey-500")}>{m.p}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 px-4 py-5 md:px-8 md:py-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-grey-100 pb-4">
                  <span className="text-[15px] font-semibold text-navy">Sarah · Canal-view flat · 3 nights</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-grey-100 px-3 py-1 text-[12px] font-medium text-navy">
                    <span className="size-1.5 rounded-full bg-pink" />
                    Replied in 3 min
                  </span>
                </div>
                <Bubble side="guest" time="14:02">
                  Hi! What’s the nearest station, and how do we get there from the flat?
                </Bubble>
                <Bubble side="team" time="14:05 · Reservations Team">
                  Hi Sarah, great question! The nearest station is [Station], a [X]-minute walk. Turn left out of the front door, then right onto [Street]. Here’s the route: [map link]
                </Bubble>
                <Bubble side="guest" time="14:06">
                  Perfect, thank you so much!
                </Bubble>
                <Typing />
              </div>
            </div>
          </div>
          <p className="mt-3 mb-0 text-[12px] text-grey-500">Illustration. Replace with a real anonymised chat screenshot.</p>
        </div>
      </section>

      {/* AT A GLANCE */}
      <section id="glance" className="ui-dark">
        <div className="wrap grid grid-cols-1 items-start gap-10 py-20 md:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <p className="ui-eyebrow">At a glance</p>
            <h2 className="ui-h2 text-[clamp(30px,3.4vw,44px)]">
              Exactly <A>what you get.</A>
            </h2>
            <p className="ui-lead mt-5">No round-the-clock claims, no vague promises.</p>
          </div>
          <dl className="m-0 grid grid-cols-1 gap-x-12 sm:grid-cols-2">
            {glance.map((g) => (
              <div key={g.k} className="border-t border-white/10 py-5">
                <dt className="mb-1.5 text-[13px] font-medium text-grey-400">{g.k}</dt>
                <dd className="m-0 text-[17px] leading-normal font-medium text-white">{g.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* WHY: bento of sourced figures */}
      <section id="why" className={sec}>
        <div className="wrap">
          <Head
            label="Why it matters"
            title={
              <>
                Fast replies feed your ranking, <A>your reviews and your rates</A>
              </>
            }
            lead="What the platforms and guests say, with sources."
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className={cn("ui-dark flex min-h-[360px] flex-col justify-between gap-8 p-9 md:col-span-2 md:row-span-2 md:p-11", bubbleIn)}>
              <span className="text-[13px] font-medium text-grey-400">Vrbo Built to Stay Report, July 2026</span>
              <div>
                <div className="text-[96px] leading-[0.9] font-bold tracking-[-0.06em] text-pink md:text-[128px]">79%</div>
                <p className="m-0 mt-6 max-w-[420px] text-[21px] leading-[1.4] font-medium tracking-[-0.015em]">
                  of travellers name a host who responds quickly when something goes wrong as a top quality signal.
                </p>
              </div>
            </div>
            <Stat big="56%" className={cn("bg-pink text-navy", bubbleOut)} textCls="text-navy/80">
              expect a reply within an hour if something goes wrong during their stay.
            </Stat>
            <Stat big="81%" className={cn("bg-grey-50", bubbleIn)}>
              would pay more for stronger trust signals, like timely communication.
            </Stat>
            <Stat big="90%" className={cn("bg-grey-50", bubbleOut)}>
              response rate needed for Airbnb Superhost, within 24 hours, over 365 days.
            </Stat>
            <Stat big="24h" className={cn("bg-grey-50", bubbleIn)}>
              After this, Vrbo counts it as “no response”; requests may auto-decline.
            </Stat>
            <div className={cn("flex flex-wrap items-center gap-6 bg-grey-50 p-8 md:col-span-2", bubbleOut)}>
              <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                <path d="M4 5h16v11H9l-5 4V5z" fill="none" stroke="#14212B" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M8 10h8M8 13h5" stroke="#F0595A" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <p className="m-0 flex-[1_1_260px] text-[16px] leading-[1.55] text-grey-500">
                <strong className="font-semibold text-navy">Airbnb ranks on responsiveness.</strong> It lists “your response times to inquiries” among its search factors, and Communication is one of
                six category ratings on your listing.
              </p>
            </div>
            <div className={cn("flex flex-wrap items-center gap-6 bg-grey-50 p-8 md:col-span-2", bubbleIn)}>
              <div className="text-[44px] leading-none font-bold tracking-[-0.045em] text-navy">12h</div>
              <p className="m-0 flex-[1_1_260px] text-[16px] leading-[1.55] text-grey-500">Vrbo recommends replying within 12 hours, with an 85%+ response rate.</p>
            </div>
          </div>
          <p className="mt-6 mb-0 text-[13px] leading-normal text-grey-500">
            Sources: Vrbo Built to Stay Report (July 2026); Hostfully, Airbnb Superhost criteria (2026); Vrbo Help, responsiveness metrics; Airbnb, How search works.
          </p>
        </div>
      </section>

      {/* MEASURE: 24h bar */}
      <section id="measure" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="ui-eyebrow">How Airbnb measures you</p>
              <h2 className="ui-h2">
                Two numbers, <A>measured differently</A>
              </h2>
              <p className="ui-lead mt-5">
                A host with a full-time job can keep a 100% response rate and still show “responds within a few hours”. We reply in minutes during the day, so your response time stays fast as well as
                your rate.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                { h: "Response rate", t: "Share of new enquiries and booking requests answered within 24 hours, over the past 365 days.", hurt: "missing the 24-hour window, even once." },
                { h: "Response time", t: "How quickly you typically reply, shown to guests on your listing.", hurt: "replies left for the evening or next day." },
              ].map((c, i) => (
                <div key={c.h} className={cn("bg-white p-7", i ? bubbleOut : bubbleIn)}>
                  <h3 className="ui-h3 mb-2">{c.h}</h3>
                  <p className="m-0 mb-3 text-[15px] leading-[1.55] text-grey-500">{c.t}</p>
                  <p className="m-0 text-[14px] font-semibold text-navy">
                    <span className="text-pink">Hurt by:</span> {c.hurt}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-16 rounded-[32px] bg-white px-6 pt-8 pb-7 md:px-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[17px] font-semibold tracking-[-0.015em] text-navy">Your guests’ day, covered</span>
              <span className="flex flex-wrap gap-5 text-[13px] font-medium text-grey-500">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-pink" />
                  Our team live, 8am–8pm
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-grey-200" />
                  Scheduled messages and guidebook
                </span>
              </span>
            </div>
            <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
              {HOURS.map((live, i) => (
                <div key={i} className={cn("h-12 rounded-[6px]", live ? "bg-pink" : "bg-grey-200")} />
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[12px] font-medium text-grey-500">
              <span>00:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>20:00</span>
              <span>24:00</span>
            </div>
            <p className="m-0 mt-5 text-[14px] leading-[1.55] text-grey-500">
              Messages after 8pm are answered first thing the next working morning. Your guidebook gives guests 999 and the gas emergency line at any hour.
            </p>
          </div>
        </div>
      </section>

      {/* JOURNEY: a thread */}
      <section id="journey" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+3rem)]">
            <p className="ui-eyebrow">The guest journey</p>
            <h2 className="ui-h2">
              Every stage, <A>handled</A>
            </h2>
            <p className="ui-lead mt-5">We run the whole conversation, so guests always know what’s next.</p>
            <p className="m-0 mt-8 border-l-2 border-pink pl-5 text-[15px] leading-[1.6] text-grey-500">
              Every message is written as you and signed off: <strong className="font-semibold text-navy">“Warm regards, Reservations Team, [Your Company Name]”</strong>.
            </p>
          </div>
          <ol className="m-0 grid list-none gap-5 rounded-[36px] bg-grey-50 p-4 md:p-8">
            {journey.map((j, i) => {
              const out = i % 2 === 1;
              return (
                <li key={j.h} className={cn("flex flex-col", out ? "items-end" : "items-start")}>
                  <span className="mb-1.5 px-2 text-[12px] font-medium text-grey-500">
                    {String(i + 1).padStart(2, "0")} · {j.when}
                  </span>
                  <div className={cn("max-w-[88%] px-6 py-5", out ? cn(bubbleOut, "bg-navy text-white") : cn(bubbleIn, "bg-white text-navy"))}>
                    <h3 className="m-0 mb-1 text-[18px] font-semibold tracking-[-0.015em]">{j.h}</h3>
                    <p className={cn("m-0 text-[15px] leading-[1.55]", out ? "text-grey-300" : "text-grey-500")}>{j.t}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* STANDARDS */}
      <section id="standards" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Head
            label="Our response standards"
            title={
              <>
                Exactly how fast, <A>by type of message</A>
              </>
            }
            lead="During our hours: 8am to 8pm UK time, Monday to Saturday."
          />
          <div className="grid gap-3">
            {speed.map((s, i) => (
              <div key={s.h} className={cn("grid grid-cols-1 items-center gap-x-10 gap-y-5 bg-white px-7 py-7 md:grid-cols-2 md:px-9", i % 2 ? bubbleOut : bubbleIn)}>
                <div>
                  <h3 className="ui-h3 mb-1.5 text-[19px]">{s.h}</h3>
                  <p className="m-0 text-[14px] leading-normal text-grey-500">{s.ex}</p>
                </div>
                <div>
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <span className="text-[21px] font-semibold tracking-[-0.02em] text-navy">{s.time}</span>
                    <span className="text-right text-[13px] text-grey-500">{s.note}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-grey-100">
                    <div className="h-1.5 rounded-full" style={{ background: s.c, width: s.w }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESEARCH */}
      <section id="research" className={sec}>
        <div className="wrap">
          <Head
            label="Behind a 10-minute reply"
            title={
              <>
                How we answer a question <A>that needs research</A>
              </>
            }
            lead="A guest asks: “What’s the nearest station, and how do we get there?”"
          />
          <ol className="m-0 mb-14 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.h} className={cn("flex min-h-[220px] flex-col justify-between rounded-[28px] p-6", s.tone === "dark" ? "ui-dark" : s.tone === "soft" ? "bg-[#FDECEC]" : "bg-grey-50")}>
                <span className={cn("text-[13px] font-medium", s.tone === "dark" ? "text-pink" : "text-grey-500")}>Step {i + 1}</span>
                <div>
                  <h3 className={cn("m-0 mb-2 text-[18px] font-semibold tracking-[-0.015em]", s.tone === "dark" ? "text-white" : "text-navy")}>{s.h}</h3>
                  <p className={cn("m-0 text-[14px] leading-[1.55]", s.tone === "dark" ? "text-grey-400" : "text-grey-500")}>{s.t}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mx-auto max-w-[660px]">
            <p className="m-0 mb-4 text-center text-[13px] font-medium text-grey-500">The reply the guest gets</p>
            <div className={cn("bg-grey-50 px-7 py-6 text-[16px] leading-[1.7] text-navy", bubbleIn)}>
              <p className="m-0 mb-3">Hi Sarah,</p>
              <p className="m-0 mb-3">
                Great question! The nearest station is [Station Name], about a [X]-minute walk. Turn left out of the front door, then right onto [Street]. Here’s the route on Google Maps: [link]
              </p>
              <p className="m-0 mb-3">If you’d rather not walk, the number [X] bus stops just outside and takes about [X] minutes.</p>
              <p className="m-0 mb-3">Have a lovely evening!</p>
              <p className="m-0">
                Warm regards,
                <br />
                Reservations Team, [Your Company Name]
              </p>
            </div>
            <p className="m-0 mt-2 px-2 text-[12px] text-grey-500">Delivered · 14:12</p>
          </div>
        </div>
      </section>

      {/* CHANNELS */}
      <section id="channels" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="ui-eyebrow">Channels</p>
            <h2 className="ui-h2">
              Every channel, <A>one consistent voice</A>
            </h2>
            <p className="ui-lead mt-5">One tone, one sign-off and one set of facts, so a guest booking direct gets the same experience as an Airbnb guest.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {channels.map((c, i) => (
              <div key={c.n} className={cn("bg-white/[0.06] p-6", i % 2 ? bubbleOut : bubbleIn)}>
                <h3 className="m-0 mb-1.5 text-[17px] font-semibold text-white">{c.n}</h3>
                <p className="m-0 text-[14px] leading-normal text-grey-400">{c.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEMPLATES */}
      <section id="templates" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[40px] bg-white p-7 md:p-14 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="ui-eyebrow">Free download</p>
              <h2 className="ui-h2 text-[clamp(30px,3.6vw,46px)]">
                The 10 messages our team uses, <A>free</A>
              </h2>
              <p className="ui-lead mt-5">
                Booking confirmation, two pre-arrival messages, check-in (with address, Google Maps and what3words), first-morning check, check-out, review request, plus 3 bonus replies. Editable Word
                file.
              </p>
            </div>
            <div className={cn("bg-grey-50 p-7 md:p-8", bubbleOut)}>
              <MailtoForm
                ariaLabel="Download the message templates"
                subject="Send me the guest message templates"
                className="grid gap-4"
                fieldClassName="field rounded-[14px] border-grey-200"
                fields={[
                  { name: "name", label: "First name", type: "text" },
                  { name: "email", label: "Email", type: "email", required: true },
                ]}
                submitLabel="Send me the templates"
                submitClassName="ui-btn ui-btn-primary w-full"
              />
              <div className="mt-5 grid gap-2 border-t border-grey-200 pt-5">
                {isToolLive(messagesToolSlug) ? (
                  <SmartLink href={messagesToolPath} className="ui-link text-[14px]" data-messages-link="templates">
                    Generate a message for your property
                  </SmartLink>
                ) : (
                  <SmartLink href={related[0].href} className="ui-link text-[14px]">
                    Or try the free guest message generator
                  </SmartLink>
                )}
                {isToolLive(guideToolSlug) && (
                  <SmartLink href={guideToolPath} className="ui-link text-[14px]" data-guide-link>
                    Build a welcome guide that answers questions before they&apos;re asked
                  </SmartLink>
                )}
                {isToolLive(registerSlug) && (
                  <SmartLink href={toolBySlug(registerSlug)!.href!} className="ui-link text-[14px]">
                    Keep your guest register with the free builder
                  </SmartLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section id="proof" className={sec}>
        <div className="wrap">
          <Head
            label="Proof"
            title={
              <>
                Our response numbers, <A>with screenshots</A>
              </>
            }
            lead="Real client accounts, shared with permission, updated every quarter."
          />
          <ProofGrid items={proof} />
        </div>
      </section>

      {/* HARD MOMENTS */}
      <section id="hard-moments" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <HardMoments />
        </div>
      </section>

      {/* GREAT MESSAGE */}
      <section id="great-message" className={sec}>
        <div className="wrap">
          <Head
            label="Free to use"
            title={
              <>
                What makes a <A>great guest message</A>
              </>
            }
            lead="The rules our team follows on every reply."
          />
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="rounded-[36px] bg-grey-50 p-5 md:p-10">
              <div className={cn("bg-white p-7 text-[17px] leading-[1.75] text-navy", bubbleIn)}>
                <p className="m-0 mb-3">
                  <Highlight n="1">Hi Tom,</Highlight>
                </p>
                <p className="m-0 mb-3">
                  <Highlight n="2">I hope the drive down went well!</Highlight>
                </p>
                <p className="m-0 mb-3">
                  <Highlight n="3">Yes, there’s free parking for one car</Highlight> in bay <Highlight n="4">14, behind the building</Highlight>. Here’s a photo of the entrance: [link]
                </p>
                <p className="m-0">
                  <Highlight n="5">
                    Warm regards,
                    <br />
                    Reservations Team, [Your Company Name]
                  </Highlight>
                </p>
              </div>
            </div>
            <ol className="m-0 grid list-none p-0">
              {rules.map((r, i) => (
                <li key={i} className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-grey-200 py-4">
                  <span className="text-[16px] font-semibold text-pink">{r.n}</span>
                  <span className="text-[16px] leading-[1.55] text-grey-500">
                    <strong className="font-semibold text-navy">{r.b}</strong> {r.t}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section id="comparison" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <Head
            label="Compare"
            title={
              <>
                Doing it yourself vs. a VA team <A>vs. a management company</A>
              </>
            }
          />
          <div className="overflow-x-auto rounded-[28px] bg-white">
            <table className="w-full min-w-[760px] border-collapse text-[15px] leading-normal">
              <thead>
                <tr>
                  <th className="w-[22%] px-6 py-5">
                    <span className="sr-only-label">Compare</span>
                  </th>
                  <th className="px-6 py-5 text-left text-[14px] font-medium text-grey-500">{compare.cols[0]}</th>
                  <th className="bg-navy px-6 py-5 text-left text-[15px] font-semibold text-white">{compare.cols[1]}</th>
                  <th className="px-6 py-5 text-left text-[14px] font-medium text-grey-500">{compare.cols[2]}</th>
                </tr>
              </thead>
              <tbody>
                {compare.rows.map((r) => (
                  <tr key={r.k} className="border-t border-grey-100">
                    <th scope="row" className="px-6 py-5 text-left align-top font-semibold text-navy">
                      {r.k}
                    </th>
                    <td className="px-6 py-5 align-top text-grey-500">{r.diy}</td>
                    <td className="bg-grey-50 px-6 py-5 align-top font-semibold text-navy">{r.va}</td>
                    <td className="px-6 py-5 align-top text-grey-500">{r.mc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <PackageCta title={packageCta.title} text={packageCta.text} />

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap">
          <Head
            label="FAQ"
            title={
              <>
                Questions hosts ask <A>about guest messaging</A>
              </>
            }
          />
          <FaqGrid items={faq} />
        </div>
      </section>

      <RelatedLinks
        items={related}
        sources={
          <p className="m-0">
            <strong className="font-semibold text-navy">Sources:</strong> {sources} {reviewedBy("November 2026")}
          </p>
        }
      />

      <Composer />
    </>
  );
}

function Bubble({ side, time, children }: { side: "guest" | "team"; time: string; children: ReactNode }) {
  const team = side === "team";
  return (
    <div
      className={cn(
        "max-w-[78%] px-4 py-3 text-[15px] leading-normal",
        team ? "self-end rounded-[20px_20px_6px_20px] bg-navy text-white" : "self-start rounded-[20px_20px_20px_6px] bg-grey-100 text-navy",
      )}
    >
      {children}
      <span className={cn("mt-1.5 block text-[11px]", team ? "text-grey-400" : "text-grey-500")}>{time}</span>
    </div>
  );
}

function Stat({ big, className, textCls, children }: { big: string; className?: string; textCls?: string; children: ReactNode }) {
  return (
    <div className={cn("flex min-h-[200px] flex-col justify-between p-8", className)}>
      <div className="text-[56px] leading-none font-bold tracking-[-0.05em]">{big}</div>
      <p className={cn("m-0 mt-5 text-[15px] leading-normal", textCls ?? "text-grey-500")}>{children}</p>
    </div>
  );
}
