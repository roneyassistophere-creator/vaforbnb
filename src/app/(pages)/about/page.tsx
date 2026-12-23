import Image from "next/image";
import { brand } from "@/config/brand";
import { serviceHref, services } from "@/content/services";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Tick } from "@/components/ui/Marks";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import founderPhoto from "@/assets/team/kazi-rajib.jpg";
import founderFace from "@/assets/team/kazi-rajib-face.jpg";
import { faq, facts, hero, howWeWork, links, niche, quote, story } from "./content";
import { seo } from "./seo";

const founder = brand.team.founder;

export default function AboutPage() {
  const offered = services.filter((s) => !s.comingSoon);
  return (
    <>
      {/* HERO */}
      <section className="pt-8 pb-16 md:pb-24" data-about-hero>
        <div className="wrap">
          <Breadcrumbs seo={seo} className="mb-10 md:mb-14" />
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
            <div className="min-w-0">
              <p className="ui-eyebrow">{hero.eyebrow}</p>
              <h1 className="ui-h1 text-[clamp(40px,5vw,68px)]">
                {hero.titleStart} <span className="ui-accent">{hero.titleAccent}</span>
              </h1>
              <p className="ui-lead mt-7 max-w-[600px]">{hero.lead}</p>
              <div className="mt-10 flex flex-wrap gap-3">
                <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-primary">
                  Book a 20-minute call
                </SmartLink>
                <SmartLink href={links.services} className="ui-btn ui-btn-secondary">
                  See our services
                </SmartLink>
              </div>
            </div>
            <figure className="relative m-0 mx-auto w-full max-w-[480px] lg:max-w-none">
              <div className="overflow-hidden rounded-[36px] bg-grey-100">
                <Image
                  src={founderPhoto}
                  alt={`${founder.name}, ${founder.role} of ${brand.name}`}
                  placeholder="blur"
                  preload
                  sizes="(min-width: 1024px) 480px, (min-width: 520px) 480px, 100vw"
                  className="aspect-[4/5] h-auto w-full object-cover object-[50%_18%]"
                />
              </div>
              <figcaption className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-3 rounded-[20px] bg-white/85 px-5 py-4 shadow-[0_12px_32px_rgba(20,33,43,0.12)] backdrop-blur-md">
                <span>
                  <span className="block text-[17px] font-semibold tracking-[-0.02em] text-navy">{founder.name}</span>
                  <span className="block text-[13px] text-grey-500">
                    {founder.role}, {brand.name}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 text-[13px] font-medium text-navy">
                  <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
                  {brand.team.location}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* FACTS */}
      <section className="pb-20 md:pb-28" aria-label="About the founder" data-founder-card>
        <div className="wrap">
          <dl className="m-0 grid grid-cols-2 gap-y-8 border-y border-grey-200 py-10 md:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.k} className={i % 2 === 1 ? "border-l border-grey-200 pl-6 md:pl-8" : i > 0 ? "md:border-l md:border-grey-200 md:pl-8" : ""} data-fact={f.k}>
                <dt className="mb-1.5 text-[13px] font-medium text-grey-500">{f.k}</dt>
                <dd className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-navy sm:text-[20px] md:text-[22px]">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* STORY */}
      <section className="ui-section ui-grey" aria-labelledby="story" data-story>
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">My story</p>
            <h2 id="story" className="ui-h2">
              How an SEO specialist ended up <span className="ui-accent">running a short-let team</span>
            </h2>
            <p className="ui-lead mt-5">It didn’t start with a plan. It started with a friend who needed a website.</p>
          </div>
          <ol className="m-0 grid list-none gap-3 p-0">
            {story.map((s, i) => (
              <li key={s.h} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 rounded-[24px] bg-white p-6 md:gap-6 md:p-8" data-story-step={i + 1}>
                <span className="flex size-10 items-center justify-center rounded-full bg-navy text-[15px] font-semibold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <h3 className="ui-h3 mb-2 text-[20px]">{s.h}</h3>
                  <p className="m-0 text-[15.5px] leading-[1.65] text-grey-500">{s.t}</p>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* QUOTE */}
      <section className="ui-section" data-quote>
        <div className="wrap">
          <figure className="m-0 mx-auto max-w-[960px] text-center">
            <svg viewBox="0 0 48 36" className="mx-auto mb-8 block h-9 w-12 fill-pink" aria-hidden="true">
              <path d="M0 36V22.5C0 9.9 6.3 2.4 18.9 0l2.2 5.1C14.2 7 10.7 11 10.4 17H20v19H0Zm27 0V22.5C27 9.9 33.3 2.4 45.9 0L48 5.1C41.2 7 37.7 11 37.4 17H47v19H27Z" />
            </svg>
            <blockquote className="m-0 text-[clamp(26px,3.4vw,42px)] leading-[1.25] font-semibold tracking-[-0.03em] text-navy">{quote.text}</blockquote>
            <figcaption className="mt-10 inline-flex items-center gap-4 text-left">
              <Image src={founderFace} alt="" sizes="56px" className="size-14 rounded-full object-cover" />
              <span>
                <span className="block text-[16px] font-semibold text-navy">{founder.name}</span>
                <span className="block text-[14px] text-grey-500">
                  {founder.role}, {brand.name}
                </span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ONE NICHE */}
      <section className="ui-section ui-grey" aria-labelledby="niche" data-niche>
        <div className="wrap">
          <SectionHead eyebrow={niche.eyebrow} lead={niche.lead}>
            <span id="niche">
              Why we only work with <span className="ui-accent">short-term rentals</span>
            </span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {niche.points.map((p) => (
              <div key={p.h} className="rounded-[28px] bg-white p-8 md:p-9">
                <Tick size={22} />
                <h3 className="ui-h3 mt-5 mb-2.5">{p.h}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-500">{p.t}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 mb-0 text-center text-[15px] text-grey-500">
            Our free{" "}
            <SmartLink href={links.rules} className="ui-link text-[15px]">
              UK Rules Hub
            </SmartLink>{" "}
            and{" "}
            <SmartLink href={links.tools} className="ui-link text-[15px]">
              free tools
            </SmartLink>{" "}
            come from the same work.
          </p>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="ui-section" aria-labelledby="how" data-how>
        <div className="wrap">
          <SectionHead eyebrow="How we work">
            <span id="how">
              A remote team that works <span className="ui-accent">on UK time</span>
            </span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {howWeWork.map((h, i) => (
              <div key={h.h} className="rounded-[28px] bg-grey-50 p-7 md:p-8">
                <p className="m-0 mb-6 text-[14px] font-semibold text-pink">0{i + 1}</p>
                <h3 className="ui-h3 mb-2.5 text-[19px]">{h.h}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-grey-500">{h.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE HELP WITH */}
      <section className="ui-section ui-grey" aria-labelledby="help" data-help>
        <div className="wrap">
          <SectionHead
            eyebrow="What we help with"
            lead={
              <>
                Everything that can be done remotely, for hosts, holiday let owners and property managers.{" "}
                <SmartLink href={links.whoWeHelp} className="ui-link text-[inherit]">
                  Who we help
                </SmartLink>
              </>
            }
          >
            <span id="help">
              One team for the <span className="ui-accent">day-to-day</span>
            </span>
          </SectionHead>
          <ul className="m-0 mx-auto flex max-w-[960px] list-none flex-wrap justify-center gap-2.5 p-0">
            {offered.map((s) => (
              <li key={s.id}>
                <SmartLink
                  href={serviceHref(s.id)}
                  className="inline-flex min-h-12 items-center rounded-full bg-white px-5 text-[15px] font-medium text-navy no-underline ring-1 ring-grey-200 transition-shadow hover:ring-navy"
                  data-service-link={s.id}
                >
                  {s.name}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Questions <span className="ui-accent">about us</span>
            </h2>
            <p className="ui-lead mt-5 mb-8">Anything else you’d like to know? Just ask.</p>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-secondary">
              Book a call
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
              Let’s talk about <span className="ui-accent">your short let</span>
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
