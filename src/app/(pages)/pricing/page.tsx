import { brand } from "@/config/brand";
import { anchors, routes } from "@/config/navigation";
import { onboardingFee, prices, showPrice, singleServicePrices } from "@/config/pricing";
import { cn } from "@/lib/cn";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Dash, Tick } from "@/components/ui/Marks";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import { CommissionCompare } from "./_components/CommissionCompare";
import { Estimator } from "./_components/Estimator";
import { excluded, faq, hero, included, onboarding, packageCards, singles, vatNote } from "./content";
import { seo } from "./seo";

const FREE_TOOLS = [
  { id: "hosting-time-calculator", t: "See how much time we’d save you", attr: { "data-hosting-link": "" } },
  { id: "short-let-profit-calculator", t: "Work out your real profit first", attr: { "data-profit-link": "" } },
  { id: "ai-readiness-listing-scorer", t: "Check your listing’s AI readiness", attr: { "data-scorer-link": "" } },
] as const;

export default function PricingPage() {
  const tools = FREE_TOOLS.map((f) => ({ ...f, tool: toolById(f.id) })).filter((f) => isLive(f.tool));

  return (
    <>
      {/* HERO */}
      <section className="pt-8 pb-16 md:pb-20">
        <div className="wrap">
          <Breadcrumbs seo={seo} className="mb-12 md:mb-16" />
          <div className="mx-auto max-w-[920px] text-center">
            <p className="ui-eyebrow">Pricing</p>
            <h1 className="ui-h1 text-[clamp(40px,5.4vw,72px)]">
              {hero.titleStart} <span className="ui-accent">{hero.titleAccent}</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[700px]">{hero.lead}</p>
            <ul className="m-0 mt-10 flex list-none flex-wrap justify-center gap-x-7 gap-y-3 p-0 text-[15px] font-medium text-navy">
              {hero.trust.map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <Tick size={16} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PACKAGES */}
      <section className="ui-section ui-grey" id="packages">
        <div className="wrap">
          <SectionHead eyebrow="Packages" lead="Run is one package for the daily work. Grow and Build services are separate, so you only pay for what you need.">
            Three ways we help. <span className="ui-accent">One clear price each.</span>
          </SectionHead>
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            {packageCards.map((p) => (
              <div key={p.t} className={cn("flex flex-col rounded-[28px] p-8 md:p-9", p.popular ? "ui-dark" : "bg-white text-navy")}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="ui-h3 text-[28px] font-bold tracking-[-0.035em]">{p.t}</h2>
                  {p.popular && <span className="rounded-full bg-pink px-3 py-1 text-xs font-semibold text-navy">Most hosts start here</span>}
                </div>
                <p className={cn("m-0 mb-7 text-[15px] leading-[1.55] md:min-h-[46px]", p.popular ? "text-grey-400" : "text-grey-500")}>{p.who}</p>
                <p className="m-0 mb-7">
                  <span className={cn("block text-sm", p.popular ? "text-grey-400" : "text-grey-500")}>From</span>
                  <span className="block text-[38px] leading-[1.15] font-bold tracking-[-0.04em]">{showPrice(prices[p.priceKey])}</span>
                  <span className={cn("block text-sm", p.popular ? "text-grey-400" : "text-grey-500")}>{p.unit}</span>
                  {p.extra ? (
                    <span className="mt-3 block text-[13px] font-medium text-white">
                      <span className="mr-2 inline-block size-1.5 rounded-full bg-pink align-middle" aria-hidden="true" />
                      {p.extra}
                    </span>
                  ) : (
                    <span className="mt-3 hidden text-[13px] md:block">&nbsp;</span>
                  )}
                </p>
                <ul className={cn("m-0 mb-8 grid flex-1 list-none content-start gap-3 border-t p-0 pt-7", p.popular ? "border-white/15" : "border-grey-100")}>
                  {p.inc.map((i) => (
                    <li key={i} className="flex items-center gap-3 text-[15px] font-medium">
                      <span className="size-1.5 flex-none rounded-full bg-pink" />
                      {i}
                    </li>
                  ))}
                </ul>
                <SmartLink href={p.href} className={cn("ui-btn w-full", p.popular ? "ui-btn-pink" : "ui-btn-secondary")}>
                  {p.cta}
                </SmartLink>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-10 mb-0 max-w-[720px] text-center text-[14px] leading-[1.6] text-grey-500">{vatNote}</p>
        </div>
      </section>

      {/* ONBOARDING */}
      <section className="ui-section" id="onboarding">
        <div className="wrap">
          <SectionHead eyebrow="Onboarding" lead={onboarding.lead}>
            One onboarding fee, <span className="ui-accent">once per property</span>
          </SectionHead>
          <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-4 md:grid-cols-2">
            {onboarding.cards.map((c, i) => (
              <div key={c.h} className="flex flex-col rounded-[28px] bg-grey-50 p-8 md:p-10">
                <p className="m-0 mb-5 flex size-9 items-center justify-center rounded-full bg-navy text-[14px] font-semibold text-white">{i + 1}</p>
                <h3 className="ui-h3 mb-3">{c.h}</h3>
                <p className="m-0 mb-7 text-[15px] leading-[1.6] text-grey-500">{c.t}</p>
                <ul className="m-0 grid list-none gap-3 border-t border-grey-200 p-0 pt-7">
                  {c.pts.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-[15px] leading-[1.5] font-medium text-navy">
                      <Tick size={16} className="mt-[3px]" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <p className="m-0 mt-auto flex items-baseline justify-between gap-3 pt-8">
                  <span className="text-[14px] text-grey-500">One-off</span>
                  <span className="text-[28px] font-bold tracking-[-0.04em] text-navy">
                    {showPrice(onboardingFee)}
                    <span className="ml-1.5 text-[14px] font-normal tracking-normal text-grey-500">per property</span>
                  </span>
                </p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-10 mb-0 max-w-[640px] text-center text-[15px] text-grey-500">{onboarding.note}</p>
        </div>
      </section>

      {/* FEE VS COMMISSION */}
      <section className="ui-section ui-grey" id="fee-vs-commission">
        <div className="wrap">
          <SectionHead
            eyebrow="Monthly fee vs commission"
            lead="Many management companies take a percentage of every booking. We charge a fixed monthly fee for the remote work, so when you earn more, you keep more."
          >
            Same daily work. <span className="ui-accent">A price that doesn’t grow with your income.</span>
          </SectionHead>
          <CommissionCompare />
          <p className="mx-auto mt-8 mb-0 max-w-[720px] text-center text-[13.5px] leading-[1.6] text-grey-500">
            Uses our starting Run price of {showPrice(prices.run)} per property. Full management usually includes on-site work we don’t do,
            such as cleaning and repairs, so compare like for like.
          </p>
        </div>
      </section>

      {/* ESTIMATOR */}
      <section className="ui-section" id="estimate">
        <div className="wrap">
          <SectionHead eyebrow="Estimate your cost" lead="Choose how many properties and anything extra. You’ll get an exact quote after a free call.">
            Build your <span className="ui-accent">estimate</span>
          </SectionHead>
          <Estimator />
        </div>
      </section>

      {/* GROW AND BUILD SERVICES */}
      <section className="ui-section ui-grey">
        <div className="wrap">
          <SectionHead eyebrow="Grow and Build" lead="Each of these is its own service with its own price. Choose one, or combine them.">
            Need just one thing? <span className="ui-accent">Choose it on its own.</span>
          </SectionHead>
          <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-3 sm:grid-cols-2">
            {singles.map((r) => (
              <SmartLink
                key={r.t}
                href={anchors.service(r.serviceId)}
                className="group flex items-center justify-between gap-5 rounded-[24px] bg-white p-6 text-navy no-underline transition-shadow hover:shadow-[0_12px_32px_rgba(20,33,43,0.08)] md:p-7"
              >
                <span>
                  <span
                    className={cn(
                      "mb-3 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold",
                      r.p === "Grow" ? "bg-pink text-navy" : "bg-grey-100 text-navy",
                    )}
                  >
                    {r.p}
                  </span>
                  <span className="block text-[18px] font-semibold tracking-[-0.02em] group-hover:underline">{r.t}</span>
                  <span className="mt-1 block text-[14px] text-grey-500">
                    {r.s} · {r.b}
                  </span>
                </span>
                <span className="flex-none text-right">
                  <span className="block text-[12px] text-grey-500">From</span>
                  <span className="block text-[24px] font-bold tracking-[-0.03em]">{showPrice(singleServicePrices[r.serviceId] ?? 0)}</span>
                </span>
              </SmartLink>
            ))}
          </div>
          <p className="mt-10 mb-0 text-center">
            <SmartLink href={routes.services} className="ui-link text-[15px]">
              See all services
            </SmartLink>
          </p>
        </div>
      </section>

      {/* INCLUDED / NOT */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="No surprises">
            What’s included, and <span className="ui-accent">what you pay separately</span>
          </SectionHead>
          <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[28px] bg-grey-50 p-8 md:p-10">
              <h3 className="ui-h3 mb-6">Included with Run</h3>
              <ul className="m-0 grid list-none gap-3.5 p-0">
                {included.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] leading-normal font-medium text-navy">
                    <Tick size={16} className="mt-[3px]" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] bg-grey-50 p-8 md:p-10">
              <h3 className="ui-h3 mb-6">Paid by you, directly</h3>
              <ul className="m-0 grid list-none gap-3.5 p-0">
                {excluded.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] leading-normal text-grey-700">
                    <Dash size={16} className="mt-[3px]" />
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-6 mb-0 text-[13px] text-grey-500">We never add a mark-up to your cleaner or trade invoices [confirm].</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">Pricing FAQ</p>
            <h2 className="ui-h2">
              Questions about <span className="ui-accent">cost</span>
            </h2>
            <p className="ui-lead mt-5 mb-8">Still unsure? We’ll talk it through on a free call.</p>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
              Book a 20-minute call
            </SmartLink>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>

      {/* CTA */}
      <section className="ui-section">
        <div className="wrap">
          <div className="ui-dark rounded-[36px] px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="ui-h2 mx-auto max-w-[800px] text-white">
              Start with a free audit. <span className="ui-accent">Decide after.</span>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[600px] !text-grey-400">
              We’ll review your listing and tell you what we’d fix first. If we’re not the right fit, we’ll say so, and you keep the audit.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-pink">
                Get a free listing audit
              </SmartLink>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light">
                Book a 20-minute call
              </SmartLink>
            </div>
            {tools.length > 0 && (
              <div className="mt-10 flex flex-col items-center gap-3 border-t border-white/10 pt-8 md:flex-row md:justify-center md:gap-8">
                {tools.map((f) => (
                  <SmartLink key={f.id} href={toolLink(f.tool!)} className="text-[14px] font-medium text-white no-underline hover:underline" {...f.attr}>
                    {f.t} <span className="text-pink">›</span>
                  </SmartLink>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
