import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { JobPage } from "@/components/resources/JobPage";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { resourceSeed } from "@/data/resources.seed";
import { createMetadata } from "@/lib/seo";
import { getPublicResourceData, type PublicResourceData } from "@/lib/server/resources";
import { applyFilters, jobFromSlug } from "@/lib/resources/logic";
import { jobOrder, jobs } from "@/lib/resources/types";
import { documentSchema, packItemsSchema, itemListSchema, jobSeo, resourceSeo } from "../seo";

/**
 * /free-resources/[slug]: a resource page, or a job page
 * (/free-resources/stay-legal, /get-more-bookings, /know-my-numbers,
 * /save-time). Resource slugs can't use a job's slug (checked in admin).
 * Resources published later work straight away (rendered on first visit, then cached).
 */
export const instant = false;

export function generateStaticParams() {
  return [...jobOrder.map((k) => ({ slug: jobs[k].slug })), ...resourceSeed.map((r) => ({ slug: r.slug }))];
}

function resolve(d: PublicResourceData, slug: string) {
  const job = jobFromSlug(slug);
  if (job && jobs[job].slug === slug) return { kind: "job" as const, job, seo: jobSeo(job, d.settings, d.resources.filter((r) => r.job === job).length) };
  const r = d.resources.find((x) => x.slug === slug);
  return r ? { kind: "resource" as const, r, seo: resourceSeo(r, d.settings) } : null;
}

export async function generateMetadata({ params }: PageProps<"/free-resources/[slug]">): Promise<Metadata> {
  const x = resolve(await getPublicResourceData(), (await params).slug);
  return x ? createMetadata(x.seo) : { title: "Resource not found", robots: { index: false } };
}

export default async function FreeResourcePage({ params }: PageProps<"/free-resources/[slug]">) {
  const { slug } = await params;
  const d = await getPublicResourceData();
  const x = resolve(d, slug);
  if (!x) notFound();
  if (x.kind === "job") {
    const list = applyFilters(d.resources, { job: x.job, format: null });
    return (
      <PageShell seo={x.seo} flavor="resources-hub" schema={[itemListSchema(d.settings.jobPages[x.job].title, list)]}>
        <JobPage job={x.job} d={d} seo={x.seo} />
      </PageShell>
    );
  }
  const related = x.r.content.relatedResources.map((s) => d.resources.find((r) => r.slug === s)).filter((r) => r !== undefined).slice(0, 3);
  return (
    <PageShell seo={x.seo} flavor="resources" faq={x.r.content.faq.length ? x.r.content.faq : undefined} schema={[documentSchema(x.r), packItemsSchema(x.r)].filter((v) => v !== null)}>
      <ResourcePage r={x.r} seo={x.seo} related={related} today={d.today} emailToMe={d.settings.emailToMe} rulesLastChecked={d.rulesLastChecked} emergency={d.emergency} shared={Object.fromEntries(d.resources.map((x) => [x.slug, x.content.templates]))} published={d.resources.map((x) => x.slug)} intervals={d.intervals} />
    </PageShell>
  );
}
