import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { isToolLive, jobHref } from "@/content/tools/catalog";
import { toolPath, toolSlug } from "@/content/tools/cleaningChecklistId";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/** SEO for /free-tools/cleaning-checklist-generator. Kept out of search results and the sitemap until the tool is live. */
export const seo = definePageSeo({
  path: toolPath,
  title: "Airbnb Cleaning Checklist Generator | VA for BnB",
  absoluteTitle: true,
  description: "Create a turnover cleaning checklist for your property's rooms and features, with safety checks and photo-evidence points. Printable or on your cleaner's phone. Free.",
  keywords: ["Airbnb cleaning checklist", "turnover checklist", "changeover checklist", "cleaner checklist", "housekeeping checklist", "photo evidence"],
  noIndex: !isToolLive(toolSlug),
  navKey: "freeTools",
  breadcrumbs: [
    { name: "Free tools", path: routes.freeTools },
    { name: "Save time", path: jobHref("time") },
    { name: "Cleaning checklist generator", path: toolPath },
  ],
  schemaType: "WebPage",
  changeFrequency: "monthly",
  priority: 0.7,
  lastModified: "2026-11-27",
});

export const schema: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Cleaning checklist generator",
    url: absoluteUrl(toolPath),
    description: seo.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
    areaServed: { "@type": "Country", name: "GB" },
    provider: { "@id": `${brand.siteUrl}/#organization` },
  },
];
