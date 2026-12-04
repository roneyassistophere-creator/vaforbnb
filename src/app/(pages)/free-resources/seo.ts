import { brand } from "@/config/brand";
import { absoluteUrl, definePageSeo, type PageSeo } from "@/lib/seo";
import { currentFiles, primaryFile } from "@/lib/resources/logic";
import { formats, hubPath, jobPath, jobs, packPath, resourcePath, type JobKey, type Pack, type Resource, type ResourceSettings } from "@/lib/resources/types";

/**
 * SEO for /free-resources and its pages. Titles and descriptions of each
 * resource and pack come from Admin › Free resources. Until the section is
 * switched live (Admin › Free resources › Settings), every page is kept out of
 * search results and the sitemap.
 */
export function hubSeo(s: ResourceSettings, lastModified?: string | null, published = 1): PageSeo {
  return definePageSeo({
    path: hubPath,
    title: "Free Airbnb Checklists, Templates & Host Resources UK | VA for BnB",
    absoluteTitle: true,
    description: "Free UK short-let resources: cleaning, safety, inventory and compliance checklists, guest message and house rules templates, finance sheets and host guides. No sign-up.",
    keywords: ["free Airbnb checklist UK", "Airbnb cleaning checklist", "short-let compliance checklist", "Airbnb house rules template", "holiday let finance spreadsheet"],
    navKey: "freeResources",
    breadcrumbs: [{ name: "Free resources", path: hubPath }],
    schemaType: "CollectionPage",
    changeFrequency: "weekly",
    priority: 0.8,
    // Out of search until the section is live and has at least one published resource.
    noIndex: !s.sectionLive || published === 0,
    ...(lastModified ? { lastModified } : {}),
  });
}

export function jobSeo(job: JobKey, s: ResourceSettings, published = 1): PageSeo {
  const p = s.jobPages[job];
  return definePageSeo({
    path: jobPath(job),
    title: p.title,
    description: p.intro.length > 160 ? `${p.intro.slice(0, 157).replace(/\s+\S*$/, "")}…` : p.intro,
    navKey: "freeResources",
    breadcrumbs: [
      { name: "Free resources", path: hubPath },
      { name: jobs[job].t, path: jobPath(job) },
    ],
    schemaType: "CollectionPage",
    changeFrequency: "weekly",
    priority: 0.6,
    noIndex: !s.sectionLive || published === 0,
  });
}

export function resourceSeo(r: Resource, s: ResourceSettings): PageSeo {
  return definePageSeo({
    path: resourcePath(r.slug),
    title: r.content.seoTitle || r.title,
    description: r.content.seoDescription || r.content.shortAnswer,
    keywords: r.content.keywords.slice(0, 8),
    navKey: "freeResources",
    breadcrumbs: [
      { name: "Free resources", path: hubPath },
      { name: jobs[r.job].t, path: jobPath(r.job) },
      { name: r.title, path: resourcePath(r.slug) },
    ],
    changeFrequency: "monthly",
    priority: 0.6,
    noIndex: !s.sectionLive,
    ...(r.lastUpdated ? { lastModified: r.lastUpdated } : {}),
  });
}

export function packSeo(p: Pack, s: ResourceSettings): PageSeo {
  return definePageSeo({
    path: packPath(p.slug),
    title: p.content.seoTitle || p.title,
    description: p.content.seoDescription || p.content.description,
    keywords: p.content.keywords.slice(0, 8),
    schemaType: "CollectionPage",
    ...(p.content.preview ? { ogImage: p.content.preview.src, ogImageAlt: p.content.preview.alt } : {}),
    navKey: "freeResources",
    breadcrumbs: [
      { name: "Free resources", path: hubPath },
      { name: p.title, path: packPath(p.slug) },
    ],
    changeFrequency: "monthly",
    priority: 0.5,
    noIndex: !s.sectionLive,
  });
}

const publisher = { "@type": "Organization", name: brand.name, url: brand.siteUrl };

/** CreativeWork / DigitalDocument for one resource. */
export function documentSchema(r: Resource): Record<string, unknown> {
  const f = primaryFile(r);
  return {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    name: r.title,
    headline: r.content.h1 || r.title,
    description: r.content.shortAnswer,
    url: absoluteUrl(resourcePath(r.slug)),
    inLanguage: "en-GB",
    isAccessibleForFree: true,
    publisher,
    genre: formats[r.format].label,
    ...(r.lastUpdated ? { dateModified: r.lastUpdated } : {}),
    ...(r.publishedAt ? { datePublished: r.publishedAt.slice(0, 10) } : {}),
    ...(f ? { encodingFormat: f.contentType, ...(currentFiles(r.files)[0]?.version ? { version: f.version } : {}) } : {}),
    offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
  };
}

/** ItemList of published resources (hub and job pages). */
export function itemListSchema(name: string, list: Resource[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(resourcePath(r.slug)), name: r.title })),
  };
}

/** ItemList of a pack-format resource's own items (the What's inside rows). */
export function packItemsSchema(r: Resource): Record<string, unknown> | null {
  const items = r.content.pack?.items ?? [];
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${r.title}: what's inside`,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.title, description: it.what, url: absoluteUrl(`${resourcePath(r.slug)}#item-${it.key}`) })),
  };
}
