/**
 * Guide resources: helpers shared by the page, the PDF workbook, the editable
 * plan and the tests. A guide's shared parts are never copied: template cards
 * come from another template resource's stored text, and Rules Hub cards from
 * the hub itself.
 */
import type { Rule } from "@/app/(pages)/uk-short-let-rules/content";
import { findCard } from "./rulesLink";
import type { GuideBlock, GuideItem, TemplateBlock, TemplateMessage } from "./types";

/** A guide block with every unused field empty. */
export const gi = (k: GuideItem["k"], x: Partial<Omit<GuideItem, "k">> = {}): GuideItem => ({ k, text: "", title: "", items: [], extra: [], columns: [], rows: [], numbered: false, resource: "", refs: [], label: "", href: "", ...x });

/** "message-6" or "reply-1" → that card in a template resource's stored text. */
export function findTemplate(block: TemplateBlock | null | undefined, ref: string): TemplateMessage | null {
  const m = /^(message|reply)-(\d+)$/.exec(ref);
  if (!block || !m) return null;
  return block.messages.find((x) => x.kind === m[1] && x.number === Number(m[2])) ?? null;
}

/** Template resources' stored cards, by slug (from the published records). */
export type SharedTemplates = Record<string, TemplateBlock | null>;

export const templatesFor = (item: GuideItem, shared: SharedTemplates) => item.refs.map((r) => findTemplate(shared[item.resource], r)).filter((m): m is TemplateMessage => !!m);

/** The Rules Hub card a "rule" block shows. */
export const ruleFor = (item: GuideItem): Rule | undefined => (item.k === "rule" ? findCard(item.resource) : undefined);

/** Everything a reader reads in the article, for the reading time. */
export function guideText(g: GuideBlock, shared: SharedTemplates, extra: string[] = []): string {
  const parts: string[] = [...extra, ...g.takeaways];
  for (const s of g.sections) {
    parts.push(s.title);
    for (const i of s.items) {
      parts.push(i.text, i.title, ...i.items, ...i.extra, ...i.columns, ...i.rows.flat(), i.k === "link" || i.k === "tip" || i.k === "templates" ? i.label : "");
      if (i.k === "templates") parts.push(...templatesFor(i, shared).flatMap((m) => [m.title, m.when, m.text]));
      const card = ruleFor(i);
      if (card) parts.push(card.status, card.a, ...card.todo, card.src);
    }
  }
  return parts.filter(Boolean).join(" ");
}

export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[A-Za-z0-9£]/.test(w)).length;

/** Reading time at 200 words per minute (at least 1). */
export const readingMinutes = (words: number) => Math.max(1, Math.ceil(words / 200));
