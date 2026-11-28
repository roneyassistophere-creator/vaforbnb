import type { MetadataRoute } from "next";
import { citySeo } from "@/app/(pages)/free-tools/uk-event-calendar/seo";
import { absoluteUrl } from "@/lib/seo";
import { allPages } from "@/lib/pages";
import { getPublicEventData } from "@/lib/server/events";
import { getPublicResourceData } from "@/lib/server/resources";
import { hubSeo, jobSeo, packSeo, resourceSeo } from "./(pages)/free-resources/seo";
import { jobOrder } from "@/lib/resources/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Event calendar city pages: only once the tool is live and a city lists enough upcoming events.
  const ev = await getPublicEventData();
  const cityPages = ev.cities
    .filter((c) => c.covered)
    .map((c) => citySeo(c, ev.today.slice(0, 4), ev.events.filter((e) => e.city === c.slug).length, ev.settings.cityNoindexMin));
  // Free resources: only once the section is live, and only published resources and packs (drafts and archived never).
  const res = await getPublicResourceData();
  const lastUpdate = res.resources.map((r) => r.lastUpdated ?? "").sort().at(-1) || null;
  const resourcePages = res.settings.sectionLive
    ? [hubSeo(res.settings, lastUpdate, res.resources.length), ...jobOrder.map((k) => jobSeo(k, res.settings, res.resources.filter((r) => r.job === k).length)), ...res.resources.map((r) => resourceSeo(r, res.settings)), ...res.packs.map((p) => packSeo(p, res.settings))]
    : [];
  return [...allPages, ...cityPages, ...resourcePages]
    .filter((p) => !p.noIndex)
    .map((p) => ({
      url: absoluteUrl(p.path),
      ...(p.lastModified ? { lastModified: p.lastModified } : {}),
      changeFrequency: p.changeFrequency ?? "monthly",
      priority: p.priority ?? 0.7,
    }));
}
