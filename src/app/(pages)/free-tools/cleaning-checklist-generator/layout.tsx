import { PageShell } from "@/components/layout/PageShell";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/cleaning-checklist-generator: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function CleaningChecklistLayout({ children }: LayoutProps<"/free-tools/cleaning-checklist-generator">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "See Cleaning coordination", href: "/services/cleaning-coordination" }}>
      {children}
    </PageShell>
  );
}
