import { InfoBadge } from "@/components/tools/Badges";
import { LinenSection } from "@/components/tools/linen-supplies/LinenSection";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/linen-supplies";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";
import { AssumptionTag, Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

const ASSUMPTION = <AssumptionTag className="mr-0" />;

async function HowItWorks() {
  const c = readContent(await getFigures());
  const f = c.figures;
  const unit = (u: string) => c.units.find((x) => x.id === u)?.label ?? u;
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
        <table className="w-full min-w-[620px] border-collapse text-sm" data-assumptions-table>
          <caption className="mb-2 text-left text-lg font-bold">Our starting assumptions</caption>
          <thead className="text-[13px] font-semibold text-muted">
            <tr>
              <th className="py-1.5 text-left">Item</th>
              <th className="py-1.5 pl-3 text-left">Default usage</th>
              <th className="py-1.5 pl-3 text-left">Unit</th>
              <th className="py-1.5 pl-3 text-left">Pack size</th>
              <th className="py-1.5 pl-3 text-left" />
            </tr>
          </thead>
          <tbody>
            {c.supplies.map((s) => (
              <tr key={s.id} className="border-t border-grey-200">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {s.name}
                </th>
                <td className="py-1.5 pl-3">{s.usage}</td>
                <td className="py-1.5 pl-3">{unit(s.unit)}</td>
                <td className="py-1.5 pl-3">
                  {s.pack} {s.itemLabel}
                </td>
                <td className="py-1.5 pl-3">{ASSUMPTION}</td>
              </tr>
            ))}
            {(
              [
                ["Spare sets per bed", `${f.spareSets}`, "per bed", ""],
                ["Maximum recommended par", `${f.maxPar}`, "sets", ""],
                ["Pillows per bed", `single ${f.pillowsPerBed.single}, others ${f.pillowsPerBed.double}`, "per bed", ""],
                ["Towels per guest", `bath ${f.towelsPerGuest.bath}, hand ${f.towelsPerGuest.hand}`, "per guest", ""],
                ["Bath mats", `${f.matsPerBathroom}`, "per bathroom", ""],
                ["Tea towels", `${f.teaTowelsPerKitchen}`, "per kitchen", ""],
                ["Protectors", `${f.protectorPar}`, "per item", ""],
                ["Safety buffer", `${f.safetyBufferStays}`, "extra stays", ""],
                ["Days in a month", `${f.daysPerMonth}`, "days", ""],
              ] as const
            ).map(([a, b, u]) => (
              <tr key={a} className="border-t border-grey-200">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {a}
                </th>
                <td className="py-1.5 pl-3">{b}</td>
                <td className="py-1.5 pl-3">{u}</td>
                <td className="py-1.5 pl-3" />
                <td className="py-1.5 pl-3">{ASSUMPTION}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
      · Version {c.model.version}: recommended par from your laundry turnaround, linen shopping list, restock plan with packs to order, cupboard levels, costs, restock reminders and saved scenarios.
    </p>
  );
}

export default function LinenPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <>
      <ToolHero
        seo={seo}
        title={
          <>
            How much linen and stock <span className="ui-accent">do I need?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#A1A1A6">Save time</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
        <p className="m-0 mx-auto mt-3 block w-fit rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-navy" data-assumptions-chip>
          Usage figures are our starting assumptions. Edit them to match your property.
        </p>
      </ToolHero>

      <ToolArea>
        <LinenSection />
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
            Busy periods, back-to-back stays and larger groups use more. Check stock regularly and adjust the usage figures to what you actually use.
          </ToolNote>
        </div>
      </WhiteSection>

      <ToolFaq title="Questions about linen and supplies" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </>
  );
}
