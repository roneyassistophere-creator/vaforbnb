import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { isToolLive, jobHref } from "@/content/tools/catalog";
import { toolPath, toolSlug } from "@/content/tools/linenSuppliesId";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/** SEO for /free-tools/linen-and-supplies-calculator. Kept out of search results and the sitemap until the tool is live. */
export const seo = definePageSeo({
  path: toolPath,
  title: "Airbnb Linen & Supplies Calculator | VA for BnB",
  absoluteTitle: true,
  description: "Work out how many sheet sets and towels your short let needs for your laundry turnaround, plus a restock list for toilet roll, soap, tea and more, with packs to order. Free.",
  keywords: ["Airbnb linen calculator", "how many sheets for Airbnb", "par level linen", "Airbnb supplies list", "restock list", "toilet roll per guest"],
  noIndex: !isToolLive(toolSlug),
  navKey: "freeTools",
  breadcrumbs: [
    { name: "Free tools", path: routes.freeTools },
    { name: "Save time", path: jobHref("time") },
    { name: "Linen and supplies calculator", path: toolPath },
  ],
  schemaType: "WebPage",
  changeFrequency: "monthly",
  priority: 0.7,
  lastModified: "2026-11-28",
});

export const schema: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Linen and supplies calculator",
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
