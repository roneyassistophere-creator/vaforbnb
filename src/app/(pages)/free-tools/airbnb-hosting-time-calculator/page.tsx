import { InfoBadge } from "@/components/tools/Badges";
import { HostingProvider, KitBadge } from "@/components/tools/hosting-time/Context";
import { HostingSection } from "@/components/tools/hosting-time/HostingSection";
import { toolById } from "@/content/tools/catalog";
import { copy } from "@/content/tools/hostingTimeCopy";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent, UNIT_LABEL } from "@/lib/tools/hosting-time";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";
import { AssumptionTag, Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

async function HowItWorks() {
  const c = readContent(await getFigures());
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {howItWorks(c).map((s) => (
          <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
            <h3 className="ui-h3">{s.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm" data-assumptions-table>
          <caption className="mb-2 text-left text-lg font-bold">Our starting assumptions</caption>
          <thead className="text-[13px] font-semibold text-muted">
            <tr>
              <th className="py-1.5 text-left">Task</th>
              <th className="py-1.5 pl-3 text-left">Default</th>
              <th className="py-1.5 pl-3 text-left">Could be handed over</th>
              <th className="py-1.5 pl-3 text-left" />
            </tr>
          </thead>
          <tbody>
            {c.tasks.map((t) => (
              <tr key={t.id} className="border-t border-grey-200">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {t.label}
                </th>
                <td className="py-1.5 pl-3 whitespace-nowrap">
                  {t.kind === "minutes" ? `${t.a} min` : t.kind === "hours" ? `${t.a} h` : t.kind === "count" ? `${t.a} × ${t.b} min` : `${t.a} min + 2 × ${t.b} min`} {UNIT_LABEL[t.unit]}
                </td>
                <td className="py-1.5 pl-3">{Math.round(t.share * 100)}%</td>
                <td className="py-1.5 pl-3">
                  <AssumptionTag className="mr-0" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">
        National Living Wage comparison: {`£${c.wage.rate.toFixed(2)}`} an hour from {formatDate(c.wage.from)} (GOV.UK).
      </p>
    </>
  );
}

async function ChangelogText() {
  const c = readContent(await getFigures());
  return (
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: Quick and Detailed modes, out-of-hours interruptions, portfolio with shared admin, value of time, effective hourly earnings, hand it over and tips.
    </p>
  );
}

export default function HostingPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <HostingProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            How many hours does my listing <span className="text-[#14212B]">really take?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#A1A1A6">Save time</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <KitBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
        <p className="m-0 mx-auto mt-3 block w-fit rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-navy" data-assumptions-chip>
          {copy.assumptionsChip}
        </p>
      </ToolHero>

      <ToolArea>
        <HostingSection />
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

      <ToolFaq title="Questions about hosting time" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </HostingProvider>
  );
}
