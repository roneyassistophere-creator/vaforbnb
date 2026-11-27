import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { isToolLive, jobHref } from "@/content/tools/catalog";
import { toolPath, toolSlug } from "@/content/tools/guestMessagesId";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/**
 * SEO for /free-tools/guest-message-generator. Until the tool is set live
 * in src/content/tools/catalog.ts, the page is kept out of search results
 * and the sitemap.
 */
export const seo = definePageSeo({
  path: toolPath,
  title: "Airbnb Guest Message Templates Generator | VA for BnB",
  absoluteTitle: true,
  description: "Pick the situation, fill in a few details and copy a friendly, clear guest message: confirmation, check-in, complaints, check-out, reviews and more. Free.",
  keywords: ["Airbnb message templates", "guest message templates", "check-in message", "review request message", "reply to a bad review", "Airbnb saved replies"],
  noIndex: !isToolLive(toolSlug),
  navKey: "freeTools",
  breadcrumbs: [
    { name: "Free tools", path: routes.freeTools },
    { name: "Save time", path: jobHref("time") },
    { name: "Guest message generator", path: toolPath },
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
    name: "Guest message generator",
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
