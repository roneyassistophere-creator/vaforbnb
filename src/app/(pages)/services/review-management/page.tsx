import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartLink } from "@/components/ui/SmartLink";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as messagesToolPath, toolSlug as messagesToolSlug } from "@/content/tools/guestMessagesId";
import { reviewedBy } from "@/components/service/ServiceBlocks";
import { ReplySimulator, StarProgress, StaySelector, Stars } from "./_components/Interactive";
import { anatomy, anatomyReply, canGo, cantGo, catchEarly, facts, faq, gatingRules, honest, included, loop, never, owned, packageCta, process, proof, sources, wall } from "./content";
import { seo } from "./seo";

/*
 * Theme: "Five stars". Editorial and typographic: a reading-progress bar of five stars
 * that fill as you scroll, a staggered wall of reviews, pull quotes with large pink
 * quotation marks, and big figures. Brand palette only.
 */

const sec = "py-20 md:py-[130px]";

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-eyebrow", className)}>{children}</p>;
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("ui-h2 max-w-[860px]", className)}>{children}</h2>;
}

function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ui-lead mt-5 max-w-[660px]", className)}>{children}</p>;
}

const A = ({ children }: { children: ReactNode }) => <span className="ui-accent">{children}</span>;

/** Big pink opening quote mark, the page's signature. */
const Quote = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 36" className={cn("block h-auto w-14", className)} aria-hidden="true">
    <path d="M0 36V22C0 10 6 2 18 0l2 5c-6 2-9 6-9 11h8v20H0zm27 0V22c0-12 6-20 18-22l2 5c-6 2-9 6-9 11h8v20H27z" fill="#F0595A" />
  </svg>
);

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#F0595A" />
    </svg>
  );
}

export default function ReviewManagementPage() {
  return (
    <>
      <StarProgress />

      {/* HERO + REVIEW WALL */}
      <section className="overflow-hidden bg-white">
        <div className="wrap pt-14 pb-24 md:pt-20 md:pb-32">
          <div className="mx-auto mb-16 max-w-[960px] text-center md:mb-20">
            <div className="mb-8 flex justify-center">
              <Breadcrumbs seo={seo} />
            </div>
            <div className="mb-8 flex justify-center">
              <Stars n={5} size={28} />
            </div>
            <h1 className="ui-h1">
              You’re not replying to one guest. <A>You’re replying to the next hundred.</A>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[720px]">
              Reviews are your reputation and your ranking. We manage them by hand: every reply written in your voice, criticism answered without arguing, review requests timed to how the stay really
              went, and every complaint turned into a fix.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="#audit" className="ui-btn ui-btn-primary">
                Get a free review audit
              </a>
              <a href="#call" className="ui-btn ui-btn-secondary">
                Book a 20-minute call
              </a>
            </div>
          </div>
          <div className="relative rounded-[40px] bg-grey-50 p-4 md:p-8">
            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-3 md:gap-4">
              {wall.map((r) => (
                <figure key={r.t} className={cn("m-0 rounded-[28px] bg-white p-6 shadow-[0_18px_50px_-24px_rgba(20,33,43,0.2)]", r.offset)}>
                  <div className="mb-4 flex items-center justify-between">
                    <Stars n={r.stars} />
                    <span className="text-[12px] font-medium text-grey-500">{r.who}</span>
                  </div>
                  <blockquote className="m-0 text-[16px] leading-[1.55] font-medium text-navy">“{r.t}”</blockquote>
                  {r.reply && (
                    <div className="mt-5 border-l-2 border-pink pl-4">
                      <p className="m-0 mb-1 text-[12px] font-semibold text-navy">Response from your host</p>
                      <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{r.reply}</p>
                    </div>
                  )}
                </figure>
              ))}
            </div>
          </div>
          <p className="m-0 mt-4 text-center text-[12px] text-grey-500">Illustrative reviews. Replace with real, anonymised examples.</p>
        </div>
      </section>

      {/* WHY */}
      <section id="why" className={cn(sec, "pt-0 md:pt-0")}>
        <div className="wrap">
          <div className="mb-16 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Why reviews deserve a human</Label>
              <H2>
                Your rating decides where you rank, <A>and who clicks</A>
              </H2>
            </div>
            <Lead className="mt-0">Airbnb and Booking.com reward well-reviewed listings. A slow slide in ratings costs bookings quietly, long before you notice.</Lead>
          </div>
          <div className="grid grid-cols-1 border-t border-navy sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.n} className={cn("pt-8 pr-8 pb-4", i > 0 && "lg:border-l lg:border-grey-200 lg:pl-8")}>
                <p className="m-0 mb-4 text-[44px] leading-none font-bold tracking-[-0.045em] text-navy">{f.n}</p>
                <p className="m-0 mb-3 text-[16px] leading-[1.5] text-grey-700">{f.t}</p>
                <p className="m-0 text-[12px] text-grey-500">{f.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REPLY SIMULATOR */}
      <section id="simulator" className={cn(sec, "ui-dark")}>
        <div className="wrap">
          <ReplySimulator />
          <p className="m-0 mt-5 text-center text-[12px] text-grey-400">Illustrative example.</p>
        </div>
      </section>

      {/* ANATOMY */}
      <section id="anatomy" className={sec}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>The anatomy of a good reply</Label>
            <H2>
              Four steps, <A>every time</A>
            </H2>
            <ol className="m-0 mt-10 list-none p-0">
              {anatomy.map((s, i) => (
                <li key={s.h} className="flex items-start gap-5 border-t border-grey-200 py-5">
                  <span className="flex size-10 flex-none items-center justify-center rounded-full text-[15px] font-semibold text-navy" style={{ background: s.bg }}>
                    {i + 1}
                  </span>
                  <span>
                    <strong className="mb-1 block text-[18px] font-semibold tracking-[-0.015em] text-navy">{s.h}</strong>
                    <span className="text-[15px] leading-[1.55] text-grey-500">{s.t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[36px] bg-grey-50 p-7 md:p-10">
            <p className="m-0 mb-5 text-[13px] font-medium text-grey-500">A reply, colour-coded by step</p>
            <p className="m-0 text-[20px] leading-[2] text-navy">
              {anatomyReply.map((t, i) => (
                <span key={t}>
                  <span className="rounded-[8px] px-1.5 py-[3px] [box-decoration-break:clone]" style={{ background: anatomy[i].bg }}>
                    {t}
                  </span>{" "}
                </span>
              ))}
            </p>
            <div className="ui-dark mt-8 rounded-[24px] px-6 py-5 text-[15px] leading-[1.6]">
              <strong className="font-semibold text-pink">Our rule:</strong> never reply in anger, never in the same hour a painful review lands. We check the facts with you and your cleaner, then
              publish a reply you’re comfortable with.
            </div>
            {isToolLive(messagesToolSlug) && (
              <SmartLink href={`${messagesToolPath}`} className="ui-link mt-6 inline-flex text-[15px]" data-messages-link="reviews">
                Reply to a review the right way (free tool)
              </SmartLink>
            )}
          </div>
        </div>
      </section>

      {/* STAY OUTCOME */}
      <section id="outcome" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <StaySelector
            heading={
              <>
                <Label>Why we don’t automate review requests</Label>
                <H2 className="text-[clamp(30px,3.6vw,46px)]">
                  A cheerful template after a bad stay is <A>an invitation to a 2-star review</A>
                </H2>
                <Lead className="mb-10">Our team reads the whole stay before saying anything. Pick how the stay went:</Lead>
              </>
            }
          />
        </div>
      </section>

      {/* CATCH BEFORE + LOOP */}
      <section id="prevent" className={sec}>
        <div className="wrap">
          <div className="mx-auto mb-16 max-w-[900px] text-center">
            <Quote className="mx-auto mb-8 w-16" />
            <h2 className="ui-h2">
              The best bad review is the one <A>that never gets written.</A>
            </h2>
            <p className="m-0 mt-6 text-[15px] font-medium text-grey-500">Catch problems before the review</p>
          </div>
          <div className="mb-28 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {catchEarly.map((c) => (
              <div key={c.h} className="flex min-h-[200px] flex-col justify-between rounded-[28px] bg-grey-50 p-7">
                <p className="m-0 text-[13px] font-medium text-pink">{c.when}</p>
                <div>
                  <p className="m-0 mb-2 text-[18px] font-semibold tracking-[-0.015em] text-navy">{c.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{c.t}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Turning reviews into a better listing</Label>
              <H2>
                Every review is <A>free advice</A>
              </H2>
              <Lead>Each month we track your category ratings and recurring comments, and pass them to the person who can fix them.</Lead>
            </div>
            <div className="grid">
              {loop.map((l) => (
                <div key={l.cat} className="grid grid-cols-[110px_22px_minmax(0,1fr)] items-center gap-3 border-b border-grey-200 py-4 first:border-t md:grid-cols-[140px_28px_minmax(0,1fr)]">
                  <span className="text-[15px] font-semibold text-navy">{l.cat}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#F0595A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-[15px] leading-[1.45] text-grey-500">
                    <strong className="font-semibold text-navy">{l.to}:</strong> {l.fix}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* REMOVAL */}
      <section id="removal" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <Label>When a review breaks the rules</Label>
            <H2 className="mx-auto">
              What Airbnb will <A>and won’t remove</A>
            </H2>
          </div>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-[32px] bg-white p-8 md:p-10">
              <p className="m-0 mb-5 inline-flex items-center gap-2 text-[14px] font-semibold text-navy">
                <span className="size-2 rounded-full bg-navy" />
                May be removed
              </p>
              {canGo.map((c) => (
                <div key={c.h} className="border-t border-grey-100 py-4">
                  <p className="m-0 mb-1 text-[17px] font-semibold tracking-[-0.01em] text-navy">{c.h}</p>
                  <p className="m-0 text-[15px] leading-normal text-grey-500">{c.t}</p>
                </div>
              ))}
            </div>
            <div className="rounded-[32px] bg-white p-8 md:p-10">
              <p className="m-0 mb-5 inline-flex items-center gap-2 text-[14px] font-semibold text-navy">
                <span className="size-2 rounded-full bg-pink" />
                Won’t be removed
              </p>
              {cantGo.map((c) => (
                <div key={c} className="border-t border-grey-100 py-4">
                  <p className="m-0 text-[17px] font-semibold tracking-[-0.01em] text-navy">{c}</p>
                </div>
              ))}
              <p className="m-0 mt-5 text-[15px] leading-[1.6] text-grey-500">
                When a review clearly breaks the rules, we prepare a calm, evidence-backed request: messages, photos, timestamps. When it doesn’t, we write the best possible public reply.
              </p>
            </div>
          </div>
          <p className="m-0 mt-5 text-center text-[13px] leading-normal text-grey-500">Source: Airbnb Help, Reviews policy (article 2673).</p>
        </div>
      </section>

      {/* BEYOND OTAs */}
      <section id="beyond" className={sec}>
        <div className="wrap">
          <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Label>Reviews beyond the booking platforms</Label>
              <H2>
                Build a reputation <A>you own</A>
              </H2>
            </div>
            <Lead className="mt-0">Airbnb and Booking.com reviews belong to those platforms. Reviews on Google, Trustpilot and your website support your brand and your direct bookings.</Lead>
          </div>
          <div className="mb-16 grid grid-cols-1 gap-3 md:grid-cols-3">
            {owned.map((o) => (
              <div key={o.h} className="flex min-h-[220px] flex-col justify-between gap-4 rounded-[32px] p-8" style={{ background: o.bg, color: o.fg }}>
                <span className="text-[26px] font-semibold tracking-[-0.03em]">{o.h}</span>
                <span className="text-[15px] leading-[1.55] opacity-80">{o.t}</span>
              </div>
            ))}
          </div>
          <div className="rounded-[40px] bg-grey-50 p-8 md:p-12">
            <p className="m-0 mb-10 flex items-center gap-3 text-[22px] leading-[1.25] font-semibold tracking-[-0.025em] text-navy">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                <path d="M12 3l10 18H2L12 3z" fill="none" stroke="#F0595A" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M12 10v5M12 18v.5" stroke="#F0595A" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Where many hosts get it wrong: inviting only happy guests
            </p>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {gatingRules.map((r) => (
                <figure key={r.who} className="m-0">
                  <Quote className="mb-5 w-9" />
                  <blockquote className="m-0 text-[19px] leading-[1.4] font-medium tracking-[-0.015em] text-navy">{r.q}</blockquote>
                  <figcaption className="mt-4 text-[13px] font-medium text-grey-500">{r.who}</figcaption>
                </figure>
              ))}
            </div>
            <div className="ui-dark mt-10 rounded-[24px] px-7 py-6 text-[16px] leading-[1.6]">
              <strong className="font-semibold text-pink">So we invite every guest the same way,</strong> with a neutral request for honest feedback, and never offer discounts or gifts for reviews.
              Because we fix problems during the stay, most guests are happy anyway.
            </div>
          </div>
          <p className="m-0 mt-5 text-[13px] leading-normal text-grey-500">
            Sources: Google contributed content guidelines (via Search Engine Land); Trustpilot Guidelines for Businesses; CMA fake reviews guidance (CMA208, April 2025).
          </p>
        </div>
      </section>

      {/* NEVER DO */}
      <section id="never" className={cn(sec, "ui-dark")}>
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Label>What we never do</Label>
            <H2>
              Shortcuts that cost you more <A>than they save</A>
            </H2>
            <Lead>Airbnb’s reviews policy bans incentives and pressure. UK law bans fake reviews (Digital Markets, Competition and Consumers Act 2024, with CMA guidance).</Lead>
          </div>
          <ul className="m-0 grid list-none p-0">
            {never.map((n) => (
              <li key={n} className="flex items-center gap-4 border-b border-white/10 py-5 first:border-t">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="flex-none">
                  <circle cx="12" cy="12" r="10" fill="none" stroke="#F0595A" strokeWidth="1.8" />
                  <path d="M5 19L19 5" stroke="#F0595A" strokeWidth="1.8" />
                </svg>
                <span className="text-[17px] font-medium">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* GUEST REVIEWS + INCLUDED */}
      <section id="guest-reviews" className={sec}>
        <div className="wrap grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <Label>Reviewing your guests</Label>
            <H2>
              Fair, factual, <A>never retaliatory</A>
            </H2>
            <Lead className="mb-10">
              Host reviews of guests help other hosts and encourage good behaviour. We write one for every guest in your name, and flag any stay where an honest note about house rules is needed.
            </Lead>
            <figure className="m-0 rounded-[32px] bg-grey-50 p-8">
              <Quote className="mb-5 w-10" />
              <blockquote className="m-0 text-[19px] leading-[1.5] font-medium tracking-[-0.01em] text-navy">
                Sam and family were lovely guests: great communication, followed the house rules and left the flat tidy. Welcome back any time.
              </blockquote>
              <figcaption className="mt-4 text-[13px] text-grey-500">Example host review of a guest</figcaption>
            </figure>
          </div>
          <div>
            <Label>What’s included</Label>
            <ul className="m-0 mt-2 list-none p-0">
              {included.map((i) => (
                <li key={i.h} className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 border-t border-grey-200 py-5">
                  <StarIcon />
                  <span>
                    <strong className="mb-1 block text-[17px] font-semibold tracking-[-0.01em] text-navy">{i.h}</strong>
                    <span className="text-[15px] leading-normal text-grey-500">{i.t}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PROCESS + HONEST + PROOF */}
      <section id="audit" className={cn(sec, "bg-grey-50")}>
        <div className="wrap">
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <Label>How it works</Label>
            <H2 className="mx-auto">
              Starts with a <A>free review audit</A>
            </H2>
          </div>
          <ol className="m-0 mb-14 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {process.map((p) => (
              <li key={p.n} className="flex min-h-[220px] flex-col justify-between rounded-[28px] bg-white p-6">
                <span className="text-[44px] leading-none font-bold tracking-[-0.05em] text-pink">{p.n}</span>
                <div>
                  <p className="m-0 mb-1.5 text-[17px] font-semibold tracking-[-0.015em] text-navy">{p.h}</p>
                  <p className="m-0 text-[14px] leading-[1.55] text-grey-500">{p.t}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-[32px] bg-white p-8">
              <p className="m-0 mb-5 text-[17px] font-semibold tracking-[-0.015em] text-navy">What to expect, honestly</p>
              {honest.map((h) => (
                <p key={h.b} className="m-0 border-t border-grey-100 py-3.5 text-[15px] leading-[1.55] text-grey-500">
                  <strong className="font-semibold text-navy">{h.b}</strong> {h.t}
                </p>
              ))}
            </div>
            <div className="rounded-[32px] border border-dashed border-grey-300 p-8">
              <p className="m-0 mb-5 text-[17px] font-semibold tracking-[-0.015em] text-navy">Proof</p>
              {proof.map((p) => (
                <div key={p.k} className="flex justify-between gap-3 border-t border-grey-200 py-3.5 text-[15px] text-grey-500">
                  <span>{p.k}</span>
                  <strong className="font-semibold text-navy">{p.v}</strong>
                </div>
              ))}
              <p className="m-0 mt-4 text-[13px] text-grey-500">Real, anonymised examples only: rating trends, a difficult review and our reply, category ratings over time.</p>
            </div>
          </div>
          <div className="mt-12 text-center">
            <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-primary">
              Request my free review audit
            </SmartLink>
          </div>
        </div>
      </section>

      {/* RUN */}
      <section id="call" className="ui-dark">
        <div className="wrap py-20 text-center md:py-[120px]">
          <div className="mb-8 flex justify-center">
            <Stars n={5} size={24} empty="#2A3A46" />
          </div>
          <p className="ui-eyebrow">Included in the Run package</p>
          <h2 className="ui-h2 mx-auto max-w-[800px]">{packageCta.title}</h2>
          <p className="ui-lead mx-auto mt-5 max-w-[620px]">{packageCta.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-pink">
              Book a 20-minute call
            </SmartLink>
            <a href="#audit" className="ui-btn ui-btn-ghost-light">
              Get a free review audit
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={sec}>
        <div className="wrap max-w-[920px]">
          <div className="mb-14 text-center">
            <Label>FAQ</Label>
            <H2 className="mx-auto">
              Questions hosts ask <A>about reviews</A>
            </H2>
          </div>
          <div className="grid">
            {faq.map((q, i) => (
              <div key={q.q} className="grid grid-cols-1 gap-3 border-t border-grey-200 py-8 md:grid-cols-[60px_minmax(0,1fr)] md:gap-6">
                <span className="text-[15px] font-semibold text-pink">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="m-0 mb-3 text-[21px] leading-[1.3] font-semibold tracking-[-0.02em] text-navy">{q.q}</h3>
                  <p className="m-0 text-[16px] leading-[1.65] text-grey-500">{q.a}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="m-0 mt-10 text-center text-[13px] leading-[1.7] text-grey-500">
            <strong className="font-semibold text-navy">Sources:</strong> {sources} {reviewedBy("November 2026")}
          </p>
        </div>
      </section>
    </>
  );
}
