import { PageShell } from "@/components/layout/PageShell";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /contact (title, description and structured data from ./seo.ts). */
export const metadata = createMetadata(seo);

export default function ContactLayout({ children }: LayoutProps<"/contact">) {
  return (
    <PageShell seo={seo} flavor="who" faq={faq} schema={schema}>
      {children}
    </PageShell>
  );
}
