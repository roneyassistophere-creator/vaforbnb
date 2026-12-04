import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { PackPage } from "@/components/resources/PackPage";
import { packSeed, resourceSeed } from "@/data/resources.seed";
import { createMetadata } from "@/lib/seo";
import { getPublicResourceData } from "@/lib/server/resources";
import { packResources } from "@/lib/resources/logic";
import { itemListSchema, packSeo } from "../../seo";

/** /free-resources/packs/[slug]: a starter pack (its resources, each downloadable, plus "Download all"). */
export const instant = false;

export function generateStaticParams() {
  return packSeed.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/free-resources/packs/[slug]">): Promise<Metadata> {
  const [{ slug }, d] = await Promise.all([params, getPublicResourceData()]);
  const p = d.packs.find((x) => x.slug === slug);
  return p ? createMetadata(packSeo(p, d.settings)) : { title: "Pack not found", robots: { index: false } };
}

export default async function PackRoute({ params }: PageProps<"/free-resources/packs/[slug]">) {
  const { slug } = await params;
  const d = await getPublicResourceData();
  const p = d.packs.find((x) => x.slug === slug);
  if (!p) notFound();
  const seo = packSeo(p, d.settings);
  const list = packResources(p, d.resources);
  const titles = { ...Object.fromEntries(resourceSeed.map((r) => [r.slug, r.title])), ...Object.fromEntries(d.upcoming.map((u) => [u.slug, u.title])) };
  return (
    <PageShell seo={seo} flavor="resources" faq={p.content.faq.length ? p.content.faq : undefined} schema={[itemListSchema(p.title, list)]}>
      <PackPage pack={p} list={list} seo={seo} today={d.today} published={d.resources} titles={titles} rulesLastChecked={d.rulesLastChecked} />
    </PageShell>
  );
}
