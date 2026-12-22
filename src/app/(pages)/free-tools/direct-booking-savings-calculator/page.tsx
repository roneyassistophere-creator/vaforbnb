import { InfoBadge } from "@/components/tools/Badges";
import { DirectProvider, KitBadge } from "@/components/tools/direct-booking/Context";
import { DirectBookingSection } from "@/components/tools/direct-booking/DirectBookingSection";
import { Faq } from "@/components/ui/Faq";
import { toolById } from "@/content/tools/catalog";
import { copy } from "@/content/tools/directBookingCopy";
import { getFigures } from "@/lib/server/figures";
import { readContent } from "@/lib/tools/direct-booking";
import { formatDate } from "@/lib/tools/figures";
import { faqFor, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

async function load() {
  const figures = await getFigures();
  return { figures, c: readContent(figures) };
}

async function FeesBadge() {
  const { c } = await load();
  return <InfoBadge dot="#F0595A">Fees last checked {c.feesLastChecked ? formatDate(c.feesLastChecked) : ""}</InfoBadge>;
}

async function HowItWorks() {
  const { c, figures } = await load();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {howItWorks(c, figures).map((s) => (
        <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
          <h3 className="ui-h3">{s.title}</h3>
          <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
          {s.sources && (
            <p className="m-0 text-[13px] text-muted">
              Sources:{" "}
              {s.sources
                .filter((x) => x.title)
                .map((x, i) => (
                  <span key={x.title + i}>
                    {i > 0 && "; "}
                    {x.url ? (
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline underline-offset-2">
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
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: per-booking comparison (host-only, split and commission fees, VAT on fees), break-even direct discount, yearly fees, shift-to-direct saving, break-even bookings,
      website payback and verdict.
    </p>
  );
}

export default function DirectBookingPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <DirectProvider>
      <ToolHero
        seo={seo}
        title={
          <>
            How much do <span className="ui-accent">platform fees</span> cost me?
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#424245">Know my numbers</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <FeesBadge />
            <KitBadge />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>
      <ToolArea>
        <DirectBookingSection />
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
      <ToolFaq title="Questions about platform fees and direct bookings">
        <FaqSection />
      </ToolFaq>
      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </DirectProvider>
  );
}
