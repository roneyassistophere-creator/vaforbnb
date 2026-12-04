/**
 * Pack launch plans: step buttons (live resource, tool or "coming soon"),
 * step times (as given, or a guide's own reading time), and the Personalise
 * notes, built from the live UK Rules Hub cards (never typed into the pack).
 */
import { isLive, toolBySlug, toolLink } from "@/content/tools/catalog";
import { guideText, readingMinutes, summaryLine, wordCount } from "../guide";
import { findCard } from "../rulesLink";
import { resourcePath, rulesHubHref, type PackNation, type PackPlan, type PackStep, type Resource } from "../types";

export type StepLink = { ref: string; label: string; kind: "resource" | "tool"; slug: string; title: string; href: string | null; live: boolean };

/** Every step, numbered 1… across the stages. */
export const allSteps = (plan: PackPlan): (PackStep & { n: number; stage: number })[] => {
  let n = 0;
  return plan.stages.flatMap((st, si) => st.steps.map((s) => ({ ...s, n: ++n, stage: si })));
};

/** A step's buttons: published resources and live tools link; anything else is "coming soon". */
export function stepLinks(step: PackStep, published: Pick<Resource, "slug" | "title">[], titles: Record<string, string> = {}): StepLink[] {
  return step.refs.map((ref, i) => {
    const [kind, slug] = ref.split(":") as ["resource" | "tool", string];
    const label = step.labels[i] ?? step.labels[0] ?? "Open";
    if (kind === "tool") {
      const t = toolBySlug(slug);
      const live = !!t && isLive(t);
      return { ref, label, kind, slug, title: t?.name ?? slug, href: live ? toolLink(t) : null, live };
    }
    const r = published.find((x) => x.slug === slug);
    return { ref, label, kind, slug, title: r?.title ?? titles[slug] ?? slug, href: r ? resourcePath(slug) : null, live: !!r };
  });
}

/** "about 2 minutes", or a guide's reading time for some of its sections ("8 min read"). Empty when none was given. */
export function stepTime(step: PackStep, published: Pick<Resource, "slug" | "content">[]): string {
  const m = /^reading:([a-z0-9-]+):([a-z0-9,-]+)$/.exec(step.time);
  if (!m) return step.time;
  const g = published.find((r) => r.slug === m[1])?.content.guide;
  if (!g) return "";
  const ids = m[2].split(",");
  const part = { ...g, takeaways: [], sections: g.sections.filter((s) => ids.includes(s.id)) };
  if (!part.sections.length) return "";
  return `${readingMinutes(wordCount(guideText(part, {}, [])))} min read`;
}

export type NationCardLine = { anchor: string; status: string; where: string; q: string; line: string; href: string };
export type NationNote = { key: PackNation["key"]; label: string; cards: NationCardLine[]; /** Status and question only. */ brief: NationCardLine[]; links: { label: string; href: string }[]; tools: { label: string; href: string }[]; extra: { text: string; source: string; href: string }[]; external: { label: string; href: string }[] };

/** A nation's note, straight from the live Rules Hub cards (a changed card changes the note). */
export function nationNote(n: PackNation): NationNote {
  const seen = new Set<string>();
  const cards = n.cards
    .map((a) => findCard(a))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.anchor && !seen.has(c.anchor) && !!seen.add(c.anchor))
    .map((c) => ({ anchor: c.anchor!, status: c.status, where: c.where, q: c.q, line: summaryLine(c), href: rulesHubHref(c.anchor!) }));
  const brief = (n.brief ?? [])
    .map((a) => findCard(a))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.anchor && !seen.has(c.anchor) && !!seen.add(c.anchor))
    .map((c) => ({ anchor: c.anchor!, status: c.status, where: c.where, q: c.q, line: "", href: rulesHubHref(c.anchor!) }));
  const links = n.links
    .map((a) => findCard(a))
    .filter((c): c is NonNullable<typeof c> => !!c && !!c.anchor && !seen.has(c.anchor))
    .map((c) => ({ label: c.q, href: rulesHubHref(c.anchor!) }));
  const tools = n.tools
    .map((s) => toolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => !!t && isLive(t))
    .map((t) => ({ label: t.name, href: toolLink(t) }));
  return { key: n.key, label: n.label, cards, brief, links, tools, extra: n.extra ?? [], external: n.external ?? [] };
}

/** Counts for the hero: members, distinct free tools in the plan, stages. */
export function packCounts(plan: PackPlan | null, members: number) {
  const tools = new Set(plan ? allSteps(plan).flatMap((s) => s.refs.filter((r) => r.startsWith("tool:"))) : []);
  return { resources: members, tools: tools.size, stages: plan?.stages.length ?? 0, steps: plan ? allSteps(plan).length : 0 };
}
