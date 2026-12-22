import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { EventCalendarTool } from "@/components/tools/events/EventCalendarTool";
import { Faq } from "@/components/ui/Faq";
import { toolById } from "@/content/tools/catalog";
import { toolPath as levyPath } from "@/content/tools/visitorLevyId";
import type { PageSeo } from "@/lib/seo";
import { formatMedium } from "@/lib/tools/dates";
import type { City, PublicData } from "@/lib/tools/events";
import { cityLinks, faqFor, hero, howItWorks, limits, related } from "./content";
import { PrivacyLine, RelatedTools, ToolArea, ToolFaq, ToolHero, ToolNote, ToolSectionHead, WhiteSection, infoCard } from "@/components/tools/page/ToolPage";

/** The whole page below the header, shared by the main page and the city pages. */
export function EventCalendarPage({ seo, data, today, city }: { seo: PageSeo; data: PublicData; today: string; city?: City }) {
  const covered = data.cities.filter((c) => c.covered);
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  const levy = city && (city.nation === "scotland" || city.nation === "wales");
  return (
    <>
      <ToolHero
        seo={seo}
        title={
          city ? (
            <>
              Events coming up in <span className="ui-accent">{city.name}</span> for short-let hosts
            </>
          ) : (
            <>
              What events are coming <span className="ui-accent">near my property?</span>
            </>
          )
        }
        lead={city ? (city.intro ?? hero.cityAnswer(city.name)) : hero.shortAnswer}
        badges={
          <>
            <InfoBadge dot="#F0595A">Get more bookings</InfoBadge>
            {data.lastReviewed && <InfoBadge dot="#F0595A">Events last reviewed {formatMedium(data.lastReviewed)}</InfoBadge>}
            <InfoBadge>
              {covered.length} {covered.length === 1 ? "city" : "cities"} covered
            </InfoBadge>
          </>
        }
      >
        <PrivacyLine>{hero.privacy}</PrivacyLine>
        {levy && (
          <p className="m-0 mt-4">
            <Link href={levyPath} className="ui-link" data-levy-link>
              Check the visitor levy for these dates
            </Link>
          </p>
        )}
      </ToolHero>

      <ToolArea>
        <EventCalendarTool data={data} today={today} initialCity={city?.slug} />
      </ToolArea>

      <WhiteSection id="how-it-works">
        <ToolSectionHead eyebrow="The method" title="How it works" />
        <div className="grid gap-4 md:grid-cols-2">
          {howItWorks(data.settings).map((s) => (
            <div key={s.id} className={`grid content-start gap-3 ${infoCard}`} data-how={s.id}>
              <h3 className="ui-h3">{s.title}</h3>
              <p className="m-0 text-[15px] leading-[1.65] whitespace-pre-line text-grey-700">{s.text}</p>
            </div>
          ))}
        </div>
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

      <ToolFaq title="Questions about the event calendar">
        <div>
          <Faq items={faqFor(data.cities, data.settings)} variant="home" />
          {covered.length > 0 && (
            <nav aria-labelledby="cities-h" className="mt-12">
              <h2 id="cities-h" className="ui-h3 m-0 mb-4">
                Cities covered
              </h2>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0" data-city-links>
                {cityLinks(data.cities).map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      aria-current={city && c.href.endsWith(`/${city.slug}`) ? "page" : undefined}
                      className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-[15px] font-semibold text-navy no-underline transition-colors hover:bg-grey-100 hover:text-navy aria-[current=page]:bg-navy aria-[current=page]:text-white"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </ToolFaq>

      <WhiteSection>
        <RelatedTools title={related.title} tools={relatedTools} />
      </WhiteSection>
    </>
  );
}
