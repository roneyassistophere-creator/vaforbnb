/**
 * Free resources analytics. Off by default (NEXT_PUBLIC_ANALYTICS=on sends to
 * window.dataLayer). Only slugs and categories: never search text, emails or
 * anything typed.
 */
import { analyticsEnabled } from "@/lib/analytics";

export type ResourceEvent = "menu_opened" | "resource_clicked" | "resource_downloaded" | "pack_viewed" | "pack_downloaded" | "pack_step_ticked" | "filter_used" | "search_used" | "request_sent" | "updates_signup";

/** `step`: a launch plan step number only (pack_step_ticked). */
export function trackResource(event: ResourceEvent, data: { slug?: string; from?: "menu" | "hub" | "related" | "pack"; format?: string; job?: string; step?: number } = {}) {
  if (!analyticsEnabled || typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => (typeof v === "string" && /^[a-z0-9-]{1,80}$/i.test(v)) || (typeof v === "number" && Number.isInteger(v) && v > 0 && v < 100)));
  (window.dataLayer ??= []).push({ event, section: "free-resources", ...clean });
}
