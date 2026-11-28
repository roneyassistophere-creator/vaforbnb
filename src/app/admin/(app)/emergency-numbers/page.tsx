import { saveEmergencyAction } from "@/app/admin/emergencyActions";
import { readEmergencyUncached } from "@/lib/server/emergency";
import { nationOrder } from "@/lib/resources/emergency";
import { requireUser } from "@/lib/server/auth";

const Field = ({ name, label, value, hint, optional }: { name: string; label: string; value: string; hint?: string; optional?: boolean }) => (
  <label className="grid gap-1 text-sm font-bold">
    {label}
    <input name={name} className="field min-h-11 font-normal" defaultValue={value} required={!optional} data-emergency-field={name} />
    {hint && <span className="text-[12px] font-normal text-muted">{hint}</span>}
  </label>
);

export default async function AdminEmergencyNumbersPage({ searchParams }: PageProps<"/admin/emergency-numbers">) {
  await requireUser("admin");
  const sp = await searchParams;
  const e = await readEmergencyUncached();
  return (
    <div className="grid max-w-[860px] gap-4">
      <h1 className="m-0 text-[28px] font-extrabold">Emergency numbers</h1>
      <p className="m-0 text-sm text-ink-copy">
        One stored copy feeds the <strong>Welcome guide builder</strong> and the <strong>Welcome book template</strong> resource. Saving changes both straight away; the resource then shows “Linked content has changed” until new files are uploaded. Every save is logged.
      </p>
      {sp.saved && (
        <p className="m-0 rounded-[12px] bg-green-100 px-4 py-3 text-sm font-bold text-green" role="status" data-saved>
          Saved. The Welcome guide builder and the Welcome book template use the new numbers now.
        </p>
      )}
      {typeof sp.error === "string" && (
        <p className="m-0 rounded-[12px] bg-coral-50 px-4 py-3 text-sm font-bold" role="alert">
          {sp.error}
        </p>
      )}
      <form action={saveEmergencyAction} className="grid gap-5 rounded-[18px] border border-line bg-white p-5" data-emergency-form>
        <fieldset className="grid gap-3 sm:grid-cols-3">
          <legend className="mb-2 text-[17px] font-extrabold">All UK</legend>
          {e.all.map((a) => (
            <Field key={a.id} name={`all.${a.id}`} label={a.label} value={a.number} />
          ))}
        </fieldset>
        {nationOrder.map((n) => (
          <fieldset key={n.id} className="grid gap-3 sm:grid-cols-3">
            <legend className="mb-2 text-[17px] font-extrabold">{n.label}</legend>
            <Field name={`${n.id}.medical`} label={e.nations[n.id].medical.label} value={e.nations[n.id].medical.number} />
            <Field name={`${n.id}.gas`} label={e.nations[n.id].gas.label} value={e.nations[n.id].gas.number} />
            <Field name={`${n.id}.power`} label={e.nations[n.id].power?.label ?? "Power cut (own number)"} value={e.nations[n.id].power?.number ?? ""} optional hint="Leave blank to use the all-UK power cut number." />
          </fieldset>
        ))}
        <label className="grid gap-1 text-sm font-bold">
          “If you smell gas” steps (one per line)
          <textarea name="gasSteps" rows={6} className="field font-normal" defaultValue={e.gasSteps.join("\n")} required data-emergency-field="gasSteps" />
        </label>
        <label className="grid max-w-[260px] gap-1 text-sm font-bold">
          Numbers checked on
          <input type="date" name="checked" className="field min-h-11 font-normal" defaultValue={e.checked} required data-emergency-field="checked" />
        </label>
        <div>
          <button type="submit" className="btn btn-coral min-h-11" data-emergency-save>
            Save emergency numbers
          </button>
        </div>
      </form>
    </div>
  );
}
