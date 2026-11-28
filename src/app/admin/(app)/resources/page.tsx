import Link from "next/link";
import { NewResourceForm } from "@/components/admin/resources/ResourceLists";
import { StatusPill } from "@/components/admin/resources/fields";
import { requireUser } from "@/lib/server/auth";
import { adminResources, checkerRules, linkedChangesFor, readResourceSettingsUncached, ruleChangesFor } from "@/lib/server/resources";
import { currentFiles } from "@/lib/resources/logic";
import { formats, jobs, menuColumns } from "@/lib/resources/types";
import { ResourcesTabs } from "./_nav";

export default async function AdminResourcesPage() {
  const user = await requireUser();
  const [list, settings, checker] = await Promise.all([adminResources(), readResourceSettingsUncached(), checkerRules()]);
  const changed = new Set((await Promise.all(list.map(async (r) => ((await ruleChangesFor(r, checker)).length || (await linkedChangesFor(r)).length ? r.id : null)))).filter(Boolean));
  const col = (k: string | null) => menuColumns.find((m) => m.key === k)?.title ?? "–";
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Free resources</h1>
      <ResourcesTabs current="/admin/resources" role={user.role} />
      <p className="m-0 text-sm text-ink-copy">
        Checklists, templates, sheets and guides at /free-resources. Only <strong>published</strong> resources show on the site (menu, hub, packs, sitemap). Section live: <strong data-section-live>{settings.sectionLive ? "on" : "off"}</strong>
        {user.role === "admin" ? " (change it in Settings)" : ""}. Download counts are admin-only.
      </p>
      <NewResourceForm />
      <div className="overflow-x-auto rounded-[18px] border border-line bg-white">
        <table className="w-full min-w-[860px] border-collapse text-sm" data-resources-table>
          <thead>
            <tr className="text-left text-[12px] text-muted uppercase">
              <th className="px-4 py-2">Title</th>
              <th>Job</th>
              <th>Format</th>
              <th>Status</th>
              <th>Menu</th>
              <th>Files</th>
              <th>Last updated</th>
              <th className="pr-4 text-right">Downloads</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className="border-t border-line" data-row={r.slug}>
                <td className="px-4 py-2">
                  <Link href={`/admin/resources/${r.id}`} className="font-bold text-ink">
                    {r.title}
                  </Link>
                  {r.featured && <span className="ml-2 text-[12px] font-bold text-brand">Featured</span>}
                  {changed.has(r.id) && (
                    <span className="ml-2 rounded-md bg-coral-50 px-1.5 py-[1px] text-[12px] font-bold text-brand" data-rules-changed>
                      Linked content changed
                    </span>
                  )}
                  <span className="block text-[12px] text-muted">/{r.slug}</span>
                </td>
                <td>{jobs[r.job].t}</td>
                <td>{formats[r.format].label}</td>
                <td>
                  <StatusPill status={r.status} />
                </td>
                <td>
                  {col(r.menuColumn)}
                  {r.menuColumn ? ` · ${r.menuOrder}` : ""}
                </td>
                <td>{currentFiles(r.files).map((f) => `${f.formatLabel} v${f.version}`).join(", ") || "–"}</td>
                <td>{r.lastUpdated ?? "–"}</td>
                <td className="pr-4 text-right" data-downloads>
                  {r.downloads}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
