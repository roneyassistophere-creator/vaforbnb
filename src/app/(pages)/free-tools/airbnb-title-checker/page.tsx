import { InfoBadge } from "@/components/tools/Badges";
import { TitleCheckerResultProvider, KitBadge, NextStepCard, WhatThisMeans } from "@/components/tools/title-checker/ResultContext";
import { TitleCheckerSection } from "@/components/tools/title-checker/TitleCheckerSection";
import { Faq } from "@/components/ui/Faq";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/title-checker";
import { changelogNotes, faqFor, hero, howItWorks, howItWorksRows, limits, nextStep, related, shortAnswer, whatThisMeansFallback } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection } from "@/components/tools/page/ToolPage";

/** Stored rules, read on the server so the limit, checks and sources are in the page's HTML. */
async function content() {
  return readContent(await getFigures());
}

async function ShortAnswer() {
  const c = await content();
  return <>{shortAnswer(c.limit)}</>;
}

async function LastUpdatedBadge() {
  const c = await content();
  return <InfoBadge dot="#14212B">Last updated {formatDate(c.rules.versionDate)}</InfoBadge>;
}

const KIND = { fix: { label: "Fix", bg: "#FDECEC", fg: "#14212B" }, tip: { label: "Tip", bg: "#FDECEC", fg: "#14212B" } };

async function HowItWorksTable() {
  const c = await content();
  const rows = howItWorksRows(c);
  return (
    <>
      <div className="overflow-x-auto rounded-[20px] border border-grey-200">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <caption className="sr-only-label">The 12 title checks, what each looks for, and its source</caption>
          <thead className="bg-grey-50 text-[13px] font-semibold text-grey-500">
            <tr>
              <th className="px-4 py-3 font-bold">Check</th>
              <th className="px-4 py-3 font-bold">Type</th>
              <th className="px-4 py-3 font-bold">What it looks for</th>
              <th className="px-4 py-3 font-bold">Source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, n) => (
              <tr key={r.id} className="border-t border-grey-200 align-top" data-how-row={r.id}>
                <th scope="row" className="px-4 py-3 font-bold text-navy">
                  {n + 1}. {r.name}
                </th>
                <td className="px-4 py-3">
                  <span className="rounded-full px-2.5 py-[3px] text-[12px] font-semibold" style={{ background: KIND[r.kind].bg, color: KIND[r.kind].fg }}>
                    {KIND[r.kind].label}
                  </span>
                </td>
                <td className="px-4 py-3 leading-[1.55] text-grey-700">{r.looksFor}</td>
                <td className="px-4 py-3 leading-[1.55] text-grey-700">
                  {r.source.url ? (
                    <a href={r.source.url} className="font-semibold text-navy underline underline-offset-2" rel="noopener" target="_blank">
                      {r.source.title}
                    </a>
                  ) : (
                    r.source.title
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-3 text-[13px] text-grey-500">
        Verdict: <strong className="text-navy">Needs fixes</strong> if any Fix check fails · <strong className="text-navy">Good</strong> with no fixes but at least one tip ·{" "}
        <strong className="text-navy">Strong</strong> when every check passes. Rules v{c.rules.version}.
      </p>
      <p className="m-0 mt-3 text-[13px] text-grey-500">
        Source:{" "}
        <a href={c.source.url} className="font-semibold text-navy underline underline-offset-2" rel="noopener" target="_blank">
          {c.source.title}
        </a>{" "}
        ({formatDate(c.source.date)}).
      </p>
    </>
  );
}

async function FaqSection() {
  const c = await content();
  return <Faq items={faqFor(c.limit)} variant="home" />;
}

async function ChangelogText() {
  const c = await content();
  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      <li className="flex flex-wrap gap-x-3 text-[14px] leading-[1.6] text-grey-500" data-rules-version>
        <time dateTime={c.rules.versionDate} className="font-semibold text-navy">
          {formatDate(c.rules.versionDate)}
        </time>
        <span>Rules v{c.rules.version}</span>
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

export default function TitleCheckerPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <TitleCheckerResultProvider>
      <ToolHero
        seo={seo}
        lead={<ShortAnswer />}
        title={
          <>
            Is my Airbnb title <span className="ui-accent">good enough?</span>
          </>
        }
        badges={
          <>
            <InfoBadge dot="#F0595A">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[1]}</InfoBadge>
            <LastUpdatedBadge />
            <KitBadge label={hero.kitBadge} />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <TitleCheckerSection />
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
        <ToolSectionHead eyebrow="The method" title="How it works" intro={<>{howItWorks.intro}</>} />
        <HowItWorksTable />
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
      <ToolFaq title="Questions about Airbnb titles">
        <FaqSection />
      </ToolFaq>
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </TitleCheckerResultProvider>
  );
}
