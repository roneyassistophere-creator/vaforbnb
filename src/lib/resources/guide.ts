/**
 * Guide resources: helpers shared by the page, the PDF workbook, the editable
 * plan and the tests. A guide's shared parts are never copied: template cards
 * come from another template resource's stored text, and Rules Hub cards from
 * the hub itself.
 */
import type { Rule } from "@/app/(pages)/uk-short-let-rules/content";
import { serviceById, serviceHref } from "@/content/services";
import { isLive, toolBySlug, toolLink } from "@/content/tools/catalog";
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

/** A card's summary line: its opening sentences, up to a readable length (never reworded). */
export function summaryLine(card: Rule): string {
  const sentences = card.a.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const sen of sentences) {
    out = out ? `${out} ${sen}` : sen;
    if (out.length >= 70) break;
  }
  return out;
}

export type ResolvedLink = { ref: string; label: string; href: string | null; kind: "tool" | "resource" | "service" };

/**
 * "tool:slug", "resource:slug" or "service:id" → a link if it's live, or null (shown as "(coming soon)").
 * `published` is the set of published resource slugs, so links switch on by themselves when a resource goes live.
 */
export function resolveRef(ref: string, label: string, published: ReadonlySet<string>): ResolvedLink {
  const [kind, id] = ref.split(":") as [ResolvedLink["kind"], string];
  if (kind === "tool") {
    const t = toolBySlug(id);
    return { ref, kind, label: label || t?.name || id, href: t && isLive(t) ? toolLink(t) : null };
  }
  if (kind === "service") {
    const sv = serviceById(id);
    return { ref, kind, label: label || sv?.name || id, href: sv && !sv.comingSoon ? serviceHref(id) : null };
  }
  return { ref, kind: "resource", label: label || id, href: published.has(id) ? `/free-resources/${id}` : null };
}

export const linksFor = (item: GuideItem, published: ReadonlySet<string>) => item.refs.map((r, i) => resolveRef(r, item.extra[i] ?? "", published));

/** Everything a reader reads in the article, for the reading time. */
export function guideText(g: GuideBlock, shared: SharedTemplates, extra: string[] = []): string {
  const parts: string[] = [...extra, ...g.takeaways];
  for (const s of g.sections) {
    parts.push(s.title, s.lead ?? "");
    for (const i of s.items) {
      parts.push(i.text, i.title, ...i.items, ...i.extra, ...i.columns, ...i.rows.flat(), i.k === "link" || i.k === "tip" || i.k === "templates" ? i.label : "");
      if (i.k === "templates") parts.push(...templatesFor(i, shared).flatMap((m) => [m.title, m.when, m.text]));
      const card = ruleFor(i);
      if (card) parts.push(card.status, card.a, ...card.todo, card.src);
      if (i.k === "rulecards") for (const a of i.refs) { const c = findCard(a); if (c) parts.push(c.status, c.q, summaryLine(c)); }
      if (i.k === "rules") for (const a of i.refs) { const c = findCard(a); if (c) parts.push(c.q); }
      if (i.k === "service") parts.push(...i.refs.map((r) => serviceById(r)?.name ?? ""));
    }
  }
  return parts.filter(Boolean).join(" ");
}

export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[A-Za-z0-9£]/.test(w)).length;

/** Reading time at 200 words per minute (at least 1). */
export const readingMinutes = (words: number) => Math.max(1, Math.ceil(words / 200));
