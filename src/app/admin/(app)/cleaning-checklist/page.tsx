import { ChecklistLibraryEditor } from "@/components/admin/ChecklistLibraryEditor";
import { requireUser } from "@/lib/server/auth";
import { readChecklistLibraryUncached } from "@/lib/server/cleaningChecklist";

export default async function AdminCleaningChecklistPage() {
  await requireUser();
  const { library, seeded } = await readChecklistLibraryUncached();
  return (
    <div className="grid gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Cleaning checklist</h1>
      <p className="m-0 text-sm text-ink-copy">The Cleaning checklist generator builds every checklist from this library. Each save is checked, bumps the library version and is logged; the free tool uses it straight away.</p>
      <ChecklistLibraryEditor initial={library} seeded={seeded} />
    </div>
  );
}
