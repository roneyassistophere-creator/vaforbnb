import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { prices, showPrice } from "@/config/pricing";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Cross, Tick } from "@/components/ui/Marks";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import { PersonaExplorer } from "./_components/PersonaExplorer";
import { faq, fitNo, fitYes, nations, sizes, stack } from "./content";
import { seo } from "./seo";

export default function WhoWeHelpPage() {
  return (
    <>
      <PersonaExplorer breadcrumbs={<Breadcrumbs seo={seo} />} />

      {/* BY PORTFOLIO SIZE */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead
            eyebrow="By portfolio size"
            lead={`You don’t need many properties to work with us. Run starts from ${showPrice(prices.run)} per property per month, and the more properties you have with us, the lower the price per property.`}
          >
            One property or fifty, <span className="ui-accent">the support grows with you</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sizes.map((z) => (
              <div key={z.n} className="ui-card flex flex-col p-8">
                <p className="m-0 text-[48px] leading-none font-bold tracking-[-0.05em] text-pink">{z.n}</p>
                <p className="m-0 mt-2 text-[14px] font-semibold text-grey-500">{z.l}</p>
                <h3 className="ui-h3 mt-6">{z.h}</h3>
                <ul className="m-0 mt-4 grid flex-1 list-none content-start gap-2.5 p-0">
                  {z.pts.map((x) => (
                    <li key={x} className="flex items-start gap-2.5 text-[14.5px] leading-normal text-grey-500">
                      <span className="mt-[8px] size-1.5 flex-none rounded-full bg-pink" />
                      {x}
                    </li>
                  ))}
                </ul>
                <span className="ui-tag mt-6 self-start">{z.pkg}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHERE IN THE UK */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">Across the UK</p>
            <h2 className="ui-h2 text-[clamp(32px,3.6vw,48px)]">
              Every nation has different rules. <span className="ui-accent">We keep track.</span>
            </h2>
            <p className="ui-lead mt-5">
              Our team works with hosts in England, Scotland, Wales and Northern Ireland. We help you keep dates, records
              and listing details in order, and our free UK Rules Hub explains the rules in plain English.
            </p>
            <SmartLink href={routes.ukRules} className="ui-btn ui-btn-secondary mt-8">
              Open the UK Rules Hub
            </SmartLink>
            <p className="mt-4 mb-0 text-[13px] text-grey-500">
              General information, not legal advice. Last checked: {brand.content.rulesLastChecked}.
            </p>
          </div>
          <div className="grid gap-3">
            {nations.map((n) => (
              <div key={n.t} className="grid grid-cols-1 gap-2 rounded-[20px] bg-white px-6 py-5 md:grid-cols-[210px_minmax(0,1fr)] md:items-center md:gap-6">
                <span className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG flags */}
                  <img src={n.flag} alt="" width={30} height={20} className="h-5 w-[30px] flex-none rounded-[4px] object-cover ring-1 ring-grey-200" />
                  <span className="text-[17px] font-semibold tracking-[-0.015em] text-navy">{n.t}</span>
                </span>
                <span className="text-[15px] leading-[1.55] text-grey-500">{n.r}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOOLS WE WORK WITH */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead
            eyebrow="Your setup"
            lead="No need to change platforms. We work in the tools you already use, and help set one up if you need it."
          >
            We work <span className="ui-accent">inside your setup</span>
          </SectionHead>
          <ul className="m-0 mx-auto flex max-w-[860px] list-none flex-wrap justify-center gap-2.5 p-0">
            {stack.map((s) => (
              <li key={s} className="rounded-full bg-grey-50 px-5 py-3 text-[15px] font-semibold text-navy">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HONEST FIT */}
      <section className="ui-section ui-grey">
        <div className="wrap">
          <SectionHead
            eyebrow="Honest fit"
            lead="We’d rather tell you now than waste your time. Here’s when we work well, and when we don’t."
          >
            Are we <span className="ui-accent">right for you?</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="ui-card p-8 md:p-10">
              <h3 className="m-0 mb-6 text-[24px] font-bold tracking-[-0.03em] text-navy">A great fit if you…</h3>
              <ul className="m-0 grid list-none gap-4 p-0">
                {fitYes.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[16px] leading-normal font-medium text-navy">
                    <Tick className="mt-0.5" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ui-card p-8 md:p-10">
              <h3 className="m-0 mb-6 text-[24px] font-bold tracking-[-0.03em] text-grey-500">Probably not a fit if you…</h3>
              <ul className="m-0 grid list-none gap-4 p-0">
                {fitNo.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[16px] leading-normal text-grey-500">
                    <Cross className="mt-0.5" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions about <span className="ui-accent">working with us</span>
            </h2>
            <p className="ui-lead mt-5">Still unsure if we’re right for your setup? Ask us.</p>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary mt-8">
              Book a 20-minute call
            </SmartLink>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 md:pb-28">
        <div className="wrap">
          <div className="ui-dark rounded-[36px] px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="ui-h2 mx-auto max-w-[800px] text-white">
              Whatever your setup, <span className="ui-accent">let’s see where we can help</span>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[600px] !text-grey-400">
              Send us your listing for a free audit, or book a 20-minute call. Honest advice, no obligation.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-pink">
                Get a free listing audit
              </SmartLink>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
