import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { isToolLive, jobHref } from "@/content/tools/catalog";
import { toolPath, toolSlug } from "@/content/tools/welcomeGuideId";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/** SEO for /free-tools/welcome-guide-builder. Kept out of search results and the sitemap until the tool is live. */
export const seo = definePageSeo({
  path: toolPath,
  title: "Airbnb Welcome Book Builder (Printable) | VA for BnB",
  absoluteTitle: true,
  description: "Build a printable welcome guide for your UK short let: Wi-Fi card, check-in, appliances, bins, local tips and an emergencies and fire safety page. Free.",
  keywords: ["Airbnb welcome book", "welcome guide template", "house manual", "guest guide", "welcome pack", "Wi-Fi card"],
  noIndex: !isToolLive(toolSlug),
  navKey: "freeTools",
  breadcrumbs: [
    { name: "Free tools", path: routes.freeTools },
    { name: "Save time", path: jobHref("time") },
    { name: "Welcome guide builder", path: toolPath },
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
    name: "Welcome guide builder",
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
