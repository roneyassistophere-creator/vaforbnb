import Link from "next/link";
import { cn } from "@/lib/cn";
import { rulesHubHref, sheetTabKinds, type SheetBlock, type SheetCompare, type SheetTab } from "@/lib/resources/types";
import type { IntervalRow } from "@/lib/tools/certificates/intervals";
import { GuideTable, KeyTakeaways, Tick } from "./GuideArticle";
import { QuickMonthCheck } from "./QuickMonthCheck";

/**
 * Reusable spreadsheet blocks: "Works in" chips, the Tab tour (one card per
 * workbook tab with its screenshot), How to use it, How the numbers work and
 * the "what it does" list. Every word comes from the resource's admin record.
 */

export type TabImage = { src: string; width: number; height: number };

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
    {children}
  </h2>
);

/** The spreadsheet apps the workbook was tested in. */
export function WorksIn({ apps, label = "Works in:" }: { apps: string[]; label?: string }) {
  if (!apps.length) return null;
  return (
    <p className="m-0 mt-4 flex flex-wrap items-center gap-2 text-[14px] font-bold text-body" data-works-in>
      <span>{label}</span>
      {apps.map((a) => (
        <span key={a} className="inline-flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1 text-[13.5px] text-ink" data-works-in-app={a}>
          <Tick />
          {a}
        </span>
      ))}
    </p>
  );
}

const chip: Record<SheetTab["kind"], string> = { read: "bg-sand text-ink", fill: "bg-amber-50 text-ink", auto: "bg-green-50 text-green", edit: "border border-sand-line bg-white text-ink" };

/** One card per tab: a grid on desktop, a sideways-scrolling row on phones (inside its own box). */
export function TabTour({ tabs, images }: { tabs: SheetTab[]; images: Record<string, TabImage> }) {
  return (
    <section aria-labelledby="tab-tour" data-tab-tour>
      <H2 id="tab-tour">Tab tour</H2>
      <div className={cn("relative flex snap-x gap-3 overflow-x-auto pb-3 md:grid md:grid-cols-2", tabs.length % 3 === 0 && tabs.length % 4 !== 0 ? "lg:grid-cols-3" : "lg:grid-cols-4")} data-scroll-box tabIndex={0} role="region" aria-label="Workbook tabs, scroll sideways on small screens">
        {tabs.map((t, i) => {
          const img = images[t.image];
          return (
            <article key={t.name} className="relative flex w-[78%] max-w-[300px] flex-none snap-start flex-col overflow-hidden rounded-[16px] border border-sand-line bg-white md:w-auto md:max-w-none" data-tab-card={t.name}>
              {img && (
                <div className="aspect-[16/10] overflow-hidden border-b border-sand-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- fixed size, lazy */}
                  <img src={img.src} width={img.width} height={img.height} alt={`${t.name} tab screenshot`} loading="lazy" decoding="async" className="block h-auto w-full object-cover object-top" />
                </div>
              )}
              <div className="grid gap-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[16px] font-extrabold">
                    <span className="text-muted">{i + 1}.</span> {t.name}
                  </h3>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-extrabold", chip[t.kind])} data-tab-kind={t.kind}>
                    {sheetTabKinds[t.kind]}
                  </span>
                </div>
                <p className="m-0 text-[14px] leading-[1.5] text-body">
                  <span className="sr-only">What it’s for: </span>
                  {t.job}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function SheetSteps({ steps }: { steps: string[] }) {
  return (
    <section aria-labelledby="how" data-section="how">
      <H2 id="how">How to use it</H2>
      <ol className="m-0 grid gap-3 p-0" data-steps>
        {steps.map((x, i) => (
          <li key={x} className="flex list-none gap-3 text-[15.5px] leading-[1.55]" data-step>
            <span className="flex size-8 flex-none items-center justify-center rounded-full bg-green text-[14px] font-extrabold text-white">{i + 1}</span>
            <span className="pt-1">{x}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** "Log or reminders? Use both": which one to use, as a table. */
export function SheetCompareBlock({ compare }: { compare: SheetCompare }) {
  return (
    <section aria-labelledby="compare" data-section="compare">
      <H2 id="compare">{compare.title}</H2>
      <GuideTable columns={compare.columns} rows={compare.rows} kind="compare" />
      {compare.note && <p className="m-0 mt-3 text-[15px] leading-[1.55] text-body">{compare.note}</p>}
    </section>
  );
}

/** The usual intervals, read from the stored figures (shared with the Certificate reminders tool). */
export function IntervalsTable({ rows }: { rows: IntervalRow[] }) {
  return (
    <section aria-labelledby="intervals" data-section="intervals">
      <H2 id="intervals">Usual intervals</H2>
      <p className="m-0 mb-4 text-[15px] leading-[1.55] text-body">The starting points the sheet uses when you don’t enter your own interval or a due date. Always follow the date on your certificate if it differs.</p>
      <div className="max-w-full overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box tabIndex={0} role="region" aria-label="Usual intervals">
        <table className="w-full min-w-[680px] border-collapse text-left text-[14.5px]" data-intervals-table>
          <thead>
            <tr className="bg-sand text-[13px]">
              {["Item", "Usual interval", "Basis", "Rules Hub"].map((c) => (
                <th key={c} scope="col" className="px-4 py-2.5 font-extrabold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.item} className="border-t border-sand-line align-top" data-interval-row={r.item}>
                <th scope="row" className="w-[24%] px-4 py-3 font-bold">
                  {r.item}
                </th>
                <td className={cn("w-[16%] px-4 py-3 leading-[1.55]", r.months ? "font-bold text-ink" : "text-body")} data-interval={r.months ?? ""}>
                  {r.interval}
                </td>
                <td className="px-4 py-3 leading-[1.55] text-body">{r.basis}</td>
                <td className="w-[14%] px-4 py-3">
                  {r.anchor ? (
                    <Link href={rulesHubHref(r.anchor)} className="font-bold text-brand" data-interval-rules={r.anchor}>
                      #{r.anchor}
                      <span className="sr-only"> (UK Rules Hub card for {r.item})</span>
                    </Link>
                  ) : (
                    <span className="text-muted">–</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** The spreadsheet page: key takeaways, compare, Quick month check, tab tour, intervals, steps, the numbers, what it does. */
export function SheetArticle({ sheet, images, today, downloadHref, intervals = [] }: { sheet: SheetBlock; images: Record<string, TabImage>; today: string; downloadHref: string | null; intervals?: IntervalRow[] }) {
  return (
    <div className="wrap grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-12 pt-12" data-sheet-article>
      {sheet.takeaways.length > 0 && <KeyTakeaways items={sheet.takeaways} />}
      {sheet.compare && <SheetCompareBlock compare={sheet.compare} />}
      {sheet.quickCheck && <QuickMonthCheck today={today} downloadHref={downloadHref} />}
      {sheet.tabs.length > 0 && <TabTour tabs={sheet.tabs} images={images} />}
      {sheet.intervals && intervals.length > 0 && <IntervalsTable rows={intervals} />}
      {sheet.steps.length > 0 && <SheetSteps steps={sheet.steps} />}
      {sheet.numbers.length > 0 && (
        <section aria-labelledby="numbers" data-section="numbers">
          <H2 id="numbers">How the numbers work</H2>
          <GuideTable columns={["Measure", "How it’s worked out", "Example"]} rows={sheet.numbers} kind="numbers" />
          {sheet.numbersNote && <p className="m-0 mt-3 text-[14px] text-muted" data-numbers-note>{sheet.numbersNote}</p>}
        </section>
      )}
      {sheet.extras.length > 0 && (
        <section aria-labelledby="extras" data-section="extras">
          <H2 id="extras">{sheet.extrasTitle || "What it does"}</H2>
          <ul className="m-0 grid gap-2 p-0 sm:grid-cols-2">
            {sheet.extras.map((t) => (
              <li key={t} className="flex list-none gap-2 rounded-[12px] border border-green-100 bg-green-50 px-4 py-3 text-[15px] leading-[1.5]" data-extra>
                <Tick />
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
