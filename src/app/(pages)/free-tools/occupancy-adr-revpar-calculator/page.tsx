import { InfoBadge } from "@/components/tools/Badges";
import { KitBadge, PerfProvider } from "@/components/tools/booking-performance/Context";
import { PerfSection } from "@/components/tools/booking-performance/PerfSection";
import { toolById } from "@/content/tools/catalog";
import { AssumptionTag, Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";
import { copy } from "@/content/tools/bookingPerformanceCopy";
import { getFigures } from "@/lib/server/figures";
import { readContent } from "@/lib/tools/booking-performance";
import { formatDate } from "@/lib/tools/figures";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";

async function HowItWorks() {
  const c = readContent(await getFigures());
  return (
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
  );
}

async function Changelog_() {
  const c = readContent(await getFigures());
  return (
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: Quick, Monthly tracker and Booking list modes; year-on-year comparison with the RevPAR breakdown, targets, before/after test, weekend and weekday analysis, gap
      nights, portfolio and insights.
    </p>
  );
}

export default function PerfPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <PerfProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            What are my <span className="ui-accent">occupancy, ADR and RevPAR?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#424245">Know my numbers</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <KitBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>

      <ToolArea>
        <PerfSection />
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

      <ToolFaq title="Questions about occupancy, ADR and RevPAR" items={faq} />

      <WhiteSection className="pb-[40px] md:pb-0">
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <Changelog_ />
        </Changelog>
      </WhiteSection>
    </PerfProvider>
  );
}
