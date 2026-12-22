import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { RulesLastCheckedBadge } from "@/components/tools/RulesLastChecked";
import { SourceLink } from "@/components/tools/SourceLink";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { GuestRegisterSection } from "@/components/tools/guest-register/GuestRegisterSection";
import { RegisterResultProvider, WhatThisMeans } from "@/components/tools/guest-register/ResultContext";
import { toolById } from "@/content/tools/catalog";
import { toolSlug } from "@/content/tools/guestRegister";
import { getFigures } from "@/lib/server/figures";
import { numberFigure } from "@/lib/tools/figures";
import { buildFaq, changelog, hero, howItWorks, limits, links, nextStep, related, shortAnswer } from "./content";
import { seo } from "./seo";
import { Changelog, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, WhiteSection } from "@/components/tools/page/ToolPage";

export default async function GuestRegisterPage() {
  const figures = await getFigures();
  const age = numberFigure(figures, "guestRegister.minAge");
  const months = numberFigure(figures, "guestRegister.retentionMonths");
  const law = figures["guestRegister.minAge"];
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <RegisterResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={shortAnswer(figures)}
        badges={
          <>
            <RulesLastCheckedBadge />
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#F0595A">{hero.badges[1]}</InfoBadge>
          </>
        }
      />

      {/* 2. WHAT TO RECORD */}
      <section className="pt-10 md:pt-14">
        <div className="wrap">
          <div className="rounded-[28px] bg-white p-6 md:p-9">
            <p className="ui-eyebrow">The law</p>
            <h2 className="ui-h3 mb-5 text-[24px]">What to record</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[20px] bg-grey-50 p-6">
                <h3 className="m-0 mb-3 text-[15px] font-semibold text-navy">All guests aged {age}+</h3>
                <ul className="m-0 grid list-none gap-2 p-0 text-[15px] font-medium text-grey-700">
                  {["Full name", "Nationality", "Date of arrival"].map((x) => (
                    <li key={x} className="flex gap-2">
                      <span aria-hidden="true" className="text-pink">
                        ✓
                      </span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[20px] bg-grey-50 p-6">
                <h3 className="m-0 mb-3 text-[15px] font-semibold text-navy">Also, if not British, Irish or Commonwealth</h3>
                <ul className="m-0 grid list-none gap-2 p-0 text-[15px] font-medium text-grey-700">
                  {["Passport or ID number", "Place of issue", "Next destination, and its address if known"].map((x) => (
                    <li key={x} className="flex gap-2">
                      <span aria-hidden="true" className="text-pink">
                        +
                      </span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="m-0 mt-5 text-[15px] font-semibold text-navy">Keep records for at least {months} months. Police can ask to see them.</p>
          </div>
        </div>
      </section>

      {/* 3–4. THE TOOL + YOUR REGISTER */}
      <ToolArea className="!pt-6">
        <GuestRegisterSection />
      </ToolArea>

      {/* 5. WHAT THIS MEANS + 6. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans className="m-0 text-[16px] leading-[1.7] text-grey-700" fallback="Record each booking’s adult guests at check-in. It takes about a minute per guest." />
          </div>
          <div className="ui-dark flex flex-col rounded-[28px] p-7 md:p-10">
            <p className="eyebrow">{nextStep.eyebrow}</p>
            <h2 className="m-0 mb-2 text-[22px] leading-[1.2] font-bold tracking-[-0.5px]">{nextStep.title}</h2>
            <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.6] text-ink-copy">{nextStep.text}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <TrackedLink href={nextStep.href} event="next_step_clicked" toolSlug={toolSlug} className="btn btn-ink">
                {nextStep.cta} →
              </TrackedLink>
              <Link href={nextStep.secondary.href} className="ui-link min-h-11 text-[15px]">
                {nextStep.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS + 8. LIMITS */}
      <WhiteSection id="how-it-works">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16">
          <div>
            <p className="ui-eyebrow">The rules</p>
            <h2 className="ui-h2 mb-6 text-[clamp(28px,3vw,36px)]">How it works</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {howItWorks(figures).map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-[1.65] text-grey-700">
                  <span aria-hidden="true" className="mt-[9px] size-2 flex-none rounded-full bg-pink" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {law && <SourceLink className="mt-4 block" source={{ title: law.sourceTitle, url: law.sourceUrl }} />}
            <p className="m-0 mt-2 flex flex-wrap gap-x-5 text-sm">
              <Link href={links.rulesHub} className="ui-link min-h-11 text-[15px]">
                Guest records in the Rules Hub
              </Link>
              <a href={links.ico} target="_blank" rel="noopener noreferrer" className="ui-link min-h-11 text-[15px]">
                ICO guidance for small businesses<span className="sr-only-label"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
            <ToolNote>
              {limits.disclaimer}{" "}
              <Link href={links.rightToRent} className="font-semibold text-navy underline underline-offset-2">
                Tenancies and longer stays
              </Link>
            </ToolNote>
          </div>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about guest registers" items={buildFaq(figures)} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog items={changelog} />
      </WhiteSection>
    </RegisterResultProvider>
  );
}
