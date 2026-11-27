import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { ChecklistSection } from "@/components/tools/cleaning-checklist/ChecklistSection";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { routes } from "@/config/navigation";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { buildChecklist, exampleSetup, readContent } from "@/lib/tools/cleaning-checklist";
import { faq, hero, how, limits, related } from "./content";
import { seo } from "./seo";

/** A sample checklist outline (a 2-bed flat): room names and 3 example tasks each, in the page HTML. */
async function SampleOutline() {
  const c = readContent(await getFigures());
  const list = buildChecklist(exampleSetup(c), c);
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-sample-outline>
      {list.sections
        .filter((s) => s.items.length)
        .map((s) => (
          <div key={s.key}>
            <h3 className="m-0 mb-1.5 text-[16px] font-extrabold">{s.title}</h3>
            <ul className="m-0 grid list-disc gap-1 pl-5 text-[14px] leading-[1.5] text-ink-copy">
              {s.items.slice(0, 3).map((i) => (
                <li key={i.key}>{i.text}</li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

async function Changelog() {
  const c = readContent(await getFigures());
  return (
    <p className="m-0 text-sm leading-[1.6] text-ink-copy" data-library-version>
      <time dateTime={c.library.versionDate} className="font-bold text-ink">
        {formatDate(c.library.versionDate)}
      </time>{" "}
      · Checklist library version {c.library.version}: {c.items.length} tasks across {c.areas.length} areas, 5 clean types, photo-evidence points, safety checks, a printable PDF and a phone checklist with a timer and run history.
    </p>
  );
}

export default function CleaningChecklistPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="wrap pt-10 pb-10 md:pt-12">
          <Breadcrumbs seo={seo} separator="›" />
          <h1 className="m-0 mt-5 mb-4 max-w-[900px] text-[34px] leading-[1.08] font-extrabold tracking-[-1.6px] md:text-[52px]">
            What should my cleaner check at <span className="text-violet">every turnover?</span>
          </h1>
          <p className="m-0 max-w-[820px] text-[17px] leading-[1.65] text-ink-copy md:text-lg">{hero.shortAnswer}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <InfoBadge dot="#5B3FA0">Save time</InfoBadge>
            <InfoBadge dot="#14212B">All UK</InfoBadge>
          </div>
          <p className="m-0 mt-4 flex items-center gap-2 text-sm font-semibold text-ink-copy">
            <span aria-hidden="true">🔒</span>
            {hero.privacy}
          </p>
        </div>
      </section>

      <section className="pt-8 pb-14 md:pt-10">
        <div className="wrap">
          <ChecklistSection />
        </div>
      </section>

      <section className="scroll-mt-4 border-y border-line bg-white" id="how-it-works">
        <div className="wrap sec">
          <h2 className="h2 mb-6">How it works</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {how.map((s) => (
              <div key={s.id} className="grid content-start gap-2 rounded-[18px] border border-line p-5" data-how={s.id}>
                <h3 className="m-0 text-lg font-extrabold">{s.title}</h3>
                <p className="m-0 text-[15px] leading-[1.65] text-ink-copy">{s.text}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-5 text-[15px]">
            Related rules: <Link href="/uk-short-let-rules#fire-risk-assessment">fire risk assessment</Link>, <Link href="/uk-short-let-rules#legionella">legionella</Link> and <Link href="/uk-short-let-rules#gas-safety">gas safety</Link>.
          </p>
          <h3 className="m-0 mt-8 mb-4 text-xl font-extrabold">A sample turnover checklist (2-bedroom flat)</h3>
          <SampleOutline />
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
              {limits.disclaimer}
            </p>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap max-w-[860px]">
          <p className="eyebrow">FAQ</p>
          <h2 className="h2 mb-5">Questions about cleaning checklists</h2>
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
    </>
  );
}
