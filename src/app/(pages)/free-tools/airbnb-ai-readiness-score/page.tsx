import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { AiReadinessSection } from "@/components/tools/ai-readiness/AiReadinessSection";
import { AiReadinessResultProvider, KitBadge, NextStepCard, WhatThisMeans } from "@/components/tools/ai-readiness/ResultContext";
import { copy } from "@/content/tools/aiReadiness";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { readContent } from "@/lib/tools/ai-readiness";
import { formatDate } from "@/lib/tools/figures";
import { changelogNotes, faq, hero, howItWorks, keyPoints, limits, listingAiHref, nextStep, related, whatThisMeansFallback } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection } from "@/components/tools/page/ToolPage";

/** Stored model (version, points, source), read on the server so it's in the page's HTML. */
async function model() {
  const figures = await getFigures();
  return { ...readContent(figures), checked: figures["aiReadiness.model"]?.lastChecked ?? "" };
}

async function LastUpdatedBadge() {
  const m = await model();
  return <InfoBadge dot="#14212B">Last updated {formatDate(m.model.versionDate)}</InfoBadge>;
}

async function HowItWorksTable() {
  const { model: M, source } = await model();
  return (
    <>
      <div className="overflow-x-auto rounded-[20px] border border-grey-200">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <caption className="sr-only-label">The eight checks and their points</caption>
          <thead className="bg-grey-50 text-[13px] font-semibold text-grey-500">
            <tr>
              <th className="px-4 py-3 font-bold">Check</th>
              <th className="px-4 py-3 font-bold">What it looks for</th>
              <th className="px-4 py-3 text-right font-bold">Points</th>
            </tr>
          </thead>
          <tbody>
            {M.checks.map((c) => (
              <tr key={c.id} className="border-t border-grey-200 align-top">
                <th scope="row" className="px-4 py-3 font-bold whitespace-nowrap text-navy">
                  {c.id}. {c.name}
                </th>
                <td className="px-4 py-3 leading-[1.55] text-grey-700">{howItWorks.checks[c.id]}</td>
                <td className="px-4 py-3 text-right font-bold tabular-nums">{c.max}</td>
              </tr>
            ))}
            <tr className="border-t border-grey-200 bg-grey-50">
              <th scope="row" className="px-4 py-3 font-bold" colSpan={2}>
                Total
              </th>
              <td className="px-4 py-3 text-right font-bold tabular-nums">{M.checks.reduce((s, c) => s + c.max, 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-3 text-[13px] text-grey-500">
        Bands:{" "}
        {M.bands
          .map((b, n) => {
            const next = M.bands[n + 1];
            return `${b.min}–${next ? next.min - 1 : 100} ${b.label}`;
          })
          .join(" · ")}
        . Scoring model v{M.version}.
      </p>
      <p className="m-0 mt-5 rounded-[20px] bg-grey-50 px-5 py-4 text-sm leading-[1.6] text-grey-700">
        <strong className="text-navy">Honest note:</strong> {howItWorks.honest}
      </p>
      <p className="m-0 mt-3 text-[13px] text-grey-500">
        Source:{" "}
        <a href={source.url} className="font-semibold text-navy underline underline-offset-2" rel="noopener" target="_blank">
          {source.title}
        </a>{" "}
        ({formatDate(source.date)}). ·{" "}
        <Link href={listingAiHref} className="font-semibold text-navy underline underline-offset-2">
          What AI search changes →
        </Link>
      </p>
    </>
  );
}

async function ChangelogText() {
  const { model: M } = await model();
  const v = new Date(`${M.versionDate}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      <li className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500" data-model-version>
        <time dateTime={M.versionDate} className="font-semibold text-navy">
          {formatDate(M.versionDate)}
        </time>
        <span>
          Scoring v{M.version}, {v}
        </span>
      </li>
      {changelogNotes.map((c) => (
        <li key={c.date + c.note} className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500">
          <time dateTime={c.date} className="font-semibold text-navy">
            {formatDate(c.date)}
          </time>
          <span>{c.note}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AiReadinessPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <AiReadinessResultProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            Is my listing ready for <span className="ui-accent">Airbnb’s AI search?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#F0595A">{hero.badges[1]}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[2]}</InfoBadge>
            <LastUpdatedBadge />
            <KitBadge label={hero.kitBadge} />
          </>
        }
      >
        <PrivacyLine>{copy.privacy}</PrivacyLine>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <a href="#how-it-works" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-grey-50 px-4 text-sm font-semibold text-navy no-underline hover:bg-grey-100 hover:text-navy">
            <span aria-hidden="true">ⓘ</span>
            {hero.honest}
          </a>
        </div>
      </ToolHero>

      {/* 2. KEY POINTS */}
      <section className="pt-10 md:pt-14">
        <div className="wrap">
          <div className="rounded-[28px] bg-white p-7 md:p-9">
            <h2 className="ui-eyebrow m-0 mb-4">Key points</h2>
            <ul className="m-0 grid list-none gap-2.5 p-0 md:grid-cols-2">
              {keyPoints.map((k) => (
                <li key={k} className="flex gap-2.5 text-[15px] leading-[1.55] font-semibold text-navy">
                  <span aria-hidden="true" className="mt-[7px] size-2 flex-none rounded-full bg-pink" />
                  {k}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <ToolArea className="pt-4 md:pt-6">
        <AiReadinessSection />
      </ToolArea>

      {/* 5. WHAT THIS MEANS + 6. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans className="m-0 text-[16px] leading-[1.7] text-grey-700" fallback={whatThisMeansFallback} />
          </div>
          <NextStepCard regular={nextStep} />
        </div>
      </section>
      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The maths" title="How it works" intro={<>{howItWorks.intro}</>} />
        <HowItWorksTable />
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
          </div>
          <ToolNote className="self-start">{limits.disclaimer}</ToolNote>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about AI search and your listing" items={faq} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} dataAttr={false} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </AiReadinessResultProvider>
  );
}
