import Link from "next/link";
import { InfoBadge } from "@/components/tools/Badges";
import { HostingProvider, KitBadge } from "@/components/tools/hosting-time/Context";
import { HostingSection } from "@/components/tools/hosting-time/HostingSection";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { routes } from "@/config/navigation";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { copy } from "@/content/tools/hostingTimeCopy";
import { getFigures } from "@/lib/server/figures";
import { formatDate } from "@/lib/tools/figures";
import { readContent, UNIT_LABEL } from "@/lib/tools/hosting-time";
import { faq, hero, howItWorks, limits, related } from "./content";
import { seo } from "./seo";

async function HowItWorks() {
  const c = readContent(await getFigures());
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {howItWorks(c).map((s) => (
          <div key={s.id} className="grid content-start gap-2 rounded-[18px] border border-line p-5" data-how={s.id}>
            <h3 className="m-0 text-lg font-extrabold">{s.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-ink-copy">{s.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm" data-assumptions-table>
          <caption className="mb-2 text-left text-lg font-extrabold">Our starting assumptions</caption>
          <thead className="text-[12px] text-muted uppercase">
            <tr>
              <th className="py-1.5 text-left">Task</th>
              <th className="py-1.5 pl-3 text-left">Default</th>
              <th className="py-1.5 pl-3 text-left">Could be handed over</th>
              <th className="py-1.5 pl-3 text-left" />
            </tr>
          </thead>
          <tbody>
            {c.tasks.map((t) => (
              <tr key={t.id} className="border-t border-line">
                <th scope="row" className="py-1.5 text-left font-normal">{t.label}</th>
                <td className="py-1.5 pl-3 whitespace-nowrap">
                  {t.kind === "minutes" ? `${t.a} min` : t.kind === "hours" ? `${t.a} h` : t.kind === "count" ? `${t.a} × ${t.b} min` : `${t.a} min + 2 × ${t.b} min`} {UNIT_LABEL[t.unit]}
                </td>
                <td className="py-1.5 pl-3">{Math.round(t.share * 100)}%</td>
                <td className="py-1.5 pl-3">
                  <span className="rounded-md bg-[#F0ECF8] px-1.5 py-[2px] text-[11px] font-extrabold tracking-[0.6px] text-[#5B3FA0]">ASSUMPTION</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">
        National Living Wage comparison: {`£${c.wage.rate.toFixed(2)}`} an hour from {formatDate(c.wage.from)} (GOV.UK).
      </p>
    </>
  );
}

async function Changelog() {
  const c = readContent(await getFigures());
  return (
    <p className="m-0 text-sm leading-[1.6] text-ink-copy" data-model-version>
      <time dateTime={c.model.versionDate} className="font-bold text-ink">
        {formatDate(c.model.versionDate)}
      </time>{" "}
      · Version {c.model.version}: Quick and Detailed modes, out-of-hours interruptions, portfolio with shared admin, value of time, effective hourly earnings, hand it over and tips.
    </p>
  );
}

export default function HostingPage() {
  const relatedTools = related.ids.map(toolById).filter((t) => !!t);
  return (
    <HostingProvider>
      <section className="border-b border-line bg-white">
        <div className="wrap pt-10 pb-10 md:pt-12">
          <Breadcrumbs seo={seo} separator="›" />
          <h1 className="m-0 mt-5 mb-4 max-w-[900px] text-[34px] leading-[1.08] font-extrabold tracking-[-1.6px] md:text-[52px]">
            How many hours does my listing <span className="text-[#5B3FA0]">really take?</span>
          </h1>
          <p className="m-0 max-w-[820px] text-[17px] leading-[1.65] text-ink-copy md:text-lg">{hero.shortAnswer}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <InfoBadge dot="#5B3FA0">Save time</InfoBadge>
            <InfoBadge dot="#14212B">All UK</InfoBadge>
            <KitBadge />
          </div>
          <p className="m-0 mt-3 inline-flex rounded-full bg-[#F0ECF8] px-3 py-1.5 text-[13px] font-bold text-[#5B3FA0]" data-assumptions-chip>
            {copy.assumptionsChip}
          </p>
          <p className="m-0 mt-4 flex items-center gap-2 text-sm font-semibold text-ink-copy">
            <span aria-hidden="true">🔒</span>
            {hero.privacy}
          </p>
        </div>
      </section>

      <section className="pt-8 pb-14 md:pt-10">
        <div className="wrap">
          <HostingSection />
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
          <h2 className="h2 mb-5">Questions about hosting time</h2>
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
    </HostingProvider>
  );
}
