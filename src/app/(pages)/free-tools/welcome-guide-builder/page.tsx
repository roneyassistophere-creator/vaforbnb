import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { GuideSection } from "@/components/tools/welcome-guide/GuideSection";
import { toolById } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent } from "@/lib/tools/welcome-guide";
import { faq, hero, how, limits, related } from "./content";
import { seo } from "./seo";
import { Changelog, PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

async function Checked({ kind }: { kind: "badge" | "disclaimer" | "changelog" }) {
  const c = readContent(await getFigures());
  const date = formatDate(c.emergency.checked);
  if (kind === "badge") return <InfoBadge dot="#F0595A">Rules last checked {date}</InfoBadge>;
  if (kind === "disclaimer")
    return (
      <ToolNote className="self-start" data-disclaimer>
        Check every detail is correct and keep the guide up to date. Emergency numbers are correct as of {date}. Never print door, key safe or alarm codes in a guide left in the property.
      </ToolNote>
    );
  return (
    <p className="m-0 text-[14px] leading-[1.6] text-grey-500" data-model-version>
      <time dateTime={c.model.versionDate} className="font-semibold text-navy">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: guided sections with starter text, the locked Safety and emergencies section with numbers for each UK nation, the codes guard, Guide strength and the 12 questions, a
      paginated preview, printable and phone-friendly PDFs, Quick facts and Wi-Fi cards, imports from our other tools and project files.
    </p>
  );
}

export default function WelcomeGuidePage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <>
      <ToolHero
        seo={seo}
        title={
          <>
            What goes in my <span className="ui-accent">welcome guide?</span>
          </>
        }
        lead={hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#A1A1A6">Save time</InfoBadge>
            <InfoBadge>All UK</InfoBadge>
            <Checked kind="badge" />
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
      </ToolHero>

      <ToolArea>
        <GuideSection />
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
          Rules behind the Safety page: <Link href="/uk-short-let-rules#fire-risk-assessment">fire risk assessment</Link>, <Link href="/uk-short-let-rules#gas-safety">gas safety</Link> and the{" "}
          <Link href="/uk-short-let-rules#guest-register">guest register</Link>.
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
          <Checked kind="disclaimer" />
        </div>
      </WhiteSection>

      <ToolFaq title="Questions about welcome guides" items={faq} />

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
        <Changelog>
          <Checked kind="changelog" />
        </Changelog>
      </WhiteSection>
    </>
  );
}
