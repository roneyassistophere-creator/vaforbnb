import { PacksEditor } from "@/components/admin/resources/ResourceLists";
import { requireUser } from "@/lib/server/auth";
import { adminPacks, adminResources } from "@/lib/server/resources";
import { toolOptions } from "@/lib/resources/options";
import { ResourcesTabs } from "../_nav";

export default async function AdminPacksPage() {
  const user = await requireUser();
  const [packs, list] = await Promise.all([adminPacks(), adminResources()]);
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Starter packs</h1>
      <ResourcesTabs current="/admin/resources/packs" role={user.role} />
      <p className="m-0 text-sm text-ink-copy">Bundles of resources at /free-resources/packs/[slug]. A pack page only lists resources that are published; “Download all” zips their current files.</p>
      <PacksEditor packs={packs} resources={list.map((r) => ({ slug: r.slug, title: r.title, status: r.status }))} tools={toolOptions()} role={user.role} />
    </div>
  );
}
