import Link from "next/link";
import { brand } from "@/config/brand";
import { SmartLink } from "@/components/ui/SmartLink";
import { InfoBadge } from "@/components/tools/Badges";
import { RelatedForResult } from "@/components/tools/compliance-checker/RelatedForResult";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { ComplianceCheckerSection, RulesLastCheckedBadge } from "@/components/tools/compliance-checker/ComplianceCheckerSection";
import { ComplianceResultProvider, WhatThisMeans } from "@/components/tools/compliance-checker/ResultContext";
import { toolSlug } from "@/content/tools/complianceChecker";
import { faq, hero, howItWorks, limits, nextStep, related, rulesHubCta } from "./content";
import { seo } from "./seo";
import { ToolArea, ToolFaq, ToolHero, ToolNote, WhiteSection } from "@/components/tools/page/ToolPage";

export default function ComplianceCheckerPage() {
  return (
    <ComplianceResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={hero.shortAnswer}
        badges={
          <>
            <RulesLastCheckedBadge />
            <InfoBadge dot="#F0595A">{hero.kitBadge}</InfoBadge>
          </>
        }
      />
      <ToolArea id="checker">
        <ComplianceCheckerSection />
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
            <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.6] text-ink-copy">{nextStep.text}</p>
            <TrackedLink href={nextStep.href} event="next_step_clicked" toolSlug={toolSlug} className="btn btn-ink self-start">
              {nextStep.cta} →
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS + 7. LIMITS */}
      <WhiteSection id="how-it-works">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="ui-eyebrow">The rules</p>
            <h2 className="ui-h2 mb-6 text-[clamp(28px,3vw,36px)]">{howItWorks.title}</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {howItWorks.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-[1.65] text-grey-700">
                  <span aria-hidden="true" className="mt-[9px] size-2 flex-none rounded-full bg-pink" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
            <ToolNote>{limits.disclaimer}</ToolNote>
            <p className="m-0 mt-5 text-[15px] leading-[1.6] text-grey-700">
              {rulesHubCta.text}{" "}
              <Link href={rulesHubCta.href} className="ui-link text-[15px]">
                {rulesHubCta.label}
              </Link>
            </p>
          </div>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about UK short-let rules" items={faq} />
      <WhiteSection>
        <h2 className="ui-h2 mb-8 text-[clamp(28px,3vw,36px)]">{related.title}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <RelatedForResult />
          {[...related.whenLive.map(toolById).filter((t) => isLive(t)), ...related.ids.map(toolById)]
            .filter((t) => !!t)
            .map((t) => (
              <Link
                key={t.id}
                href={toolLink(t)}
                className="group flex min-h-[168px] flex-col gap-2 rounded-[24px] bg-grey-50 p-6 text-navy no-underline transition-colors hover:bg-grey-100 hover:text-navy"
              >
                <span className={`self-start rounded-full bg-white px-2.5 py-[3px] text-[12px] font-semibold ${isLive(t) ? "text-navy" : "text-grey-500"}`}>{isLive(t) ? "Free" : "Coming soon"}</span>
                <span className="mt-1 text-[18px] leading-[1.25] font-semibold tracking-[-0.02em]">{t.name}</span>
                <span className="flex-1 text-[15px] leading-[1.5] text-grey-500">{t.q}</span>
                <span aria-hidden="true" className="text-[20px] leading-none text-pink transition-transform group-hover:translate-x-1">
                  ›
                </span>
              </Link>
            ))}
          <div className="ui-dark flex min-h-[168px] flex-col gap-2 rounded-[24px] p-6">
            <span className="text-[18px] font-semibold tracking-[-0.02em]">Want us to check your listing too?</span>
            <span className="flex-1 text-[15px] text-grey-400">Our team reviews your listing, pricing and guest messages for free.</span>
            <SmartLink href={brand.links.freeAudit} className="ui-btn ui-btn-pink ui-btn-sm self-start">
              Get a free listing audit
            </SmartLink>
          </div>
        </div>
      </WhiteSection>
    </ComplianceResultProvider>
  );
}
