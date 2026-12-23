/**
 * Which free resources carry the "New" tag. Everyday ones every host knows (a cleaning
 * checklist, house rules, message templates…) show only "Free"; the specialised ones,
 * that few hosts have or know they need, show "New" and "Free" for a while after launch.
 *
 * `npm run resources:apply -- <slug>` writes the "New until" date from this list
 * (it can still be changed per resource in Admin › Free resources).
 */
import { addDays } from "./logic";

/** How long the specialised ones keep the "New" tag after their first publish. */
export const NEW_TAG_DAYS = 90;

export const newTagSlugs: readonly string[] = [
  "uk-short-let-compliance-checklist",
  "uk-host-guidebook",
  "fire-safety-pack",
  "certificate-and-renewal-log",
  "guest-register-template-printable",
  "listing-audit-checklist",
  "seasonal-pricing-planner",
  "cleaner-onboarding-pack",
  "sop-starter-pack",
];

/** The "New until" date for a published resource: null (no tag) for everyday ones. */
export const newUntilFor = (slug: string, publishedAt: string | null): string | null => (publishedAt && newTagSlugs.includes(slug) ? addDays(publishedAt.slice(0, 10), NEW_TAG_DAYS) : null);
