import { PageShell } from "@/components/layout/PageShell";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /free-tools/guest-message-generator: WebPage, BreadcrumbList, FAQPage, WebApplication. */
export const metadata = createMetadata(seo);

export default function GuestMessagesLayout({ children }: LayoutProps<"/free-tools/guest-message-generator">) {
  return (
    <PageShell seo={seo} flavor="tools" faq={faq} schema={schema} headerCta={{ label: "See Guest communication", href: "/services/guest-communication" }}>
      {children}
    </PageShell>
  );
}
