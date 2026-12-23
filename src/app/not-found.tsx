import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { routes } from "@/config/navigation";
import { definePageSeo } from "@/lib/seo";

const seo = definePageSeo({
  path: "/404",
  title: "Page not found",
  description: "This page doesn’t exist.",
  noIndex: true,
});

export const metadata: Metadata = { title: seo.title, robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <PageShell seo={seo} flavor="home">
      <section className="bg-white">
        <div className="wrap flex min-h-[64vh] flex-col items-center justify-center py-24 text-center md:py-32">
          <p className="m-0 mb-6 text-[clamp(96px,16vw,200px)] leading-none font-bold tracking-[-0.06em] text-grey-100 tabular-nums" aria-hidden="true">
            404
          </p>
          <h1 className="ui-h2 max-w-[720px]">
            We couldn’t find <span className="ui-accent">that page</span>
          </h1>
          <p className="ui-lead mx-auto mt-5 mb-10 max-w-[520px]">It may have moved. Try one of these instead.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={routes.home} className="ui-btn ui-btn-primary">
              Home
            </Link>
            <Link href={routes.services} className="ui-btn ui-btn-secondary">
              Services
            </Link>
            <Link href={routes.freeTools} className="ui-btn ui-btn-secondary">
              Free tools
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
