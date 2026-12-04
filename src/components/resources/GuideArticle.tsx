import Link from "next/link";
import { dayMonthYear } from "@/lib/resources/logic";
import { linksFor, ruleFor, summaryLine, templatesFor, type SharedTemplates } from "@/lib/resources/guide";
import { findCard } from "@/lib/resources/rulesLink";
import { serviceById, serviceHref } from "@/content/services";
import { DoneButton, GuideProgress, ProgressCount } from "./GuideProgress";
import type { GuideBlock, GuideItem } from "@/lib/resources/types";
import { SharedTemplateCards } from "./TemplatesSection";

/**
 * Reusable guide blocks: Contents (sticky on desktop, collapsible on phones),
 * Key takeaways, Step, Compare, Problem → fix, Do / Don't, Plan it, checklists,
 * callouts, tips, a Rules Hub card and shared template cards. Every word comes
 * from the resource's admin record (or, for shared parts, their own source).
 */

export const Tick = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-5 flex-none text-green">
    <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.15" />
    <path d="M5.5 10.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-5 flex-none text-brand">
    <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.15" />
    <path d="M6.5 6.5l7 7M13.5 6.5l-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export function Contents({ guide, id }: { guide: GuideBlock; id: string }) {
  return (
    <ol className="m-0 grid gap-1 p-0" aria-labelledby={id}>
      {guide.sections.map((s, i) => (
        <li key={s.id} className="list-none">
          <a href={`#${s.id}`} className="flex min-h-10 gap-2 rounded-[10px] px-2 py-1.5 text-[14.5px] leading-[1.4] font-semibold text-ink no-underline hover:bg-sand" data-contents-link={s.id}>
            <span className="w-5 flex-none text-right text-muted">{i + 1}.</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function KeyTakeaways({ items }: { items: string[] }) {
  return (
    <section aria-labelledby="takeaways" className="rounded-[20px] bg-violet-50 px-5 py-5 md:px-6" data-key-takeaways>
      <h2 id="takeaways" className="m-0 mb-3 text-[20px] font-extrabold tracking-[-0.3px]">
        Key takeaways
      </h2>
      <ul className="m-0 grid gap-2 p-0">
        {items.map((t) => (
          <li key={t} className="flex list-none gap-3 text-[15.5px] leading-[1.55]">
            <span aria-hidden="true" className="mt-2.5 size-2 flex-none rounded-full bg-violet" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Steps({ items }: { items: { title: string; text?: string; tip?: string }[] }) {
  return (
    <ol className="m-0 grid gap-3 p-0" data-steps>
      {items.map((s, i) => (
        <li key={s.title} className="flex list-none gap-3" data-step>
          <span className="flex size-8 flex-none items-center justify-center rounded-full bg-violet text-[14px] font-extrabold text-white">{i + 1}</span>
          <div className="grid gap-1 pt-1">
            <p className="m-0 text-[15.5px] leading-[1.55] font-semibold text-ink">{s.title}</p>
            {s.text && <p className="m-0 text-[15px] leading-[1.6] text-body">{s.text}</p>}
            {s.tip && <p className="m-0 text-[14px] text-body"><strong className="text-ink">Tip:</strong> {s.tip}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A table that scrolls sideways inside its own box on phones (the page never does). */
export function GuideTable({ columns, rows, kind }: { columns: string[]; rows: string[][]; kind: "compare" | "problems" | "numbers" }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box data-guide-table={kind} tabIndex={0} role="region" aria-label={kind === "compare" ? "Comparison table" : kind === "numbers" ? "How the numbers work" : "Problems and fixes"}>
      <table className="w-full min-w-[640px] border-collapse text-left text-[14.5px]">
        <thead>
          <tr className="bg-sand text-[13px]">
            {columns.map((c) => (
              <th key={c} scope="col" className="px-4 py-2.5 font-extrabold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-sand-line align-top">
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="w-[22%] px-4 py-3 font-bold">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="px-4 py-3 leading-[1.55] text-body">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DoDont({ dos, donts }: { dos: string[]; donts: string[] }) {
  const col = (label: string, list: string[], good: boolean) => (
    <div className={`rounded-[16px] border p-4 ${good ? "border-green-100 bg-green-50" : "border-coral-100 bg-coral-50"}`} data-dodont={good ? "do" : "dont"}>
      <h3 className="m-0 mb-2 flex items-center gap-2 text-[16px] font-extrabold">
        {good ? <Tick /> : <Cross />}
        {label}
      </h3>
      <ul className="m-0 grid gap-2 p-0">
        {list.map((t) => (
          <li key={t} className="flex list-none gap-2 text-[15px] leading-[1.5]">
            {good ? <Tick /> : <Cross />}
            <span>
              <span className="sr-only">{label}: </span>
              {t}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {col("Do", dos, true)}
      {col("Don’t", donts, false)}
    </div>
  );
}

export function PlanIt({ fields }: { fields: string[] }) {
  return (
    <div className="rounded-[16px] border-2 border-dashed border-sand-border bg-white p-4" data-plan-it>
      <h3 className="m-0 mb-1 text-[16px] font-extrabold">Plan it</h3>
      <p className="m-0 mb-3 text-[13.5px] text-muted">Fill these in on the PDF workbook or the editable “My check-in plan”.</p>
      <dl className="m-0 grid gap-2 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f} className="grid gap-1">
            <dt className="text-[14px] font-bold">{f}</dt>
            <dd className="m-0 h-7 border-b border-sand-border" aria-hidden="true" />
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Checklist({ title, items, numbered }: { title?: string; items: string[]; numbered?: boolean }) {
  return (
    <div data-guide-checklist={numbered ? "numbered" : "ticks"}>
      {title && <h3 className="m-0 mb-3 text-[17px] font-extrabold">{title}</h3>}
      <ul className="m-0 grid gap-2 p-0">
        {items.map((t, i) => (
          <li key={t} className="flex list-none gap-3 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.5]">
            {numbered ? <span className="flex size-6 flex-none items-center justify-center rounded-full bg-ink text-[12.5px] font-extrabold text-white">{i + 1}</span> : <span aria-hidden="true" className="mt-0.5 size-5 flex-none rounded-[4px] border-2 border-ink" />}
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RuleCard({ item, checked }: { item: GuideItem; checked: string | null }) {
  const card = ruleFor(item);
  if (!card) return null;
  return (
    <div className="rounded-[18px] border border-sand-line bg-white p-5" data-rule-card={item.resource}>
      <p className="m-0 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="rounded-full bg-ink px-2.5 py-1 font-extrabold text-white" data-rule-status>
          {card.status}
        </span>
        <span className="font-semibold text-muted">{card.where}</span>
      </p>
      <p className="m-0 mt-3 text-[16px] font-extrabold">{card.q}</p>
      <p className="m-0 mt-2 text-[15px] leading-[1.6] text-body" data-rule-answer>
        {card.a}
      </p>
      <h4 className="m-0 mt-3 text-[14px] font-extrabold">What to do</h4>
      <ul className="m-0 mt-1 grid gap-1 pl-5" data-rule-todo>
        {card.todo.map((t) => (
          <li key={t} className="text-[15px] leading-[1.55]">
            {t}
          </li>
        ))}
      </ul>
      <p className="m-0 mt-3 text-[13px] text-muted">
        Source: {card.src}
        {checked && (
          <>
            {" "}
            · <span data-rule-checked>Last checked {dayMonthYear(checked)}</span>
          </>
        )}{" "}
        ·{" "}
        <Link href={`/uk-short-let-rules#${card.anchor}`} className="font-bold text-brand">
          See it on the UK Rules Hub
        </Link>
      </p>
    </div>
  );
}

/** "Your tools for this step": chips that link once live, plain text with "(coming soon)" until then. */
function ToolChips({ item, published }: { item: GuideItem; published: ReadonlySet<string> }) {
  return (
    <div className="rounded-[16px] border border-sand-line bg-white p-4" data-tool-chips>
      <h3 className="m-0 mb-2 text-[15px] font-extrabold">{item.title || "Your tools for this step"}</h3>
      <ul className="m-0 flex flex-wrap gap-2 p-0">
        {linksFor(item, published).map((l) => (
          <li key={l.ref} className="list-none">
            {l.href ? (
              <Link href={l.href} className="inline-flex min-h-10 items-center rounded-full border border-violet-100 bg-violet-25 px-3.5 text-[14px] font-bold text-violet no-underline hover:bg-violet-50" data-chip={l.ref}>
                {l.label}
                <span className="sr-only"> ({l.kind})</span>
              </Link>
            ) : (
              <span className="inline-flex min-h-10 items-center rounded-full border border-sand-line bg-sand px-3.5 text-[14px] font-semibold text-muted" data-chip={l.ref} data-coming-soon>
                {l.label} (coming soon)
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RulesLine({ item }: { item: GuideItem }) {
  const cards = item.refs.map((a) => findCard(a)).filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]" data-rules-line>
      <strong>{item.title || "Rules to check"}:</strong>
      {cards.map((c, i) => (
        <span key={c.anchor}>
          <Link href={`/uk-short-let-rules#${c.anchor}`} className="font-semibold text-brand" data-rule-link={c.anchor}>
            {c.q}
          </Link>
          {i < cards.length - 1 ? " ·" : ""}
        </span>
      ))}
    </p>
  );
}

function RuleCards({ item, checked }: { item: GuideItem; checked: string | null }) {
  const cards = item.refs.map((a) => findCard(a)).filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <ul className="m-0 grid gap-2 p-0" data-rule-cards>
      {cards.map((c) => (
        <li key={c.anchor} className="list-none rounded-[14px] border border-sand-line bg-white px-4 py-3" data-rule-summary={c.anchor}>
          <p className="m-0 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="rounded-full bg-ink px-2.5 py-0.5 font-extrabold text-white" data-rule-status>
              {c.status}
            </span>
            <span className="font-semibold text-muted">{c.where}</span>
          </p>
          <p className="m-0 mt-1.5 text-[15px] font-bold">
            <Link href={`/uk-short-let-rules#${c.anchor}`} className="text-ink">
              {c.q}
            </Link>
          </p>
          <p className="m-0 mt-1 text-[14.5px] leading-[1.55] text-body" data-rule-line>
            {summaryLine(c)}
          </p>
          {checked && <p className="m-0 mt-1 text-[12.5px] text-muted">Checked {dayMonthYear(checked)}</p>}
        </li>
      ))}
    </ul>
  );
}

function ServiceLine({ item }: { item: GuideItem }) {
  const list = item.refs.map((id) => serviceById(id)).filter((s): s is NonNullable<typeof s> => !!s);
  return (
    <p className="m-0 text-[13.5px] text-muted" data-done-for-you>
      Done for you:{" "}
      {list.map((s, i) => (
        <span key={s.id}>
          <Link href={serviceHref(s.id)} className="font-semibold text-muted underline">
            {s.name}
          </Link>
          {i < list.length - 1 ? " · " : ""}
        </span>
      ))}
    </p>
  );
}

function Block({ item, shared, checked, published }: { item: GuideItem; shared: SharedTemplates; checked: string | null; published: ReadonlySet<string> }) {
  switch (item.k) {
    case "text":
      return <p className="m-0 text-[16px] leading-[1.7] text-body">{item.text}</p>;
    case "steps":
      return <Steps items={item.items.map((t) => ({ title: t }))} />;
    case "tip":
      return (
        <p className="m-0 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.6]" data-guide-tip>
          <strong>Tip:</strong> {item.text}
          {item.href && (
            <>
              {" "}
              <Link href={item.href} className="font-bold text-brand">
                {item.label} →
              </Link>
            </>
          )}
        </p>
      );
    case "compare":
    case "problems":
      return <GuideTable columns={item.columns} rows={item.rows} kind={item.k} />;
    case "dodont":
      return <DoDont dos={item.items} donts={item.extra} />;
    case "plan":
      return <PlanIt fields={item.items} />;
    case "checklist":
      return <Checklist title={item.title} items={item.items} numbered={item.numbered} />;
    case "callout":
      if (item.items.length)
        return (
          <div className="rounded-[18px] bg-violet-50 px-5 py-5" data-guide-callout data-next-steps>
            {item.title && <h3 className="m-0 mb-3 text-[19px] font-extrabold">{item.title}</h3>}
            <ol className="m-0 grid gap-2 p-0">
              {item.items.map((t, i) => (
                <li key={t} className="flex list-none gap-3 text-[15.5px] leading-[1.5] font-semibold">
                  <span className="flex size-7 flex-none items-center justify-center rounded-full bg-violet text-[13px] font-extrabold text-white">{i + 1}</span>
                  <span className="pt-0.5">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        );
      return (
        <div className="rounded-[16px] bg-violet-50 px-5 py-4 text-[15.5px] leading-[1.6] font-semibold" data-guide-callout>
          <p className="m-0">{item.text}</p>
          {item.href && (
            <a href={item.href} className="mt-2 inline-block text-[14px] font-bold text-brand" rel="noopener noreferrer" target="_blank">
              {item.label} ↗
            </a>
          )}
        </div>
      );
    case "list":
      return (
        <div data-guide-list>
          {item.title && <h3 className="m-0 mb-2 text-[18px] font-extrabold">{item.title}</h3>}
          <ul className="m-0 grid gap-1.5 pl-5">
            {item.items.map((t) => (
              <li key={t} className="text-[15.5px] leading-[1.6] text-body">
                {t}
              </li>
            ))}
          </ul>
        </div>
      );
    case "links":
      return <ToolChips item={item} published={published} />;
    case "rules":
      return <RulesLine item={item} />;
    case "rulecards":
      return <RuleCards item={item} checked={checked} />;
    case "service":
      return <ServiceLine item={item} />;
    case "templates": {
      const messages = templatesFor(item, shared);
      return messages.length ? <SharedTemplateCards messages={messages} link={item.href ? { label: item.label, href: item.href } : null} /> : null;
    }
    case "rule":
      return <RuleCard item={item} checked={checked} />;
    case "link":
      return (
        <Link href={item.href} className="text-[15px] font-bold text-brand" data-guide-link>
          {item.label} →
        </Link>
      );
  }
}

/** "Your journey": the sections as numbered steps (across on desktop, down on phones), each jumping to its section. */
function Journey({ guide }: { guide: GuideBlock }) {
  return (
    <nav aria-labelledby="journey-h" data-journey>
      <h2 id="journey-h" className="m-0 mb-3 text-[20px] font-extrabold">
        Your journey
      </h2>
      <ol className="m-0 grid gap-2 p-0 md:grid-cols-5">
        {guide.sections.map((s, i) => (
          <li key={s.id} className="list-none">
            <a href={`#${s.id}`} className="flex h-full min-h-11 items-start gap-2 rounded-[14px] border border-sand-line bg-white px-3 py-2.5 text-[13.5px] leading-[1.35] font-bold text-ink no-underline hover:border-violet" data-journey-step={s.id}>
              <span className="flex size-6 flex-none items-center justify-center rounded-full bg-violet text-[12px] font-extrabold text-white">{i + 1}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The guide article: key takeaways, contents and numbered sections. */
export function GuideArticle({ guide, shared, rulesLastChecked, published = new Set(), slug = "" }: { guide: GuideBlock; shared: SharedTemplates; rulesLastChecked: string | null; published?: ReadonlySet<string>; slug?: string }) {
  const unit = guide.unit || "section";
  const body = (
    <div className="wrap grid gap-10 pt-12 lg:grid-cols-[250px_minmax(0,1fr)]" data-guide>
      <aside className="hidden lg:block" aria-label="Contents">
        <nav className="sticky top-6 rounded-[18px] border border-sand-line bg-white p-3" data-contents="desktop">
          <h2 id="contents-desktop" className="m-0 mb-2 px-2 text-[15px] font-extrabold">
            Contents
          </h2>
          <Contents guide={guide} id="contents-desktop" />
        </nav>
      </aside>
      <article className="grid max-w-[780px] min-w-0 gap-12">
        <KeyTakeaways items={guide.takeaways} />
        {guide.journey && <Journey guide={guide} />}
        {guide.progress && <ProgressCount />}
        <details className="rounded-[16px] border border-sand-line bg-white lg:hidden" data-contents="mobile">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between px-4 text-[16px] font-extrabold [&::-webkit-details-marker]:hidden">
            <span id="contents-mobile">Contents</span>
            <span aria-hidden="true" className="text-muted">
              ▾
            </span>
          </summary>
          <div className="border-t border-sand-line p-2">
            <Contents guide={guide} id="contents-mobile" />
          </div>
        </details>
        {guide.sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="grid scroll-mt-24 gap-5" data-guide-section={s.id}>
            <div className="grid gap-1.5">
              {guide.unit === "chapter" && <p className="m-0 text-[13px] font-extrabold tracking-[0.6px] text-violet uppercase">Chapter {i + 1}</p>}
              <h2 id={`${s.id}-h`} className="m-0 flex gap-3 text-[26px] leading-[1.2] font-extrabold tracking-[-0.5px]">
                {guide.unit !== "chapter" && <span className="text-violet">{i + 1}.</span>}
                {s.title}
              </h2>
              {s.lead && (
                <p className="m-0 text-[16px] font-semibold text-body" data-lead>
                  <span className="text-ink">What you’ll do:</span> {s.lead}
                </p>
              )}
            </div>
            {s.items.map((it, j) => (
              <Block key={j} item={it} shared={shared} checked={rulesLastChecked} published={published} />
            ))}
            {guide.progress && <DoneButton id={s.id} />}
          </section>
        ))}
      </article>
    </div>
  );
  return guide.progress ? (
    <GuideProgress storageKey={`vaforbnb:guide:${slug}:done:v1`} ids={guide.sections.map((x) => x.id)} unit={unit}>
      {body}
    </GuideProgress>
  ) : (
    body
  );
}
