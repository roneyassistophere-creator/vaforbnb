import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { RulesLastCheckedBadge } from "@/components/tools/RulesLastChecked";
import { SourceLink } from "@/components/tools/SourceLink";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { Changelog, NextStepPanel, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard, nextStepLink, whiteCard } from "@/components/tools/page/ToolPage";
import { BusinessRatesSection } from "@/components/tools/business-rates/BusinessRatesSection";
import { BusinessRatesResultProvider, WhatThisMeans } from "@/components/tools/business-rates/ResultContext";
import { toolSlug } from "@/content/tools/businessRates";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { fillTemplate } from "@/lib/tools/figures";
import { buildFaq, changelog, hero, howItWorks, limits, nextStep, premiumText, related } from "./content";
import { seo } from "./seo";

export default async function BusinessRatesPage() {
  const figures = await getFigures();
  const fill = (s: string) => fillTemplate(s, figures, { premiumText: premiumText(figures) });
  const source = (key: string) => ({ title: figures[key]?.sourceTitle ?? "", url: figures[key]?.sourceUrl ?? null });
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <BusinessRatesResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={hero.shortAnswer}
        badges={
          <>
            <RulesLastCheckedBadge />
            {hero.nations.map((n) => (
              <InfoBadge key={n}>{n}</InfoBadge>
            ))}
            <InfoBadge dot="#14212B">{hero.job}</InfoBadge>
          </>
        }
      />

      <ToolArea id="checker">
        <BusinessRatesSection />
      </ToolArea>

      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className={whiteCard}>
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans className="m-0 text-[16px] leading-[1.7] text-grey-700" />
          </div>
          <NextStepPanel eyebrow={nextStep.eyebrow} title={nextStep.title} text={nextStep.text}>
            <TrackedLink href={nextStep.href} event="next_step_clicked" toolSlug={toolSlug} className="ui-btn ui-btn-pink">
              {nextStep.cta}
            </TrackedLink>
            <Link href={nextStep.secondary.href} className={nextStepLink}>
              {nextStep.secondary.label}
            </Link>
          </NextStepPanel>
        </div>
      </section>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The tests" title={howItWorks.title} intro={howItWorks.intro} />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {howItWorks.nations.map((n) => (
            <article key={n.key} className={`flex flex-col ${infoCard}`}>
              <h3 className="ui-h3 mb-3">{n.name}</h3>
              <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.65] text-grey-700">{fill(n.text)}</p>
              <SourceLink source={source(n.sourceKey)} />
              <Link href={n.rulesHub} className="ui-link mt-3 min-h-11 text-[15px]">
                Details in the Rules Hub
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-4 rounded-[24px] p-6 ring-1 ring-grey-200 ring-inset md:p-7">
          <h3 className="ui-h3 mb-3">{howItWorks.premium.name}</h3>
          <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{fill(howItWorks.premium.text)}</p>
          <ul className="m-0 grid list-none gap-1 p-0">
            {howItWorks.premium.sourceKeys.map((k) => (
              <li key={k}>
                <SourceLink source={source(k)} />
              </li>
            ))}
          </ul>
          <Link href={howItWorks.premium.rulesHub} className="ui-link mt-3 min-h-11 text-[15px]">
            Second-home premiums in the Rules Hub
          </Link>
        </div>
        <p className="m-0 mt-5 text-[14px] leading-[1.6] text-grey-500">{howItWorks.note}</p>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <h2 className="ui-h2 mb-4 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 text-[16px] leading-[1.65] text-grey-700">{limits.text}</p>
          </div>
          <ToolNote className="self-start">{limits.disclaimer}</ToolNote>
        </div>
      </WhiteSection>

      <ToolFaq title="Questions about holiday let business rates" items={buildFaq(figures)} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} dataAttr={false} />
        <Changelog items={changelog} />
      </WhiteSection>
    </BusinessRatesResultProvider>
  );
}
