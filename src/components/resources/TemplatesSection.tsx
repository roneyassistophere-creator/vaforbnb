"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { bannerVisible, copyAllText, fillIn, splitPlaceholders } from "@/lib/resources/templates";
import type { TemplateBlock, TemplateExtra, TemplateMessage } from "@/lib/resources/types";

/**
 * Reusable blocks for template resources: "Fill in your details", the send
 * timeline, the copyable template cards, "Copy all", the placeholder guide
 * and the "Before you switch them on" checklist. Nothing typed here is saved
 * or sent anywhere.
 */
const cardId = (m: TemplateMessage) => (m.kind === "message" ? `message-${m.number}` : m.kind === "reply" ? `reply-${m.number}` : m.kind === "section" ? `section-${m.number}` : `version-${m.number}`);

/** A "Nation" choice that fills in placeholders (e.g. the emergency numbers for that nation). */
export type NationChoice = { id: string; label: string; fills: Record<string, string> };

/** Text with placeholders highlighted (tint background, navy text); the visitor's values replace them as they type. */
function Highlighted({ text, values }: { text: string; values: Record<string, string> }) {
  return (
    <>
      {splitPlaceholders(text).map((p, i) => {
        if (!p.placeholder) return <span key={i}>{p.text}</span>;
        const field = p.text.slice(1, -1);
        const v = values[field]?.trim();
        return v ? (
          <span key={i} className="rounded-[3px] bg-green-100 font-semibold text-green shadow-[0_0_0_2px_var(--color-green-100)] [box-decoration-break:clone]" data-filled={field}>
            {v}
          </span>
        ) : (
          <span key={i} className="rounded-[3px] bg-violet-50 font-bold text-ink shadow-[0_0_0_2px_var(--color-violet-50)] [box-decoration-break:clone]" data-placeholder>
            {p.text}
          </span>
        );
      })}
    </>
  );
}

function useCopy(announce: (msg: string) => void) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  return {
    copied,
    copy: async (key: string, text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Older browsers: a hidden text area.
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      setCopied(key);
      announce(label);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 2000);
    },
  };
}

export function TemplatesSection({ block, today, nations = [] }: { block: TemplateBlock; today: string; nations?: NationChoice[] }) {
  const [typed, setValues] = useState<Record<string, string>>(() => Object.fromEntries(block.fillFields.map((f) => [f, ""])));
  const [nation, setNation] = useState("");
  const values = { ...typed, ...(nations.find((n) => n.id === nation)?.fills ?? {}) };
  const [live, setLive] = useState("");
  const [fillOpen, setFillOpen] = useState(false);
  const { copied, copy } = useCopy((m) => {
    setLive("");
    requestAnimationFrame(() => setLive(m));
  });
  useEffect(() => {
    // Open "Fill in your details" on desktop; collapsed on phones.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.matchMedia("(min-width: 768px)").matches) setFillOpen(true);
  }, []);
  const messages = block.messages.filter((m) => m.kind !== "reply");
  const replies = block.messages.filter((m) => m.kind === "reply");
  const timeline = messages.filter((m) => m.kind === "message" && m.timeline).sort((a, b) => a.order - b.order);
  const all = [...messages, ...replies];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12" data-templates>
      <p className="sr-only" role="status" aria-live="polite" data-copy-status>
        {live}
      </p>

      {block.banner && bannerVisible(block.banner, today) && (
        <p className="m-0 rounded-[16px] border-2 border-ink bg-white px-5 py-4 text-[15px] leading-[1.6]" role="note" data-update-banner>
          {block.banner.text}
        </p>
      )}

      {block.fillFields.length > 0 && (
        <details open={fillOpen} onToggle={(e) => setFillOpen((e.target as HTMLDetailsElement).open)} className="rounded-[18px] border border-sand-line bg-white" data-fill-panel>
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-2 px-5 py-3 text-[17px] font-extrabold [&::-webkit-details-marker]:hidden">
            Fill in your details (optional)
            <span className="text-[13px] font-semibold text-muted">Nothing is saved or sent</span>
          </summary>
          <div className="grid gap-3 border-t border-sand-line px-5 py-4">
            <p className="m-0 text-[14px] text-body">Type your details and every message below updates. Copied messages use them too. Clear a field to bring back the placeholder.</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {block.fillFields.map((f) => (
                <label key={f} className="grid gap-1 text-[14px] font-bold">
                  {f}
                  <input className="field min-h-11 font-normal" value={typed[f] ?? ""} onChange={(e) => setValues({ ...typed, [f]: e.target.value })} placeholder={`{${f}}`} data-fill={f} autoComplete="off" />
                </label>
              ))}
              {nations.length > 0 && (
                <label className="grid gap-1 text-[14px] font-bold">
                  Nation
                  <select className="field min-h-11 font-normal" value={nation} onChange={(e) => setNation(e.target.value)} data-fill-nation>
                    <option value="">Choose your nation</option>
                    {nations.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                  <span className="text-[12.5px] font-normal text-muted">Fills in the right emergency numbers.</span>
                </label>
              )}
            </div>
          </div>
        </details>
      )}

      {timeline.length > 0 && (
        <section aria-labelledby="tl" data-timeline>
          <h2 id="tl" className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
            When to send each message
          </h2>
          <ol className="m-0 grid list-none gap-0 p-0 md:grid-flow-col md:auto-cols-fr" data-timeline-steps>
            {timeline.map((m, i) => (
              <li key={m.number} className="relative flex gap-3 pb-4 md:block md:pb-0 md:text-center">
                <span aria-hidden="true" className={cn("absolute top-0 left-[13px] h-full w-[2px] bg-sand-border md:top-[13px] md:left-0 md:h-[2px] md:w-full", i === timeline.length - 1 && "h-[14px] md:w-1/2", i === 0 && "md:left-1/2 md:w-1/2")} />
                <a href={`#${cardId(m)}`} className="relative z-[1] flex min-h-11 gap-3 text-ink no-underline md:flex-col md:items-center md:gap-1.5" data-timeline-step={m.number}>
                  <span className="flex size-7 flex-none items-center justify-center rounded-full bg-violet text-[13px] font-extrabold text-white">{m.number}</span>
                  <span className="grid text-left md:text-center">
                    <span className="text-[13px] font-extrabold">{m.timeline}</span>
                    <span className="text-[12.5px] text-muted">{m.title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <details className="mt-4">
            <summary className="min-h-11 cursor-pointer text-[14px] font-bold text-brand">Show the timeline as a table</summary>
            <div className="overflow-x-auto" data-scroll-box>
              <table className="mt-2 w-full min-w-[480px] border-collapse text-left text-[14px]" data-timeline-table>
                <thead>
                  <tr className="bg-sand">
                    <th scope="col" className="px-3 py-2">Order</th>
                    <th scope="col" className="px-3 py-2">Message</th>
                    <th scope="col" className="px-3 py-2">When to send</th>
                  </tr>
                </thead>
                <tbody>
                  {timeline.map((m, i) => (
                    <tr key={m.number} className="border-t border-sand-line">
                      <td className="px-3 py-2">{i + 1}</td>
                      <td className="px-3 py-2">
                        {m.number}. {m.title}
                      </td>
                      <td className="px-3 py-2">{m.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      )}

      {block.before.map((e) => (
        <Extra key={e.title} e={e} values={values} cards={all} />
      ))}

      <section aria-labelledby="msgs" data-template-cards>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 id="msgs" className="m-0 text-[24px] font-extrabold tracking-[-0.5px]">
            {block.cardsTitle || `The ${messages.length} messages`}
          </h2>
          <button type="button" className="btn btn-ink min-h-11" onClick={() => copy("all", copyAllText(all, values), "All messages copied")} data-copy-all>
            {copied === "all" ? "Copied" : `Copy all ${all.length}`}
          </button>
        </div>
        <div className="grid gap-5">
          {messages.map((m) => (
            <Card key={cardId(m)} m={m} values={values} copied={copied} copy={copy} />
          ))}
        </div>
        {replies.length > 0 && (
          <>
            <h2 className="m-0 mt-12 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">{replies.length === 1 ? "1 ready reply" : `${replies.length} ready replies`}</h2>
            <div className="grid gap-5">
              {replies.map((m) => (
                <Card key={cardId(m)} m={m} values={values} copied={copied} copy={copy} />
              ))}
            </div>
          </>
        )}
      </section>

      {block.after.map((e) => (
        <Extra key={e.title} e={e} values={values} cards={all} />
      ))}

      {block.placeholders.length > 0 && (
        <section aria-labelledby="ph" data-placeholder-guide>
          <h2 id="ph" className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
            Placeholder guide
          </h2>
          <div className="overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box>
            <table className="w-full min-w-[520px] border-collapse text-left text-[14.5px]">
              <thead>
                <tr className="bg-sand text-[13px]">
                  <th scope="col" className="px-4 py-2.5 font-extrabold">Placeholder</th>
                  <th scope="col" className="px-4 py-2.5 font-extrabold">What to put in it</th>
                </tr>
              </thead>
              <tbody>
                {block.placeholders.map((p) => (
                  <tr key={p.placeholder} className="border-t border-sand-line align-top">
                    <td className="px-4 py-2.5 font-bold whitespace-nowrap text-ink">{p.placeholder}</td>
                    <td className="px-4 py-2.5 leading-[1.55]">{p.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {block.beforeList.length > 0 && (
        <section aria-labelledby="before" data-before-list>
          <h2 id="before" className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
            Before you switch them on
          </h2>
          <ul className="m-0 grid gap-2 p-0">
            {block.beforeList.map((b) => (
              <li key={b} className="flex list-none gap-3 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.5]">
                <span aria-hidden="true" className="mt-0.5 size-5 flex-none rounded-[4px] border-2 border-ink" />
                {b}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Card({ m, values, copied, copy }: { m: TemplateMessage; values: Record<string, string>; copied: string | null; copy: (key: string, text: string, label: string) => void }) {
  const [open, setOpen] = useState(false);
  const id = cardId(m);
  const isMsg = m.kind === "message";
  const plain = m.kind === "version" || m.kind === "section";
  return (
    <article id={id} className="scroll-mt-24 rounded-[20px] border border-sand-line bg-white p-5 md:p-6" data-template-card={id}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-violet px-2 text-[13px] font-extrabold text-white">{m.kind === "reply" ? `R${m.number}` : m.number}</span>
        <h3 className="m-0 text-[19px] font-extrabold tracking-[-0.2px]">
          {m.kind === "reply" ? "Reply: " : ""}
          {m.title}
        </h3>
      </div>
      {m.when && (
        <p className="m-0 mt-3 flex flex-wrap items-center gap-2 text-[14px]">
          <span className="rounded-full bg-violet-50 px-2.5 py-1 font-bold text-violet" data-when>
            {isMsg ? "When to send" : m.kind === "version" ? "Use it for" : "Use when"}: {m.when}
          </span>
        </p>
      )}
      {m.purpose && (
        <p className="m-0 mt-2 text-[14.5px] text-body">
          <strong className="text-ink">Purpose:</strong> {m.purpose}
        </p>
      )}
      {m.subject && (
        <p className="m-0 mt-2 flex flex-wrap items-center gap-2 text-[14.5px]">
          <strong>Email subject:</strong>
          <span>
            <Highlighted text={m.subject} values={values} />
          </span>
          <button type="button" className="min-h-11 cursor-pointer rounded-[10px] border border-sand-border bg-white px-3 text-[13px] font-bold" onClick={() => copy(`${id}-subject`, fillIn(m.subject, values), "Subject copied")} data-copy-subject>
            {copied === `${id}-subject` ? "Copied" : "Copy subject"}
          </button>
        </p>
      )}
      {m.important && (
        <p className="m-0 mt-3 rounded-[12px] border-2 border-coral bg-coral-50 px-4 py-3 text-[14px] leading-[1.55]" data-important>
          {m.kind !== "section" && <strong>Important: </strong>}
          {m.important}
        </p>
      )}
      <div className="relative mt-3">
        <pre className={cn("m-0 overflow-hidden rounded-[14px] border border-sand-line bg-sand px-4 py-3.5 font-sans text-[15px] leading-[1.6] break-words whitespace-pre-wrap text-ink", !open && "max-h-[calc(3*1.6em+1.75rem)] md:max-h-none")} data-message={id}>
          <Highlighted text={m.text} values={values} />
        </pre>
        {!open && <span aria-hidden="true" className="pointer-events-none absolute inset-x-px bottom-px h-8 rounded-b-[14px] bg-gradient-to-t from-sand md:hidden" />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-coral min-h-11" onClick={() => copy(id, fillIn(m.text, values), plain ? "Copied" : "Message copied")} data-copy-message={id}>
          {copied === id ? "Copied" : plain ? "Copy" : "Copy message"}
        </button>
        <button type="button" className="btn btn-outline min-h-11 md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} data-show-full>
          {open ? "Show less" : plain ? "Show all" : "Show full message"}
        </button>
      </div>
      {m.tip && (
        <p className="m-0 mt-3 text-[14px] leading-[1.55] text-body" data-tip>
          <strong className="text-ink">Host tip:</strong> {m.tip}
        </p>
      )}
    </article>
  );
}

/** A table, list or example around the template cards. */
function Extra({ e, values, cards }: { e: TemplateExtra; values: Record<string, string>; cards: TemplateMessage[] }) {
  const id = `extra-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  return (
    <section aria-labelledby={id} data-extra={e.kind}>
      <h2 id={id} className="m-0 mb-3 text-[24px] font-extrabold tracking-[-0.5px]">
        {e.title}
      </h2>
      {e.intro && <p className="m-0 mb-4 text-[15px] leading-[1.6] text-body">{e.intro}</p>}
      {e.kind === "table" && (
        <div className="overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box>
          <table className="w-full min-w-[560px] border-collapse text-left text-[14.5px]">
            <thead>
              <tr className="bg-sand text-[13px]">
                {e.columns.map((c) => (
                  <th key={c} scope="col" className="px-4 py-2.5 font-extrabold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {e.rows.map((r) => (
                <tr key={r[0]} className="border-t border-sand-line align-top">
                  {r.map((c, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-4 py-2.5 font-bold">
                        {c}
                      </th>
                    ) : (
                      <td key={i} className="px-4 py-2.5 leading-[1.55]">
                        {c}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(e.kind === "list" || e.kind === "numbered") &&
        (e.kind === "list" ? (
          <ul className="m-0 grid gap-2 p-0">
            {e.items.map((it) => (
              <li key={it} className="flex list-none gap-3 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.55]">
                <span aria-hidden="true" className="mt-2 size-2 flex-none rounded-full bg-violet" />
                {it}
              </li>
            ))}
          </ul>
        ) : (
          <ol className="m-0 grid gap-2 p-0">
            {e.items.map((it, i) => (
              <li key={it} className="flex list-none gap-3 text-[15px] leading-[1.55]">
                <span className="flex size-7 flex-none items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-white">{i + 1}</span>
                <span className="pt-0.5">{it}</span>
              </li>
            ))}
          </ol>
        ))}
      {e.kind === "questions" && (
        <ol className="m-0 grid gap-2 p-0 md:grid-cols-2" data-questions>
          {e.rows.map((r) => (
            <li key={r[0]} className="flex list-none gap-3 rounded-[12px] border border-sand-line bg-white px-4 py-3 text-[15px] leading-[1.5]" data-question>
              <span aria-hidden="true" className="mt-0.5 size-5 flex-none rounded-[4px] border-2 border-ink" />
              <span className="grid gap-1">
                <span className="font-bold">{r[0]}</span>
                <span className="flex flex-wrap gap-x-3 text-[14px]">
                  {(r[1] ?? "")
                    .split(",")
                    .map(Number)
                    .filter(Boolean)
                    .map((n) => {
                      const card = cards.find((c) => c.number === n && c.kind !== "reply");
                      return card ? (
                        <a key={n} href={`#${cardId(card)}`} className="font-semibold text-brand" data-question-link={n}>
                          {n}. {card.title}
                        </a>
                      ) : null;
                    })}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {e.kind === "example" && (
        <div className="rounded-[20px] border border-sand-line bg-white p-5">
          {e.label && <span className="inline-block rounded-full bg-sand px-2.5 py-1 text-[12.5px] font-extrabold text-muted">{e.label}</span>}
          <pre className="m-0 mt-3 rounded-[14px] border border-sand-line bg-sand px-4 py-3.5 font-sans text-[15px] leading-[1.6] break-words whitespace-pre-wrap text-ink" data-example-text>
            <Highlighted text={e.text} values={values} />
          </pre>
        </div>
      )}
      {e.note && <p className="m-0 mt-3 text-[14px] leading-[1.55] text-body">{e.note}</p>}
    </section>
  );
}

/** Template cards shown inside another resource (e.g. a guide), from the template resource's stored text, each with "Copy". */
export function SharedTemplateCards({ messages, link }: { messages: TemplateMessage[]; link?: { label: string; href: string } | null }) {
  const [live, setLive] = useState("");
  const { copied, copy } = useCopy((m) => {
    setLive("");
    requestAnimationFrame(() => setLive(m));
  });
  return (
    <div className="grid gap-4" data-shared-templates>
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>
      {messages.map((m) => (
        <Card key={cardId(m)} m={m} values={{}} copied={copied} copy={copy} />
      ))}
      {link && (
        <a href={link.href} className="text-[15px] font-bold text-brand" data-shared-templates-link>
          {link.label} →
        </a>
      )}
    </div>
  );
}
