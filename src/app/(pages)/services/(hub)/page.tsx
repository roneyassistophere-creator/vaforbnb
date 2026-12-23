import { brand } from "@/config/brand";
import { prices, showPrice } from "@/config/pricing";
import { packages, services } from "@/content/services";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as hostingToolPath, toolSlug as hostingToolSlug } from "@/content/tools/hostingTimeId";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { Dash, Tick } from "@/components/ui/Marks";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import { ServiceFinder } from "./_components/ServiceFinder";
import { always, faq, steps } from "./content";
import { seo } from "./seo";

export default function ServicesPage() {
  return (
    <>
      <ServiceFinder breadcrumbs={<Breadcrumbs seo={seo} />} />

      {/* PACKAGES COMPARE */}
      <section className="ui-section" id="packages">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">Packages</p>
            <h2 className="ui-h2 text-[clamp(32px,3.6vw,46px)]">
              Prefer a package? <span className="ui-accent">Here’s what’s in each</span>
            </h2>
            <p className="ui-lead mt-5">
              Most hosts start with Run, then add Grow or Build when they’re ready. Run is one package; Grow and Build services can be picked one at a time.
            </p>
            <div className="mt-8 grid gap-2.5">
              {packages.map((k) => (
                <div key={k.key} className="flex items-center gap-4 rounded-[18px] bg-grey-50 px-5 py-4">
                  <span
                    className="flex size-10 flex-none items-center justify-center rounded-[12px] text-[16px] font-bold"
                    style={{ background: k.bg, color: k.fg }}
                  >
                    {k.n}
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-[17px] font-semibold tracking-[-0.015em] text-navy">{k.title}</p>
                    <p className="m-0 mt-0.5 text-[14px] text-grey-500">
                      {k.line} · from <span className="font-semibold text-navy">{showPrice(prices[k.key])}</span>
                      {k.unit && ` ${k.unit}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {isToolLive(hostingToolSlug) && (
              <SmartLink href={hostingToolPath} className="ui-link mt-6 inline-flex" data-hosting-link>
                See how much time we’d save you (free tool)
              </SmartLink>
            )}
          </div>
          <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-grey-200">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[14px] sm:min-w-[520px]">
                <thead>
                  <tr className="bg-grey-50">
                    <th className="px-5 py-4 text-left text-[13px] font-semibold text-grey-500">Service</th>
                    {packages.map((p) => (
                      <th key={p.key} className="px-2 py-4 text-center align-top text-[15px] font-semibold text-navy">
                        {p.title}
                        {p.key === "grow" && <span className="mt-0.5 block text-[11.5px] font-medium text-grey-500">each separate</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {services.filter((s) => !s.comingSoon).map((s) => (
                    <tr key={s.id} className="border-t border-grey-100">
                      <th scope="row" className="px-5 py-3.5 text-left font-medium text-navy">
                        {s.name}
                      </th>
                      {packages.map((p) => {
                        const yes = s.pack === p.key;
                        return (
                          <td key={p.key} className="px-2 py-3.5">
                            <span className="flex justify-center">{yes ? <Tick /> : <Dash />}</span>
                            <span className="sr-only-label">{yes ? "Included" : "Not included"}</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0 border-t border-grey-100 px-5 py-4 text-[12.5px] leading-[1.6] text-grey-500">
              Run is one package: all seven services, from {showPrice(prices.run)} per property per month, and less per property as your portfolio grows. Grow services are separate, each quoted and priced on its own.
            </p>
          </div>
        </div>
      </section>

      {/* INCLUDED IN EVERY SERVICE */}
      <section className="ui-section ui-grey" id="every-service">
        <div className="wrap">
          <SectionHead eyebrow="Every service, every plan">
            What you get, <span className="ui-accent">whichever services you choose</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {always.map((a) => (
              <div key={a.h} className="ui-card p-8">
                <span className="flex size-12 items-center justify-center rounded-[14px] bg-grey-50">
                  <Icon name={a.icon} size={24} color="#14212B" />
                </span>
                <h3 className="ui-h3 mt-6">{a.h}</h3>
                <p className="m-0 mt-2 text-[15px] leading-[1.6] text-grey-500">{a.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW WE START */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="Getting started" lead="No long contract to read first. A call, an audit, then we get to work.">
            Start in <span className="ui-accent">three steps</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="ui-card p-8 md:p-9">
                <span className="block text-[56px] leading-none font-bold tracking-[-0.05em] text-pink">{s.n}</span>
                <h3 className="ui-h3 mt-8">{s.h}</h3>
                <p className="m-0 mt-2 text-[15px] leading-[1.6] text-grey-500">{s.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions about <span className="ui-accent">our services</span>
            </h2>
            <p className="ui-lead mt-5">More answers on each service page.</p>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary mt-8">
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
            <h2 className="ui-h2 mx-auto max-w-[760px] text-white">
              Not sure which services <span className="ui-accent">you need?</span>
            </h2>
            <p className="ui-lead mx-auto mt-5 max-w-[620px] !text-grey-400">
              Send us your listing. We’ll review it for free and tell you honestly what we’d fix first, even if that’s
              nothing we sell.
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
