import { PageShell } from "@/components/layout/PageShell";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/welcome-guide-builder: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function WelcomeGuideLayout({ children }: LayoutProps<"/free-tools/welcome-guide-builder">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "See Guest communication", href: "/services/guest-communication" }}>
      {children}
    </PageShell>
  );
}
