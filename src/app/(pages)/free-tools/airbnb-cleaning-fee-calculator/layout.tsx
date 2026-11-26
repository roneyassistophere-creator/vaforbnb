import { PageShell } from "@/components/layout/PageShell";
import { cleaningServiceHref } from "@/content/tools/cleaningFeeId";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/airbnb-cleaning-fee-calculator: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function CleaningLayout({ children }: LayoutProps<"/free-tools/airbnb-cleaning-fee-calculator">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "Cleaning coordination", href: cleaningServiceHref }}>
      {children}
    </PageShell>
  );
}
