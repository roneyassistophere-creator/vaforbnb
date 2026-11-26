import Link from "next/link";
import { rules as hubRules } from "@/app/(pages)/uk-short-let-rules/content";
import { InfoBadge } from "@/components/tools/Badges";
import { CleaningSection } from "@/components/tools/cleaning-fee/CleaningSection";
import { CleaningProvider } from "@/components/tools/cleaning-fee/Context";
import { Outcome } from "@/components/tools/cleaning-fee/Outcome";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { routes } from "@/config/navigation";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { copy } from "@/content/tools/cleaningFeeCopy";
import { getFigures } from "@/lib/server/figures";
import { figureKeys, readContent } from "@/lib/tools/cleaning-fee";
import { formatDate, pickFigures } from "@/lib/tools/figures";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";

async function load() {
  const figures = await getFigures();
  return { figures, c: readContent(figures) };
}

async function FeesBadge() {
  const { c } = await load();
  return <InfoBadge dot="#2E8B57">Fees last checked {c.feesLastChecked ? formatDate(c.feesLastChecked) : ""}</InfoBadge>;
}

/** All-in pricing: the rule comes from the UK Rules Hub entry. */
function AllInCard() {
  const rule = hubRules.find((r) => r.anchor === "all-in-pricing");
  return (
    <section aria-labelledby="all-in-h" className="grid gap-2 rounded-[20px] border border-ink bg-white p-6" data-all-in>
      <h2 id="all-in-h" className="m-0 text-[20px] font-extrabold">
        All-in pricing
      </h2>
      <p className="m-0 text-[15px] leading-[1.6] text-ink-copy">If the cleaning fee is compulsory, include it in any headline price you advertise, for example on your own website or social posts.</p>
      {rule && (
        <p className="m-0 text-sm leading-[1.55] text-ink-copy">
          <strong className="text-ink">{rule.status}:</strong> {rule.a}
        </p>
      )}
      <Link href="/uk-short-let-rules#all-in-pricing" className="text-sm font-bold text-brand">
        All-in pricing in the UK Rules Hub →
      </Link>
    </section>
  );
}

async function OutcomeSection() {
  const { figures } = await load();
  return <Outcome figures={pickFigures(figures, figureKeys)} />;
}

async function HowItWorks() {
  const { c, figures } = await load();
  const src = figures["fees.airbnbHostOnlyPercent"];
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {howItWorks(c).map((s) => (
          <div key={s.id} className="grid content-start gap-2 rounded-[18px] border border-line p-5" data-how={s.id}>
            <h3 className="m-0 text-lg font-extrabold">{s.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-ink-copy">{s.text}</p>
            {s.assumption && (
              <p className="m-0 text-sm leading-[1.55] text-ink-copy">
                <span className="mr-1.5 rounded-md bg-amber-50 px-1.5 py-[2px] text-[11px] font-extrabold tracking-[0.6px] text-amber">ASSUMPTION</span>
                {s.assumption}
              </p>
            )}
          </div>
        ))}
      </div>
      {src?.sourceTitle && (
        <p className="m-0 mt-4 text-[13px] text-muted">
          Fee presets: {src.sourceUrl ? <a href={src.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand">{src.sourceTitle}</a> : src.sourceTitle}. Check your own account.
        </p>
      )}
    </>
  );
}

async function Changelog() {
  const { c } = await load();
  return (
    <p className="m-0 text-sm leading-[1.6] text-ink-copy" data-model-version>
      <time dateTime={c.model.versionDate} className="font-bold text-ink">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: turnover cost builder, fee gross-up after platform, management and VAT, four ways to charge by stay length, stay mix and mid-stay cleans.
    </p>
  );
}

export default function CleaningPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <CleaningProvider>
      <section className="border-b border-line bg-white">
        <div className="wrap pt-10 pb-10 md:pt-12">
          <Breadcrumbs seo={seo} separator="›" />
          <h1 className="m-0 mt-5 mb-4 max-w-[900px] text-[34px] leading-[1.08] font-extrabold tracking-[-1.6px] md:text-[52px]">
            What should my <span className="text-brand">cleaning fee</span> be?
          </h1>
          <p className="m-0 max-w-[820px] text-[17px] leading-[1.65] text-ink-copy md:text-lg">{hero.shortAnswer}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <InfoBadge dot="#1F6B45">Know my numbers</InfoBadge>
            <InfoBadge dot="#14212B">All UK</InfoBadge>
            <FeesBadge />
          </div>
          <p className="m-0 mt-4 flex items-center gap-2 text-sm font-semibold text-ink-copy">
            <span aria-hidden="true">🔒</span>
            {hero.privacy}
          </p>
        </div>
      </section>

      <section className="pt-8 pb-14 md:pt-10">
        <div className="wrap grid gap-8">
          <CleaningSection />
          <AllInCard />
          <OutcomeSection />
        </div>
      </section>

      <section className="scroll-mt-4 border-y border-line bg-white" id="how-it-works">
        <div className="wrap sec">
          <h2 className="h2 mb-6">How it works</h2>
          <HowItWorks />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <h2 className="h2 mb-4">{limits.title}</h2>
              <ul className="m-0 grid list-disc gap-2 pl-5 text-[15px] leading-[1.65] text-ink-copy">
                {limits.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <p className="m-0 self-start rounded-[14px] bg-amber-25 px-[18px] py-4 text-sm leading-[1.6] font-semibold text-ink-copy" data-disclaimer>
              {copy.disclaimer}
            </p>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap max-w-[860px]">
          <p className="eyebrow">FAQ</p>
          <h2 className="h2 mb-5">Questions about cleaning fees</h2>
          <Faq items={faq} variant="tools" />
        </div>
      </section>

      <section className="pb-[110px] md:pb-[72px]">
        <div className="wrap">
          <h2 className="h2 mb-5">{related.title}</h2>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-4">
            {relatedTools.map((t) => (
              <Link key={t.id} href={toolLink(t)} className="flex min-h-[150px] flex-col gap-2 rounded-[18px] border border-line bg-white p-5 text-ink no-underline hover:border-ink hover:text-ink" data-related={t.id}>
                <span className={`pill self-start ${isLive(t) ? "bg-green-100 text-green" : "bg-fog text-muted"}`}>{isLive(t) ? "Free" : "Coming soon"}</span>
                <span className="text-[17px] font-extrabold">{t.name}</span>
                <span className="text-sm text-body">{t.q}</span>
              </Link>
            ))}
            <Link href={routes.freeTools} className="flex min-h-[150px] flex-col justify-center gap-2 rounded-[18px] border border-dashed border-line-strong p-5 text-ink no-underline hover:border-ink hover:text-ink">
              <span className="text-[17px] font-extrabold">All free tools →</span>
              <span className="text-sm text-body">Rules, bookings, numbers and time savers.</span>
            </Link>
          </div>
          <div className="mt-10 max-w-[860px]">
            <h2 className="m-0 mb-3 text-lg font-extrabold">Changelog</h2>
            <Changelog />
          </div>
        </div>
      </section>
    </CleaningProvider>
  );
}
