import { brand } from "@/config/brand";
import { serviceHref, services } from "@/content/services";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Tick } from "@/components/ui/Marks";
import { SmartLink } from "@/components/ui/SmartLink";
import { faq, facts, hero, howWeWork, links, niche, quote, story } from "./content";
import { seo } from "./seo";

const initials = brand.team.founder.name
  .split(" ")
  .map((p) => p[0])
  .join("");

export default function AboutPage() {
  const offered = services.filter((s) => !s.comingSoon);
  return (
    <>
      {/* HERO */}
      <section className="border-b border-sand-line bg-sand" data-about-hero>
        <div className="wrap grid grid-cols-1 items-center gap-10 pt-10 pb-14 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:pt-14">
          <div className="min-w-0">
            <Breadcrumbs seo={seo} className="mb-6" />
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 className="font-outfit m-0 mb-5 text-[38px] leading-[1.06] font-semibold tracking-[-1.6px] md:text-[54px]">
              {hero.titleStart} <span className="text-brand">{hero.titleAccent}</span>
            </h1>
            <p className="lead m-0 max-w-[640px]">{hero.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <SmartLink href={brand.links.bookCall} className="btn btn-ink">
                Book a 20-minute call
              </SmartLink>
              <SmartLink href={links.services} className="btn btn-outline">
                See our services
              </SmartLink>
            </div>
          </div>
          <aside className="rounded-[22px] border border-sand-edge bg-white p-6 md:p-7" aria-label="About the founder" data-founder-card>
            <div className="flex items-center gap-4">
              <div className="font-outfit flex size-16 flex-none items-center justify-center rounded-full bg-ink text-xl font-semibold text-white" aria-hidden="true">
                {initials}
              </div>
              <div>
                <p className="m-0 text-lg font-extrabold">{brand.team.founder.name}</p>
                <p className="m-0 text-sm text-body">
                  {brand.team.founder.role}, {brand.name}
                </p>
              </div>
            </div>
            <dl className="m-0 mt-6 grid gap-3">
              {facts.map((f) => (
                <div key={f.k} className="flex items-baseline justify-between gap-4 border-t border-line pt-3" data-fact={f.k}>
                  <dt className="text-xs font-extrabold tracking-[0.8px] text-muted uppercase">{f.k}</dt>
                  <dd className="m-0 text-right text-[15px] font-bold">{f.v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      {/* STORY */}
      <section className="sec" aria-labelledby="story" data-story>
        <div className="wrap grid grid-cols-1 items-start gap-12 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <div className="md:sticky md:top-24">
            <p className="eyebrow">My story</p>
            <h2 id="story" className="h2">How an SEO specialist ended up running a short-let team</h2>
            <p className="lead m-0">It didn’t start with a plan. It started with a friend who needed a website.</p>
          </div>
          <ol className="m-0 grid list-none gap-0 border-l-2 border-sand-edge p-0 pl-7">
            {story.map((s, i) => (
              <li key={s.h} className="relative pb-9 last:pb-0" data-story-step={i + 1}>
                <span className="font-outfit absolute top-0 -left-[46px] flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="m-0 mb-1.5 text-[19px] font-extrabold">{s.h}</h3>
                <p className="m-0 text-[15.5px] leading-[1.65] text-body">{s.t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* QUOTE */}
      <section className="pb-[72px]" data-quote>
        <div className="wrap">
          <figure className="m-0 rounded-[26px] bg-ink px-7 py-12 text-white md:px-14">
            <blockquote className="font-outfit m-0 max-w-[860px] text-[24px] leading-[1.35] font-semibold tracking-[-0.5px] md:text-[30px]">“{quote.text}”</blockquote>
            <figcaption className="mt-5 text-sm font-bold text-coral-200">{quote.by}</figcaption>
          </figure>
        </div>
      </section>

      {/* ONE NICHE */}
      <section className="sec bg-cloud-2" aria-labelledby="niche" data-niche>
        <div className="wrap">
          <div className="mb-10 max-w-[720px]">
            <p className="eyebrow">{niche.eyebrow}</p>
            <h2 id="niche" className="h2">
              {niche.title}
            </h2>
            <p className="lead m-0">{niche.lead}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {niche.points.map((p) => (
              <div key={p.h} className="rounded-[22px] border border-line bg-white p-7">
                <Tick />
                <h3 className="m-0 mt-3 mb-2 text-[17px] font-extrabold">{p.h}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-body">{p.t}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 mb-0 text-sm text-body">
            Our free{" "}
            <SmartLink href={links.rules} className="font-bold text-brand">
              UK Rules Hub
            </SmartLink>{" "}
            and{" "}
            <SmartLink href={links.tools} className="font-bold text-brand">
              free tools
            </SmartLink>{" "}
            come from the same work.
          </p>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="sec" aria-labelledby="how" data-how>
        <div className="wrap">
          <div className="mb-10">
            <p className="eyebrow">How we work</p>
            <h2 id="how" className="h2">
              A remote team that works on UK time
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howWeWork.map((h) => (
              <div key={h.h} className="rounded-[20px] border border-line p-6">
                <h3 className="m-0 mb-2 text-[16px] font-extrabold">{h.h}</h3>
                <p className="m-0 text-[14.5px] leading-[1.6] text-body">{h.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE HELP WITH */}
      <section className="pb-[72px]" aria-labelledby="help" data-help>
        <div className="wrap">
          <div className="rounded-[22px] bg-sand p-7 md:p-9">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
              <div>
                <h2 id="help" className="font-outfit m-0 mb-1.5 text-2xl font-semibold tracking-[-0.6px]">
                  What we help with
                </h2>
                <p className="m-0 text-sm leading-[1.6] text-body">
                  Everything that can be done remotely, for hosts, holiday let owners and property managers.{" "}
                  <SmartLink href={links.whoWeHelp} className="font-bold text-brand">
                    Who we help
                  </SmartLink>
                </p>
              </div>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {offered.map((s) => (
                  <li key={s.id}>
                    <SmartLink href={serviceHref(s.id)} className="inline-flex min-h-11 items-center rounded-xl border border-sand-edge bg-white px-3.5 text-sm font-bold text-ink" data-service-link={s.id}>
                      {s.name}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec bg-cloud-2">
        <div className="wrap grid grid-cols-1 items-start gap-12 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="h2">Questions about us</h2>
            <p className="lead m-0">Anything else you’d like to know? Just ask.</p>
          </div>
          <Faq items={faq} variant="who" />
        </div>
      </section>

      {/* CTA */}
      <section className="sec">
        <div className="wrap">
          <div className="rounded-[26px] bg-ink px-6 py-14 text-center text-white md:px-12">
            <h2 className="font-outfit mx-auto mb-3 max-w-[720px] text-[32px] leading-[1.1] font-semibold tracking-[-1.2px] md:text-[42px]">Let’s talk about your short let</h2>
            <p className="mx-auto mb-7 max-w-[540px] text-base leading-[1.6] text-mist">Send us your listing for a free audit, or book a 20-minute call. Honest advice, no obligation.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <SmartLink href={brand.links.freeAudit} className="btn btn-coral">
                Get a free listing audit
              </SmartLink>
              <SmartLink href={brand.links.bookCall} className="btn btn-white">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
