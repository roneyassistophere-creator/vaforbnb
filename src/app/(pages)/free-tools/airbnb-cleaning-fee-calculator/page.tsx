import Link from "next/link";
import { rules as hubRules } from "@/app/(pages)/uk-short-let-rules/content";
import { InfoBadge } from "@/components/tools/Badges";
import { CleaningSection } from "@/components/tools/cleaning-fee/CleaningSection";
import { CleaningProvider } from "@/components/tools/cleaning-fee/Context";
import { Outcome } from "@/components/tools/cleaning-fee/Outcome";
import { toolById } from "@/content/tools/catalog";
import { copy } from "@/content/tools/cleaningFeeCopy";
import { getFigures } from "@/lib/server/figures";
import { figureKeys, readContent } from "@/lib/tools/cleaning-fee";
import { formatDate, pickFigures } from "@/lib/tools/figures";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";
import { AssumptionTag, Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

async function load() {
  const figures = await getFigures();
  return { figures, c: readContent(figures) };
}

async function FeesBadge() {
  const { c } = await load();
  return <InfoBadge dot="#F0595A">Fees last checked {c.feesLastChecked ? formatDate(c.feesLastChecked) : ""}</InfoBadge>;
}

/** All-in pricing: the rule comes from the UK Rules Hub entry. */
function AllInCard() {
  const rule = hubRules.find((r) => r.anchor === "all-in-pricing");
  return (
    <section aria-labelledby="all-in-h" className="grid gap-3 rounded-[28px] bg-white p-7 md:p-8" data-all-in>
      <h2 id="all-in-h" className="ui-h3">
        All-in pricing
      </h2>
      <p className="m-0 text-[15px] leading-[1.6] text-grey-700">If the cleaning fee is compulsory, include it in any headline price you advertise, for example on your own website or social posts.</p>
      {rule && (
        <p className="m-0 text-[14px] leading-[1.55] text-grey-500">
          <strong className="text-ink">{rule.status}:</strong> {rule.a}
        </p>
      )}
      <Link href="/uk-short-let-rules#all-in-pricing" className="ui-link min-h-11 text-[15px]">
        All-in pricing in the UK Rules Hub
      </Link>
    </section>
  );
}

async function OutcomeSection() {
  const { figures } = await load();
  return <Outcome figures={pickFigures(figures, figureKeys)} />;
}

async function HowItWorks() {
  const { c, figures } = await load();
  const src = figures["fees.airbnbHostOnlyPercent"];
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {howItWorks(c).map((s) => (
          <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
            <h3 className="ui-h3">{s.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
            {s.assumption && (
              <p className="m-0 text-[14px] leading-[1.55] text-grey-500">
                <AssumptionTag />
                {s.assumption}
              </p>
            )}
          </div>
        ))}
      </div>
      {src?.sourceTitle && (
        <p className="m-0 mt-5 text-[13px] text-grey-500">
          Fee presets:{" "}
          {src.sourceUrl ? (
            <a href={src.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline underline-offset-2">
              {src.sourceTitle}
            </a>
          ) : (
            src.sourceTitle
          )}
          . Check your own account.
        </p>
      )}
    </>
  );
}

async function ChangelogText() {
  const { c } = await load();
  return (
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: turnover cost builder, fee gross-up after platform, management and VAT, four ways to charge by stay length, stay mix and mid-stay cleans.
    </p>
  );
}

export default function CleaningPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <CleaningProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            What should my <span className="ui-accent">cleaning fee</span> be?
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#424245">Know my numbers</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <FeesBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>

      <ToolArea>
        <div className="grid gap-12">
          <CleaningSection />
          <AllInCard />
          <OutcomeSection />
        </div>
      </ToolArea>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The maths" title="How it works" />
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
            {copy.disclaimer}
          </ToolNote>
        </div>
      </WhiteSection>

      <ToolFaq title="Questions about cleaning fees" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </CleaningProvider>
  );
}
