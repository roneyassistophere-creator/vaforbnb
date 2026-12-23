import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Tick } from "@/components/ui/Marks";
import { MailtoForm } from "@/components/ui/MailtoForm";
import { SectionHead } from "@/components/ui/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import { ComplianceChecklist } from "./_components/ComplianceChecklist";
import { RulesExplorer } from "./_components/RulesExplorer";
import { SourcesList } from "./_components/SourcesList";
import { changelog, faq, heroNations, heroSummary, myths, quickGrid, timeline } from "./content";
import { seo } from "./seo";

const NATION_COLS = ["England", "Scotland", "Wales", "N. Ireland"];

export default function UkRulesPage() {
  return (
    <>
      {/* HERO */}
      <section className="pt-8 pb-20 md:pb-28">
        <div className="wrap">
          <Breadcrumbs seo={seo} className="mb-12 md:mb-16" />
          <div className="mx-auto max-w-[920px] text-center">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-grey-50 px-4 py-2 text-[13px] font-semibold text-grey-700">
              <span className="size-2 rounded-full bg-pink" aria-hidden="true" />
              Rules last checked: {brand.content.rulesLastChecked}
            </p>
            <h1 className="ui-h1 text-[clamp(40px,5.4vw,72px)]">
              UK short-let rules, <span className="ui-accent">in one place.</span>
            </h1>
            <p className="ui-lead mx-auto mt-7 max-w-[780px] text-left md:text-center">
              {heroSummary.map((part, i) =>
                typeof part === "string" ? part : (
                  <strong key={i} className="font-semibold text-navy">
                    {part.b}
                  </strong>
                ),
              )}
            </p>
            <p className="mt-12 mb-4 text-[15px] font-semibold text-navy">Where is your property?</p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {heroNations.map((n) => (
                <a
                  key={n.key}
                  href={`#nation-${n.key}`}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-grey-50 pr-5 pl-3 text-[15px] font-semibold text-navy no-underline transition-colors hover:bg-grey-100 hover:text-navy"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG flags */}
                  <img src={n.flag} alt="" width={27} height={18} className="h-[18px] w-[27px] rounded-[3px] object-cover ring-1 ring-grey-200" />
                  {n.t}
                </a>
              ))}
            </div>
            <p className="mx-auto mt-8 mb-0 max-w-[640px] text-[13px] leading-[1.6] text-grey-500">
              General information, checked against official sources. Not legal or tax advice. Councils can add their own
              conditions, so check with your council, a solicitor or an accountant before making decisions.
            </p>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="ui-section ui-grey" id="changing">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">What’s changing</p>
            <h2 className="ui-h2">
              2026–2028 <span className="ui-accent">timeline</span>
            </h2>
            <p className="ui-lead mt-5">The dates hosts need to plan for. Updated whenever a date is confirmed.</p>
          </div>
          <ol className="m-0 list-none overflow-hidden rounded-[24px] bg-white p-0">
            {timeline.map((t) => (
              <li
                key={t.d + t.t}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 gap-y-1.5 border-b border-grey-100 px-6 py-4 last:border-b-0 md:grid-cols-[150px_minmax(0,1fr)_auto]"
              >
                <span className="col-span-2 flex items-center gap-2 text-[14px] font-semibold text-navy md:col-span-1">
                  {t.d}
                  {t.live && <span className="rounded-full bg-pink px-2 py-0.5 text-[11px] font-semibold text-navy">Live</span>}
                </span>
                <span className="text-[15px] leading-normal text-grey-700">{t.t}</span>
                <span className="rounded-full bg-grey-100 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-navy">{t.w}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* QUICK CHECK */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="Quick check">
            The big rules <span className="ui-accent">by nation</span>
          </SectionHead>
          <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-grey-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-[14px]">
                <thead>
                  <tr className="bg-grey-50">
                    <th className="w-[26%] px-6 py-4 text-left text-[13px] font-semibold text-grey-500">Rule</th>
                    {NATION_COLS.map((c) => (
                      <th key={c} className="px-5 py-4 text-left text-[15px] font-semibold text-navy">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {quickGrid.map((r) => (
                    <tr key={r.k} className="border-t border-grey-100">
                      <th scope="row" className="px-6 py-4 text-left font-semibold text-navy">
                        {r.k}
                      </th>
                      {r.v.map((c, i) => (
                        <td key={i} className={cn("px-5 py-4 leading-[1.45]", c.tone ? "font-semibold text-navy" : "text-grey-700")}>
                          <span className="flex items-start gap-2">
                            {c.tone === "yes" && <Tick size={16} className="mt-px" />}
                            {c.tone === "alert" && <span className="mt-[7px] size-2 flex-none rounded-full bg-pink" aria-hidden="true" />}
                            {c.t}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-4 mb-0 text-[13px] text-grey-500">
            Pink dot: needed now. Northern Ireland fire and gas duties follow NI fire and gas safety law.
          </p>
        </div>
      </section>

      {/* RULES */}
      <section className="ui-section ui-grey scroll-mt-4" id="rules">
        <div className="wrap">
          <RulesExplorer />
        </div>
      </section>

      {/* MYTHS */}
      <section className="ui-section">
        <div className="wrap">
          <SectionHead eyebrow="Myth check">
            What hosts hear, <span className="ui-accent">and the truth</span>
          </SectionHead>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {myths.map((m) => (
              <div key={m.h} className="ui-card p-7 md:p-8">
                <p className="m-0 mb-3 text-[15px] text-grey-500 line-through decoration-pink decoration-2">
                  <span className="sr-only-label">Myth: </span>
                  {m.h}
                </p>
                <p className="m-0 text-[17px] leading-[1.55] font-semibold tracking-[-0.01em] text-navy">
                  <span className="sr-only-label">Truth: </span>
                  {m.t}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHECKLIST */}
      <section className="ui-section ui-grey" id="checklist">
        <div className="wrap">
          <ComplianceChecklist />
        </div>
      </section>

      {/* HELP + ALERTS */}
      <section className="ui-section" id="alerts">
        <div className="wrap">
          <div className="ui-dark grid grid-cols-1 items-center gap-12 rounded-[36px] p-8 md:p-14 lg:grid-cols-2 lg:p-16">
            <div>
              <p className="ui-eyebrow !text-grey-400">Stay up to date</p>
              <h2 className="ui-h2 text-white">
                Get told when <span className="ui-accent">a rule changes.</span>
              </h2>
              <p className="ui-lead mt-5 !text-grey-400">One short email when something changes for UK hosts. No spam.</p>
              <MailtoForm
                ariaLabel="Rule change alerts"
                subject="Subscribe: UK short-let rule alerts"
                className="mt-8 flex flex-wrap items-end gap-2.5"
                labelClassName="flex-[1_1_240px]"
                hideLabels
                fieldClassName="field !min-h-[50px] !rounded-full !border-white/15 !bg-white/10 !px-5 text-white placeholder:text-grey-400"
                fields={[{ name: "email", label: "Email address", type: "email", required: true, placeholder: "you@example.com" }]}
                submitLabel="Get alerts"
                submitClassName="ui-btn ui-btn-pink"
              />
            </div>
            <div className="lg:border-l lg:border-white/10 lg:pl-12">
              <p className="m-0 mb-4 text-[21px] font-semibold tracking-[-0.02em] text-white">How {brand.name} helps</p>
              <p className="m-0 mb-8 text-[16px] leading-[1.7] text-grey-400">
                We don’t give legal advice, but our team keeps compliance on track day to day: certificate renewal dates,
                guest details at check-in, gas and electrical checks with your trades, letting-day records for business
                rates, and prices that show all fees. {brand.hours.label}.
              </p>
              <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-light">
                Book a 20-minute call
              </SmartLink>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ui-section ui-grey">
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+2rem)]">
            <p className="ui-eyebrow">FAQ</p>
            <h2 className="ui-h2">
              Frequently asked <span className="ui-accent">questions</span>
            </h2>
          </div>
          <Faq items={faq} variant="home" />
        </div>
      </section>

      {/* CHANGELOG + SOURCES */}
      <section className="ui-section">
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <p className="ui-eyebrow">Changelog</p>
            {changelog.map((c) => (
              <div key={c.d} className="border-b border-grey-200 py-4">
                <p className="m-0 mb-1 text-[13px] font-semibold text-grey-500">{c.d}</p>
                <p className="m-0 text-[15px] leading-[1.55] text-navy">{c.t}</p>
              </div>
            ))}
            <p className="mt-5 mb-0 text-[14px] leading-[1.6] text-grey-500">
              Reviewed by {brand.team.founder.name}, {brand.team.founder.role}, {brand.name}. Rules re-checked every month.
            </p>
          </div>
          <SourcesList />
        </div>
      </section>
    </>
  );
}
