import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import {
  KitBadge,
  ProfitProvider,
} from "@/components/tools/profit/ProfitContext";
import { ProfitSection } from "@/components/tools/profit/ProfitSection";
import { Faq } from "@/components/ui/Faq";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/profit";
import {
  faqFor,
  hero,
  howItWorks,
  limits,
  related,
  rulesLinks,
} from "./content";
import { seo } from "./seo";
import {
  AssumptionTag,
  Changelog,
  PrivacyLine,
  RelatedTools,
  ToolArea,
  ToolFaq,
  ToolHero,
  ToolNote,
  ToolSectionHead,
  WhiteSection,
  infoCard,
} from "@/components/tools/page/ToolPage";

/** Stored figures, read on the server so How it works, the FAQ and the dates are in the page's HTML. */
async function load() {
  const figures = await getFigures();
  return { figures, c: readContent(figures) };
}

async function CheckedBadge() {
  const { c } = await load();
  return (
    <InfoBadge dot="#14212B">
      Figures last checked {c.lastChecked ? formatDate(c.lastChecked) : ""}
    </InfoBadge>
  );
}

async function HowItWorks() {
  const { c, figures } = await load();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {howItWorks(c, figures).map((s) => (
        <div
          key={s.id}
          className={`grid content-start gap-3 ${infoCard}`}
          data-how={s.id}
        >
          <h3 className="ui-h3">{s.title}</h3>
          <p className="m-0 text-[15px] leading-[1.65] text-grey-700">
            {s.text}
          </p>
          {s.assumption && (
            <p className="m-0 text-[14px] leading-[1.55] text-grey-500">
              <AssumptionTag />
              {s.assumption}
            </p>
          )}
          {s.sources && s.sources.some((x) => x.title) && (
            <p className="m-0 text-[13px] text-muted">
              Sources:{" "}
              {s.sources
                .filter((x) => x.title)
                .map((x, i) => (
                  <span key={x.title}>
                    {i > 0 && "; "}
                    {x.url ? (
                      <a
                        href={x.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy underline underline-offset-2"
                      >
                        {x.title}
                      </a>
                    ) : (
                      x.title
                    )}
                  </span>
                ))}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

async function FaqSection() {
  const { c } = await load();
  return <Faq items={faqFor(c)} variant="home" />;
}

async function ChangelogText() {
  const { c } = await load();
  return (
    <p
      className="m-0 text-[14px] leading-[1.6] text-grey-500"
      data-model-version
    >
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Model v{c.model.version}: Quick and Detailed modes, cash flow after
      mortgage capital, break-even, minimum rate, target solver, sensitivity,
      tax estimate (current and from April 2027), Rent a Room, VAT and Making
      Tax Digital notices.
    </p>
  );
}

export default function ProfitPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <ProfitProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            Am I actually making money from my{" "}
            <span className="ui-accent">short let?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#424245">Know my numbers</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <CheckedBadge />
            <KitBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <ProfitSection />
      </ToolArea>
      <WhiteSection id="how-it-works">
        <ToolSectionHead
          eyebrow="The maths"
          title="How it works"
          intro={
            <>
              Every figure is worked out from what you enter, at full precision,
              and rounded only for display. Here’s each formula in plain
              English.
            </>
          }
        />
        <HowItWorks />
        <p className="m-0 mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="font-bold text-ink">UK rules hub:</span>
          {rulesLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-semibold text-navy underline underline-offset-2"
            >
              {l.label}
            </Link>
          ))}
        </p>
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <h2 className="ui-h2 mb-5 text-[clamp(28px,3vw,36px)]">
              {limits.title}
            </h2>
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
      <ToolFaq title="Questions about short-let profit">
        <FaqSection />
      </ToolFaq>
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </ProfitProvider>
  );
}
