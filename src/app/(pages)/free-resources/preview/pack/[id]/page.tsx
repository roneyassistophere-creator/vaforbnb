import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { PackPage } from "@/components/resources/PackPage";
import { resourceSeed } from "@/data/resources.seed";
import { currentUser, requireUser } from "@/lib/server/auth";
import { createMetadata } from "@/lib/seo";
import { adminPacks, adminResources, getPublicResourceData } from "@/lib/server/resources";
import { packResources } from "@/lib/resources/logic";
import { itemListSchema, packSeo } from "../../../seo";

/**
 * /free-resources/preview/pack/[id]: a pack page exactly as it will look, for
 * signed-in admin users, whatever its status. Never indexed, never cached.
 */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/free-resources/preview/pack/[id]">): Promise<Metadata> {
  const robots = { index: false, follow: false };
  if (!(await currentUser())) return { title: "Preview", robots };
  const [{ id }, d] = await Promise.all([params, getPublicResourceData()]);
  const p = (await adminPacks()).find((x) => x.id === id);
  return p ? { ...createMetadata(packSeo(p, d.settings)), robots } : { title: "Preview", robots };
}

export default async function PackPreview({ params }: PageProps<"/free-resources/preview/pack/[id]">) {
  await requireUser();
  const { id } = await params;
  const [packs, d, all] = await Promise.all([adminPacks(), getPublicResourceData(), adminResources()]);
  const p = packs.find((x) => x.id === id);
  if (!p) notFound();
  const seo = { ...packSeo(p, d.settings), noIndex: true };
  const list = packResources(p, d.resources);
  const titles = { ...Object.fromEntries(resourceSeed.map((r) => [r.slug, r.title])), ...Object.fromEntries(all.map((r) => [r.slug, r.title])) };
  return (
    <PageShell seo={seo} flavor="resources" faq={p.content.faq.length ? p.content.faq : undefined} schema={[itemListSchema(p.title, list)]}>
      <div className="bg-ink px-4 py-2.5 text-center text-[14px] font-bold text-white" data-preview-banner>
        Preview · status: {p.status}
        {p.status !== "published" ? " · visitors can’t see this page yet" : ""}
      </div>
      <PackPage pack={p} list={list} seo={seo} today={d.today} published={d.resources} titles={titles} rulesLastChecked={d.rulesLastChecked} />
    </PageShell>
  );
}
