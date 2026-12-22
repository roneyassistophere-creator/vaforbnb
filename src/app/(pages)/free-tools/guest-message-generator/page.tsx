import { InfoBadge } from "@/components/tools/Badges";
import { MessagesSection } from "@/components/tools/guest-messages/MessagesSection";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/guest-messages";
import { checks, faq, hero, limits, related, standards } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

/** Every situation with its one-line description, in the page HTML for search engines. */
async function SituationList() {
  const c = readContent(await getFigures());
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-situation-list>
      {c.groups.map((g) => (
        <div key={g.id}>
          <h4 className="m-0 mb-1 text-[17px] font-semibold tracking-[-0.01em] text-navy">{g.label}</h4>
          <ul className="m-0 grid list-none gap-2 p-0">
            {c.situations
              .filter((s) => s.group === g.id)
              .map((s) => (
                <li key={s.id} className="text-[15px] leading-[1.5]">
                  <b>{s.label}</b>
                  <span className="text-grey-500">: {s.useWhen}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

async function ChangelogText() {
  const c = readContent(await getFigures());
  const l = c.library;
  return (
    <p className="m-0 text-sm leading-[1.6] text-ink-copy" data-library-version>
      <time dateTime={l.versionDate} className="font-semibold text-navy">
        {formatDate(l.versionDate)}
      </time>{" "}
      · Template library version {l.version}: {c.situations.length} situations and {c.templates.length} templates, the safety checker, SMS counter, message plan and saved versions. Last reviewed{" "}
      {formatDate(l.lastReviewed)}.
    </p>
  );
}

export default function GuestMessagesPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <>
      <ToolHero
        seo={seo}
        title={
          <>
            What do I say to <span className="ui-accent">this guest?</span>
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
        <MessagesSection />
      </ToolArea>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The method" title="How it works" />
        <div className="grid gap-4 md:grid-cols-2">
          {standards.map((s) => (
            <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
              <h3 className="ui-h3">{s.title}</h3>
              <p className="m-0 text-[15px] leading-[1.65] text-grey-700">{s.text}</p>
            </div>
          ))}
        </div>
        <h3 className="ui-h3 m-0 mt-12 mb-4">What the checker looks for</h3>
        <ul className="m-0 grid list-disc gap-2 pl-5 text-[15px] leading-[1.65] text-grey-700 marker:text-pink" data-checks>
          {checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <h3 className="ui-h3 m-0 mt-12 mb-4">Every situation</h3>
        <SituationList />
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

      <ToolFaq title="Questions about guest messages" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <ChangelogText />
        </Changelog>
      </WhiteSection>
    </>
  );
}
