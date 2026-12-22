import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { RulesLastCheckedBadge } from "@/components/tools/RulesLastChecked";
import { SourceLink } from "@/components/tools/SourceLink";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { LondonNightsSection } from "@/components/tools/london-nights/LondonNightsSection";
import { LondonNightsResultProvider, WhatThisMeans } from "@/components/tools/london-nights/ResultContext";
import { toolById } from "@/content/tools/catalog";
import { copy, toolSlug } from "@/content/tools/londonNights";
import { getFigures } from "@/lib/server/figures";
import { fillTemplate } from "@/lib/tools/figures";
import { buildFaq, changelog, hero, howItWorks, limits, nextStep, related, rulesHub } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, WhiteSection } from "@/components/tools/page/ToolPage";

export default async function LondonNightsPage() {
  const figures = await getFigures();
  const fill = (s: string) => fillTemplate(s, figures);
  const src = figures[howItWorks.sourceKey];
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <LondonNightsResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={hero.shortAnswer}
        badges={
          <>
            <RulesLastCheckedBadge />
            <InfoBadge dot="#F0595A">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[1]}</InfoBadge>
          </>
        }
      >
        <PrivacyLine>{copy.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea id="checker">
        <LondonNightsSection />
      </ToolArea>

      {/* 4. WHAT THIS MEANS + 5. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans className="m-0 text-[16px] leading-[1.7] text-grey-700" />
          </div>
          <div className="ui-dark flex flex-col rounded-[28px] p-7 md:p-10">
            <p className="eyebrow">{nextStep.eyebrow}</p>
            <h2 className="m-0 mb-2 text-[22px] leading-[1.2] font-bold tracking-[-0.5px]">{nextStep.title}</h2>
            <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.6] text-ink-copy">{fill(nextStep.text)}</p>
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

      {/* 6. HOW IT WORKS + 7. LIMITS */}
      <WhiteSection id="how-it-works">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16">
          <div>
            <p className="ui-eyebrow">The maths</p>
            <h2 className="ui-h2 mb-6 text-[clamp(28px,3vw,36px)]">{howItWorks.title}</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {howItWorks.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-[1.65] text-grey-700">
                  <span aria-hidden="true" className="mt-[9px] size-2 flex-none rounded-full bg-pink" />
                  <span>{fill(p)}</span>
                </li>
              ))}
            </ul>
            {src && <SourceLink className="mt-4 block" source={{ title: src.sourceTitle, url: src.sourceUrl }} />}
            <p className="m-0 mt-2 flex flex-wrap gap-x-5 text-sm">
              <Link href={rulesHub.rule} className="ui-link min-h-11 text-[15px]">
                The 90-night rule in the Rules Hub
              </Link>
              <Link href={rulesHub.planning} className="ui-link min-h-11 text-[15px]">
                Planning permission
              </Link>
            </p>
          </div>
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
            <ToolNote>{limits.disclaimer}</ToolNote>
          </div>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about the London 90-night rule" items={buildFaq(figures)} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} allTools={false} />
        <Changelog items={changelog} />
      </WhiteSection>
    </LondonNightsResultProvider>
  );
}
