import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { RulesLastCheckedBadge } from "@/components/tools/RulesLastChecked";
import { SourceLink } from "@/components/tools/SourceLink";
import { CertificateRemindersSection } from "@/components/tools/certificates/CertificateRemindersSection";
import { CertificateResultProvider, KitBadge, NextStepCard, WhatThisMeans } from "@/components/tools/certificates/ResultContext";
import { toolById } from "@/content/tools/catalog";
import { copy } from "@/content/tools/certificateReminders";
import { getFigures } from "@/lib/server/figures";
import { buildFaq, changelog, hero, howItWorks, limits, nextStep, related, rulesLinks } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, WhiteSection } from "@/components/tools/page/ToolPage";

export default async function CertificateRemindersPage() {
  const figures = await getFigures();
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <CertificateResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={hero.shortAnswer}
        badges={
          <>
            <RulesLastCheckedBadge />
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#F0595A">{hero.badges[1]}</InfoBadge>
            <KitBadge />
          </>
        }
      >
        <PrivacyLine>{copy.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea id="tool">
        <CertificateRemindersSection />
      </ToolArea>

      {/* 5. WHAT THIS MEANS + 6. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans
              className="m-0 text-[16px] leading-[1.7] text-grey-700"
              fallback="Add the dates from your certificates to see what’s due, what’s overdue and what’s coming up in the next 12 months."
            />
          </div>
          <NextStepCard next={nextStep} />
        </div>
      </section>
      <WhiteSection id="how-it-works">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16">
          <div>
            <p className="ui-eyebrow">The rules</p>
            <h2 className="ui-h2 mb-6 text-[clamp(28px,3vw,36px)]">How it works</h2>
            <ul className="m-0 grid list-none gap-4 p-0">
              {howItWorks(figures).map((p) => {
                const src = p.sourceKey ? figures[p.sourceKey] : undefined;
                return (
                  <li key={p.text} className="flex gap-3 text-[15px] leading-[1.65] text-grey-700">
                    <span aria-hidden="true" className="mt-[9px] size-2 flex-none rounded-full bg-pink" />
                    <span>
                      {p.text}
                      {src && <SourceLink className="mt-0.5 block text-[13px]" source={{ title: src.sourceTitle, url: src.sourceUrl }} />}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="m-0 mt-5 text-sm font-bold text-ink">The rules in the UK Rules Hub:</p>
            <p className="m-0 flex flex-wrap gap-x-5 text-sm">
              {rulesLinks.map((l) => (
                <Link key={l.href} href={l.href} className="ui-link min-h-11 text-[15px]">
                  {l.label}
                </Link>
              ))}
            </p>
          </div>
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
            <ToolNote>{limits.disclaimer}</ToolNote>
          </div>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about holiday let safety checks" items={buildFaq(figures)} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog items={changelog} />
      </WhiteSection>
    </CertificateResultProvider>
  );
}
