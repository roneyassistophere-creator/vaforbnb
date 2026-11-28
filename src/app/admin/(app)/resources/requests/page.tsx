import { RequestsInbox } from "@/components/admin/resources/ResourceLists";
import { requireUser } from "@/lib/server/auth";
import { adminRequests } from "@/lib/server/resources";
import { ResourcesTabs } from "../_nav";

export default async function AdminResourceRequestsPage() {
  const user = await requireUser();
  const requests = await adminRequests();
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Resource requests</h1>
      <ResourcesTabs current="/admin/resources/requests" role={user.role} />
      <p className="m-0 text-sm text-ink-copy">Ideas sent from the “Request a resource” form. Emails are only shown to admins and are deleted when a request is closed (done or rejected).</p>
      <RequestsInbox requests={requests} role={user.role} />
    </div>
  );
}
