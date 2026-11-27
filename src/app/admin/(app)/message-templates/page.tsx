import { MessageTemplatesEditor } from "@/components/admin/MessageTemplatesEditor";
import { requireUser } from "@/lib/server/auth";
import { readMessageContentUncached } from "@/lib/server/messages";

export default async function AdminMessageTemplatesPage() {
  await requireUser();
  const { content, seeded } = await readMessageContentUncached();
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Message templates</h1>
      <p className="m-0 text-sm text-ink-copy">The Guest message generator builds every message from these templates. Each save is checked, bumps the library version and is logged; the free tool uses it straight away.</p>
      <MessageTemplatesEditor initial={content} seeded={seeded} />
    </div>
  );
}
