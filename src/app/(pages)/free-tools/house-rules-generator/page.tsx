import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { RulesLastCheckedBadge } from "@/components/tools/RulesLastChecked";
import { HouseRulesSection } from "@/components/tools/house-rules/HouseRulesSection";
import { HouseRulesResultProvider, KitBadge, NextStepCard, WhatThisMeans } from "@/components/tools/house-rules/ResultContext";
import { toolById } from "@/content/tools/catalog";
import { copy } from "@/content/tools/houseRules";
import { changelog, faq, hero, howItWorks, limits, nextStep, related } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection } from "@/components/tools/page/ToolPage";

export default function HouseRulesPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <HouseRulesResultProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            What should my <span className="ui-accent">house rules say?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <RulesLastCheckedBadge />
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#F0595A">{hero.badges[1]}</InfoBadge>
            <KitBadge label={hero.kitBadge} />
          </>
        }
      >
        <PrivacyLine>{copy.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <HouseRulesSection />
      </ToolArea>

      {/* 3. WHAT THIS MEANS + 4. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans
              className="m-0 text-[16px] leading-[1.7] text-grey-700"
              fallback="Your rules always include what’s required: assistance dogs welcome and no parties. Copy the listing version into your platform, then set the matching settings."
            />
          </div>
          <NextStepCard regular={nextStep} />
        </div>
      </section>
      <WhiteSection>
        <ToolSectionHead
          eyebrow="The rules"
          title="How it works"
          intro={<>Every sentence comes from our stored wording, in the tone you choose. Some rules are always included, and a fair-rules checker reads anything you write yourself.</>}
        />
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-3">
          {howItWorks.map((h) => (
            <li key={h.title} className="rounded-[24px] bg-grey-50 p-6 md:p-7">
              <h3 className="ui-h3 mb-2">{h.title}</h3>
              <p className="m-0 mb-3 text-[15px] leading-[1.65] text-grey-700">{h.text}</p>
              <p className="m-0 text-[13px] text-grey-500">
                Source: {h.source} ·{" "}
                <Link href={h.href} className="font-semibold text-navy underline underline-offset-2">
                  Rules Hub →
                </Link>
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
          </div>
          <ToolNote className="self-start">{limits.disclaimer}</ToolNote>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about house rules" items={faq} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog items={changelog} />
      </WhiteSection>
    </HouseRulesResultProvider>
  );
}
