import { PageShell } from "@/components/layout/PageShell";
import { createMetadata } from "@/lib/seo";
import { faq } from "./content";
import { schema, seo } from "./seo";

/** SEO wrapper for /about (title, description and structured data from ./seo.ts). */
export const metadata = createMetadata(seo);

export default function AboutLayout({ children }: LayoutProps<"/about">) {
  return (
    <PageShell seo={seo} flavor="who" faq={faq} schema={schema}>
      {children}
    </PageShell>
  );
}
