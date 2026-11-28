import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceEditor } from "@/components/admin/resources/ResourceEditor";
import { requireUser } from "@/lib/server/auth";
import { adminResource, adminResources, linkedChangesFor, ruleChangesFor } from "@/lib/server/resources";
import { serviceOptions, toolOptions } from "@/lib/resources/options";

export default async function EditResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [r, all] = await Promise.all([adminResource(id), adminResources()]);
  if (!r) notFound();
  const [ruleChanges, linkedChanges] = await Promise.all([ruleChangesFor(r), linkedChangesFor(r)]);
  const key = JSON.stringify([r.status, r.lastUpdated, r.content.changelog.length, r.files.map((f) => [f.id, f.archived, f.alt, f.sortOrder])]);
  return (
    <div className="grid gap-4">
      <Link href="/admin/resources" className="text-sm font-bold text-brand">
        ← All resources
      </Link>
      <h1 className="m-0 text-[28px] font-extrabold">{r.title}</h1>
      <ResourceEditor key={key} initial={r} others={all.map((x) => ({ id: x.id, slug: x.slug, title: x.title, status: x.status }))} tools={toolOptions()} services={serviceOptions()} role={user.role} ruleChanges={ruleChanges} linkedChanges={linkedChanges} />
    </div>
  );
}
