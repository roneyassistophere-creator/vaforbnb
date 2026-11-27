import { PageShell } from "@/components/layout/PageShell";
import { serviceHref } from "@/content/tools/linenSuppliesId";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/linen-and-supplies-calculator: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function LinenLayout({ children }: LayoutProps<"/free-tools/linen-and-supplies-calculator">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "See Laundry and maintenance", href: serviceHref }}>
      {children}
    </PageShell>
  );
}
