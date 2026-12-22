import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { TrackedLink } from "@/components/tools/TrackedLink";
import { LevyResultProvider, WhatThisMeans } from "@/components/tools/visitor-levy/ResultContext";
import { VisitorLevySection } from "@/components/tools/visitor-levy/VisitorLevySection";
import { toolById } from "@/content/tools/catalog";
import { copy, toolSlug } from "@/content/tools/visitorLevy";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { formatPence, listAreas, nationNames, rateText } from "@/lib/tools/visitor-levy";
import { buildFaq, changelog, hero, limits, nextStep, related, rulesHub } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection } from "@/components/tools/page/ToolPage";

export default async function VisitorLevyPage() {
  const figures = await getFigures();
  const areas = listAreas(figures);
  const checked = typeof figures.rulesLastChecked?.value === "string" ? formatDate(figures.rulesLastChecked.value) : "";
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);

  return (
    <LevyResultProvider>
      <ToolHero
        seo={seo}
        title={hero.title}
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#F0595A">Rates last checked {checked}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[0]}</InfoBadge>
            <InfoBadge dot="#14212B">{hero.badges[1]}</InfoBadge>
            <InfoBadge dot="#F0595A">{hero.badges[2]}</InfoBadge>
          </>
        }
      >
        <PrivacyLine>{copy.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <VisitorLevySection />
      </ToolArea>

      {/* 5. WHAT THIS MEANS + 6. NEXT STEP */}
      <section className="pb-14 md:pb-20">
        <div className="wrap grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-[28px] bg-white p-7 md:p-10">
            <p className="ui-eyebrow">In plain English</p>
            <h2 className="ui-h3 mb-3 text-[24px]">What this means</h2>
            <WhatThisMeans
              className="m-0 text-[16px] leading-[1.7] text-grey-700"
              fallback="Each area sets its own rate, night cap and start date. Pick an area and enter the stay to see the levy to add to the guest’s total."
            />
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
      <WhiteSection>
        <ToolSectionHead eyebrow="The maths" title="How it works" />
        <p className="m-0 mb-5 max-w-[820px] text-[15px] leading-[1.65] text-grey-700">
          Each night is charged by its own date, so nights before an area’s start date aren’t charged. Percentage levies use the price excluding VAT and are worked out in pence, rounded to the nearest
          penny at the end. Per-person levies are nights × guests × the rate.
        </p>
        <div className="overflow-x-auto rounded-[20px] border border-grey-200" role="region" aria-label="Visitor levy areas table" tabIndex={0}>
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <caption className="sr-only-label">Visitor levy areas, rates and start dates</caption>
            <thead>
              <tr className="bg-cloud">
                {["Area", "Type", "Rate", "Night cap", "Starts", "Exemptions noted", "Official source"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-xs font-semibold text-muted">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {areas.map((a) => (
                <tr key={a.id} className="border-t border-grey-200 align-top">
                  <th scope="row" className="px-4 py-3 font-bold text-ink">
                    {a.name}
                    <span className="block text-[12px] font-semibold text-muted">{nationNames[a.nation]}</span>
                  </th>
                  <td className="px-4 py-3 text-ink-copy">{a.type === "percent" ? "% of accommodation cost (ex VAT)" : "Per person per night"}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap text-ink">
                    {rateText(a)}
                    {a.lowerRate !== null && <span className="block font-semibold text-ink-copy">{formatPence(a.lowerRate)} hostels and campsites</span>}
                  </td>
                  <td className="px-4 py-3 text-ink-copy">{a.nightCap ? `First ${a.nightCap} nights` : a.maxNightsCharged ? `First ${a.maxNightsCharged} nights` : "None"}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-copy">{formatDate(a.start)}</td>
                  <td className="px-4 py-3 text-ink-copy">{a.exemptBookedPaidBefore ? `Booked and paid before ${formatDate(a.exemptBookedPaidBefore)}` : "See the council’s page"}</td>
                  <td className="px-4 py-3">
                    {a.url ? (
                      <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline underline-offset-2">
                        {a.sourceTitle}
                        <span className="sr-only-label"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      a.sourceTitle
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 mt-3 text-[13px] text-muted">
          Fees such as cleaning aren’t included unless the area’s guidance says they count. VAT is removed at {String(figures["vat.standardRate"]?.value ?? "")}%.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">{limits.title}</h2>
            <p className="m-0 mb-4 text-[15px] leading-[1.65] text-grey-700">{limits.text}</p>
            <p className="m-0 flex flex-wrap gap-x-5 text-sm">
              <Link href={rulesHub.levy} className="ui-link min-h-11 text-[15px]">
                Visitor levies in the Rules Hub
              </Link>
              <Link href={rulesHub.pricing} className="ui-link min-h-11 text-[15px]">
                Showing the full price
              </Link>
            </p>
          </div>
          <ToolNote className="self-start">{limits.disclaimer}</ToolNote>
        </div>
      </WhiteSection>
      <ToolFaq title="Questions about visitor levies" items={buildFaq(figures)} />
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog items={changelog} />
      </WhiteSection>
    </LevyResultProvider>
  );
}
