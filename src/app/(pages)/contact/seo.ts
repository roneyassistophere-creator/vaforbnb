import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { absoluteUrl, definePageSeo } from "@/lib/seo";

/** SEO for /contact. Edit freely. */
export const seo = definePageSeo({
  path: routes.contact,
  title: "Contact VA for BnB: Airbnb Virtual Assistant for UK Hosts",
  description: `Email, call or WhatsApp VA for BnB, or book a call. We support UK short-let hosts ${brand.hours.sentence}.`,
  keywords: ["contact VA for BnB", "Airbnb virtual assistant UK contact", "short let virtual assistant"],
  navKey: "contact",
  breadcrumbs: [{ name: "Contact", path: routes.contact }],
  schemaType: "ContactPage",
  changeFrequency: "yearly",
  priority: 0.6,
  lastModified: "2026-12-18",
});

/** How to reach us, for search engines. */
export const schema: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${absoluteUrl(routes.contact)}#contact`,
    name: brand.name,
    url: brand.siteUrl,
    email: brand.contact.email,
    telephone: brand.contact.phone.replace(/\s/g, ""),
    address: { "@type": "PostalAddress", streetAddress: brand.office.lines[0], addressLocality: "Savar", postalCode: "1340", addressRegion: "Dhaka", addressCountry: brand.office.country },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: brand.contact.email,
        telephone: brand.contact.phone.replace(/\s/g, ""),
        areaServed: "GB",
        availableLanguage: ["English"],
        hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: brand.hours.days, opens: brand.hours.opens, closes: brand.hours.closes },
      },
    ],
    sameAs: Object.values(brand.social).filter(Boolean),
  },
];
