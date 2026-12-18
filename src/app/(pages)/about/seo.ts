import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/** SEO for /about. Edit freely. */
export const seo = definePageSeo({
  path: routes.about,
  title: "About VA for BnB: The Airbnb VA Team for UK Hosts",
  description: `Meet ${brand.team.founder.name}, the SEO specialist behind VA for BnB, and the small team that supports UK short-let hosts with guest messages, listings and admin.`,
  keywords: ["about VA for BnB", "Airbnb virtual assistant team", "short let virtual assistant UK", brand.team.founder.name],
  navKey: "about",
  breadcrumbs: [{ name: "About", path: routes.about }],
  schemaType: "AboutPage",
  changeFrequency: "yearly",
  priority: 0.6,
  lastModified: "2026-12-18",
});

/** The founder, for search engines. */
export const schema: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${absoluteUrl(routes.about)}#founder`,
    name: brand.team.founder.name,
    jobTitle: brand.team.founder.role,
    worksFor: { "@type": "Organization", name: brand.name, url: brand.siteUrl },
    knowsAbout: ["Short-term rentals", "Airbnb listing optimisation", "Search engine optimisation", "Guest communication"],
    url: absoluteUrl(routes.about),
  },
];
