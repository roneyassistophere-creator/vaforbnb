import Link from "next/link";
import { rules as hubRules } from "@/app/(pages)/uk-short-let-rules/content";
import { InfoBadge } from "@/components/tools/Badges";
import { SvlProvider } from "@/components/tools/short-vs-long/Context";
import { Outcome } from "@/components/tools/short-vs-long/Outcome";
import { SvlSection } from "@/components/tools/short-vs-long/SvlSection";
import { toolById, toolLink } from "@/content/tools/catalog";
import { copy } from "@/content/tools/shortVsLongCopy";
import { getFigures } from "@/lib/server/figures";
import { formatDate, pickFigures } from "@/lib/tools/figures";
import { figureKeys, readContent } from "@/lib/tools/short-vs-long";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";
import { ToolArea, AssumptionTag, Changelog, PrivacyLine, RelatedTools, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

async function load() {
  const figures = await getFigures();
  return { figures, c: readContent(figures) };
}

async function RulesBadge() {
  const { c } = await load();
  return <InfoBadge dot="#F0595A">Rules last checked {c.rulesLastChecked ? formatDate(c.rulesLastChecked) : ""}</InfoBadge>;
}

/** "Other things to weigh": stored cards; regulatory lines come from the UK Rules Hub entries. */
async function Weigh() {
  const { c } = await load();
  return (
    <section aria-labelledby="weigh-h" className="grid gap-4" data-weigh>
      <h2 id="weigh-h" className="h2 m-0">
        Other things to weigh
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {c.weigh.map((w) => {
          const tool = w.tool ? toolById(w.tool) : undefined;
          const lines = (w.rules ?? []).map((a) => hubRules.find((r) => r.anchor === a)).filter((r): r is (typeof hubRules)[number] => !!r);
          return (
            <article key={w.id} className="grid content-start gap-3 rounded-[24px] bg-white p-6" data-weigh-card={w.id}>
              <h3 className="ui-h3">{w.title}</h3>
              <p className="m-0 text-[15px] leading-[1.6] text-grey-700">{w.text}</p>
              {lines.length > 0 && (
                <ul className="m-0 grid list-none gap-1.5 p-0 text-sm leading-[1.5]">
                  {lines.map((r) => (
                    <li key={r.anchor}>
                      <Link href={`/uk-short-let-rules#${r.anchor}`} className="font-semibold text-navy underline underline-offset-2">
                        {r.where}
                      </Link>{" "}
                      <span className="text-muted">({r.status})</span>: {r.q}
                    </li>
                  ))}
                </ul>
              )}
              {lines.length > 0 && <p className="m-0 text-[12px] text-muted">From the UK Rules Hub, last checked {c.rulesLastChecked ? formatDate(c.rulesLastChecked) : ""}.</p>}
              {tool && (
                <Link href={toolLink(tool)} className="ui-link min-h-11 text-[15px]">
                  {w.linkLabel}
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

async function OutcomeSection() {
  const { figures } = await load();
  return <Outcome figures={pickFigures(figures, figureKeys)} />;
}

async function HowItWorks() {
  const { c } = await load();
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

async function ChangelogText() {
  const { c } = await load();
  return (
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: like-for-like monthly comparison, break-even rent, 5-year view with switching costs and growth, profit per hour, after-tax estimate.
    </p>
  );
}

export default function SvlPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <SvlProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            Would long-letting pay me more than <span className="ui-accent">short-letting?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#424245">Know my numbers</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <RulesBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>

      <ToolArea>
        <div className="grid gap-12">
          <SvlSection />
          <Weigh />
          <OutcomeSection />
        </div>
      </ToolArea>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The maths" title="How it works" />
        <HowItWorks />
        <p className="m-0 mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-navy">UK Rules Hub:</span>
          {[
            ["renters-rights-act", "Renters’ Rights Act"],
            ["london-90-nights", "London 90-night rule"],
            ["property-income-tax", "Property income tax"],
            ["fhl-abolished", "Furnished holiday lets abolished"],
          ].map(([a, l]) => (
            <Link key={a} href={`/uk-short-let-rules#${a}`} className="font-semibold text-navy underline underline-offset-2">
              {l}
            </Link>
          ))}
        </p>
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

      <ToolFaq title="Questions about short lets vs long lets" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </SvlProvider>
  );
}
