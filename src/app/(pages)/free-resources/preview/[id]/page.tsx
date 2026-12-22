import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { currentUser, requireUser } from "@/lib/server/auth";
import { createMetadata } from "@/lib/seo";
import { adminResource, getPublicResourceData } from "@/lib/server/resources";
import { documentSchema, packItemsSchema, resourceSeo } from "../../seo";

/**
 * /free-resources/preview/[id]: the resource page exactly as it will look,
 * for signed-in admin users, whatever its status (drafts included). Never
 * indexed, never cached.
 */
export const instant = false;
/** The real title and description (so they can be checked), only for signed-in users; never indexed. */
export async function generateMetadata({ params }: PageProps<"/free-resources/preview/[id]">): Promise<Metadata> {
  const robots = { index: false, follow: false };
  if (!(await currentUser())) return { title: "Preview", robots };
  const [{ id }, d] = await Promise.all([params, getPublicResourceData()]);
  const r = await adminResource(id);
  return r ? { ...createMetadata(resourceSeo(r, d.settings)), robots } : { title: "Preview", robots };
}

export default async function ResourcePreview({ params }: PageProps<"/free-resources/preview/[id]">) {
  await requireUser();
  const { id } = await params;
  const [r, d] = await Promise.all([adminResource(id), getPublicResourceData()]);
  if (!r) notFound();
  const seo = { ...resourceSeo(r, d.settings), noIndex: true };
  const related = r.content.relatedResources.map((s) => d.resources.find((x) => x.slug === s)).filter((x) => x !== undefined).slice(0, 3);
  return (
    <PageShell seo={seo} flavor="resources" faq={r.content.faq.length ? r.content.faq : undefined} schema={[documentSchema(r), packItemsSchema(r)].filter((v) => v !== null)}>
      <div className="bg-ink px-4 py-2.5 text-center text-[14px] font-bold text-white" data-preview-banner>
        Preview · status: {r.status}
        {r.status !== "published" ? " · visitors can’t see this page yet" : ""}
      </div>
      <ResourcePage r={r} seo={seo} related={related} today={d.today} emailToMe={d.settings.emailToMe} rulesLastChecked={d.rulesLastChecked} emergency={d.emergency} shared={Object.fromEntries(d.resources.map((x) => [x.slug, x.content.templates]))} published={d.resources.map((x) => x.slug)} intervals={d.intervals} />
    </PageShell>
  );
}
