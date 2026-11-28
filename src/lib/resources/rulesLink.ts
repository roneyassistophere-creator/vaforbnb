/**
 * Links between a resource and UK Rules Hub cards. A Stay legal resource
 * stores a fingerprint of each linked card (and of the compliance checker
 * rules that point at it) when its files are made. If a card or checker rule
 * changes later, the admin area shows: "A linked rule has changed. Review
 * this resource and upload a new version." Nothing changes automatically.
 */
import { rules as hubRules, type Rule } from "@/app/(pages)/uk-short-let-rules/content";

/** The checker rule fields that matter for a resource (from the compliance_rules table). */
export type CheckerRule = { ruleId: string; rulesHubAnchor: string; title: string; status: string; summary: string; summaryOther: string | null; whatToDo: unknown; sourceTitle: string; sourceUrl: string | null; active: boolean };

/** The Rules Hub card for an anchor id or one of its aliases. */
export const findCard = (anchor: string, cards: Rule[] = hubRules): Rule | undefined => cards.find((c) => c.anchor === anchor || c.aliases?.includes(anchor));

/** All anchor ids and aliases on the Rules Hub. */
export const hubAnchors = (cards: Rule[] = hubRules) => new Set(cards.flatMap((c) => [c.anchor, ...(c.aliases ?? [])].filter((a): a is string => !!a)));

export function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** A fingerprint of a card (status, question, answer, to-dos, source) and the checker rules linked to it. */
export function ruleFingerprint(anchor: string, cards: Rule[] = hubRules, checker: CheckerRule[] = []): string {
  const card = findCard(anchor, cards);
  const main = card?.anchor ?? anchor;
  const linked = checker
    .filter((r) => r.rulesHubAnchor === anchor || r.rulesHubAnchor === main || (card?.aliases ?? []).includes(r.rulesHubAnchor))
    .sort((a, b) => a.ruleId.localeCompare(b.ruleId))
    .map((r) => [r.ruleId, r.title, r.status, r.summary, r.summaryOther, r.whatToDo, r.sourceTitle, r.sourceUrl, r.active]);
  return fnv(JSON.stringify([card ? [card.kind, card.status, card.where, card.q, card.a, card.todo, card.src] : null, linked]));
}

export type RulesSnapshot = { anchor: string; hash: string }[];

export const makeSnapshot = (anchors: string[], cards: Rule[] = hubRules, checker: CheckerRule[] = []): RulesSnapshot => [...new Set(anchors)].map((anchor) => ({ anchor, hash: ruleFingerprint(anchor, cards, checker) }));

/** Anchors whose card or checker rule changed since the snapshot was taken. */
export const changedAnchors = (snapshot: RulesSnapshot, cards: Rule[] = hubRules, checker: CheckerRule[] = []) => snapshot.filter((s) => ruleFingerprint(s.anchor, cards, checker) !== s.hash).map((s) => s.anchor);

export const RULE_CHANGE_NOTICE = "A linked rule has changed. Review this resource and upload a new version.";
