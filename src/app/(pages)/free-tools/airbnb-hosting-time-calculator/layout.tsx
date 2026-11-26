import { PageShell } from "@/components/layout/PageShell";
import { runPackageHref } from "@/content/tools/hostingTimeId";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/airbnb-hosting-time-calculator: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function HostingLayout({ children }: LayoutProps<"/free-tools/airbnb-hosting-time-calculator">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "See the Run package", href: runPackageHref }}>
      {children}
    </PageShell>
  );
}
