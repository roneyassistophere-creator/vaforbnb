import { ResourceSettingsForm } from "@/components/admin/resources/ResourceSettingsForm";
import { requireUser } from "@/lib/server/auth";
import { readResourceSettingsUncached } from "@/lib/server/resources";
import { toolOptions } from "@/lib/resources/options";
import { ResourcesTabs } from "../_nav";

export default async function AdminResourceSettingsPage() {
  const user = await requireUser("admin");
  const settings = await readResourceSettingsUncached();
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Free resources settings</h1>
      <ResourcesTabs current="/admin/resources/settings" role={user.role} />
      <ResourceSettingsForm initial={settings} tools={toolOptions()} />
    </div>
  );
}
