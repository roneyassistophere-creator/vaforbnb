import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { ChecklistSection } from "@/components/tools/cleaning-checklist/ChecklistSection";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { buildChecklist, exampleSetup, readContent } from "@/lib/tools/cleaning-checklist";
import { faq, hero, how, limits, related } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

/** A sample checklist outline (a 2-bed flat): room names and 3 example tasks each, in the page HTML. */
async function SampleOutline() {
  const c = readContent(await getFigures());
  const list = buildChecklist(exampleSetup(c), c);
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-sample-outline>
      {list.sections
        .filter((s) => s.items.length)
        .map((s) => (
          <div key={s.key} className="rounded-[24px] bg-grey-50 p-6">
            <h4 className="m-0 mb-2 text-[17px] font-semibold tracking-[-0.01em] text-navy">{s.title}</h4>
            <ul className="m-0 grid list-disc gap-1 pl-5 text-[14px] leading-[1.55] text-grey-700 marker:text-pink">
              {s.items.slice(0, 3).map((i) => (
                <li key={i.key}>{i.text}</li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

async function ChangelogText() {
  const c = readContent(await getFigures());
  return (
    <p className="m-0 text-sm leading-[1.6] text-ink-copy" data-library-version>
      <time dateTime={c.library.versionDate} className="font-semibold text-navy">
        {formatDate(c.library.versionDate)}
      </time>{" "}
      · Checklist library version {c.library.version}: {c.items.length} tasks across {c.areas.length} areas, 5 clean types, photo-evidence points, safety checks, a printable PDF and a phone checklist
      with a timer and run history.
    </p>
  );
}

export default function CleaningChecklistPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <>
      <ToolHero
        seo={seo}
        title={
          <>
            What should my cleaner check at <span className="ui-accent">every turnover?</span>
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
      </ToolHero>

      <ToolArea>
        <ChecklistSection />
      </ToolArea>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The method" title="How it works" />
        <div className="grid gap-4 md:grid-cols-2">
          {how.map((s) => (
            <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
              <h3 className="ui-h3">{s.title}</h3>
              <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="m-0 mt-5 text-[15px] text-grey-500 [&_a]:font-semibold [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-2">
          Related rules: <Link href="/uk-short-let-rules#fire-risk-assessment">fire risk assessment</Link>, <Link href="/uk-short-let-rules#legionella">legionella</Link> and{" "}
          <Link href="/uk-short-let-rules#gas-safety">gas safety</Link>.
        </p>
        <h3 className="ui-h3 m-0 mt-12 mb-4">A sample turnover checklist (2-bedroom flat)</h3>
        <SampleOutline />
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

      <ToolFaq title="Questions about cleaning checklists" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </>
  );
}
