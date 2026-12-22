import { InfoBadge } from "@/components/tools/Badges";
import { DescriptionResultProvider, KitBadge, NextStepCard, WhatThisMeans } from "@/components/tools/description-builder/ResultContext";
import { DescriptionBuilderSection } from "@/components/tools/description-builder/DescriptionBuilderSection";
import { Faq } from "@/components/ui/Faq";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/description-builder";
import { changelogNotes, faqFor, hero, howItWorks, howItWorksSections, kitNext, limits, nextStep, related, whatThisMeansFallback } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

/** Stored templates and the scorer's limits, read on the server so How it works and the FAQ are in the page's HTML. */
async function content() {
  return readContent(await getFigures());
}

async function LastUpdatedBadge() {
  const c = await content();
  return <InfoBadge dot="#14212B">Last updated {formatDate(c.templates.versionDate)}</InfoBadge>;
}

async function HowItWorks() {
  const c = await content();
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {howItWorksSections(c).map((s) => (
          <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
            <h3 className="ui-h3 mb-1">{s.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
            {s.list && (
              <>
                <ul className="m-0 grid list-disc gap-1 pl-5 text-[14px] leading-[1.55] text-grey-700 marker:text-pink">
                  {s.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="m-0 mt-5 text-[13px] text-grey-500">
        Scored with the AI-readiness scorer’s model v{c.scorer.model.version}. Templates v{c.templates.version}.
      </p>
    </>
  );
}

async function FaqSection() {
  return <Faq items={faqFor(await content())} variant="home" />;
}

async function ChangelogText() {
  const c = await content();
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      <li className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500" data-rules-version>
        <time dateTime={c.templates.versionDate} className="font-semibold text-navy">
          {formatDate(c.templates.versionDate)}
        </time>
        <span>Templates v{c.templates.version}</span>
      </li>
      {changelogNotes.map((n) => (
        <li key={n.date + n.note} className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500">
          <time dateTime={n.date} className="font-semibold text-navy">
            {formatDate(n.date)}
          </time>
          <span>{n.note}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DescriptionBuilderPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <DescriptionResultProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            How do I write an <span className="ui-accent">AI-ready</span> Airbnb description?
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[1]}</InfoBadge>
            <LastUpdatedBadge />
            <KitBadge label={hero.kitBadge} />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <DescriptionBuilderSection />
      </ToolArea>

      {/* 3. WHAT THIS MEANS + 4. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans className="m-0 text-[16px] leading-[1.7] text-grey-700" fallback={whatThisMeansFallback} />
          </div>
          <NextStepCard regular={nextStep} kit={kitNext} />
        </div>
      </section>
      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The method" title="How it works" intro={<>{howItWorks.intro}</>} />
        <HowItWorks />
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <ul className="m-0 grid list-disc gap-2 pl-5 text-[16px] leading-[1.65] text-grey-700 marker:text-pink">
              {limits.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <ToolNote className="self-start" data-disclaimer>
            {limits.disclaimer}
          </ToolNote>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about Airbnb descriptions">
        <FaqSection />
      </ToolFaq>
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </DescriptionResultProvider>
  );
}
