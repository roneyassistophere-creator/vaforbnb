"use client";

import { useState } from "react";
import { PropertyPicker } from "@/components/tools/PropertyPicker";
import { cn } from "@/lib/cn";
import { checkMessage, type Content, type FieldDef, type Profile, type PropertyRec } from "@/lib/tools/guest-messages";

/** A field input by type: time, date, number, choice, text, or a secret with a show/hide eye. */
export function FieldInput({ id, def, value, placeholder, onChange }: { id: string; def: FieldDef; value: string; placeholder?: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  const base = "field min-h-12 w-full";
  if (def.type === "choice")
    return (
      <select id={id} className={base} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder ? `${placeholder} (My property)` : "Choose…"}</option>
        {(def.options ?? []).map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  if (def.type === "secret")
    return (
      <div className="flex gap-2">
        <input id={id} type={show ? "text" : "password"} autoComplete="off" className={base} value={value} placeholder={placeholder ? "•••• (from My property)" : undefined} onChange={(e) => onChange(e.target.value)} data-secret />
        <button type="button" className="grid min-h-12 min-w-12 place-items-center rounded-[12px] border border-line bg-white text-lg" aria-pressed={show} aria-label={`${show ? "Hide" : "Show"} ${def.label.toLowerCase()}`} onClick={() => setShow(!show)}>
          <span aria-hidden="true">{show ? "🙈" : "👁"}</span>
        </button>
      </div>
    );
  return <input id={id} type={def.type === "time" ? "time" : def.type === "date" ? "date" : "text"} inputMode={def.type === "number" ? "numeric" : undefined} className={base} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function SensitiveChip() {
  return <span className="inline-flex rounded-full bg-coral-50 px-2.5 py-1 text-[12px] font-bold text-brand">Sensitive: send privately, close to arrival</span>;
}

/** "My property": saved once on the device, fills every message. */
export function PropertyPanel({
  content,
  properties,
  activeId,
  onSelect,
  onAdd,
  onRename,
  onDelete,
  onChange,
  imports,
  notice,
  onUndo,
  storageOk,
}: {
  content: Content;
  properties: PropertyRec[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: (name: string) => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onChange: (key: string, value: string) => void;
  imports: { kind: string; label: string; onImport: () => void }[];
  notice: string;
  onUndo: () => void;
  storageOk: boolean;
}) {
  const active = properties.find((p) => p.id === activeId) ?? properties[0];
  const profile: Profile = active?.profile ?? {};
  const entries = Object.entries(content.fields).filter(([, f]) => f.profile);
  const filled = entries.filter(([, f]) => (profile[f.profile!] ?? "").trim()).length;
  const support = profile.supportHours ? checkMessage(profile.supportHours, { channel: "direct-email" }, content).issues.find((i) => i.type === "twentyFourSeven") : undefined;
  return (
    <details className="group rounded-[28px] border border-white bg-white open:border-grey-300" data-my-property>
      <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 [&::-webkit-details-marker]:hidden">
        <span className="text-[18px] font-bold">My property{active ? `: ${active.name}` : ""}</span>
        <span className="text-sm text-ink-copy">Save your property details once and they&apos;ll fill every message.</span>
        <span className="ml-auto text-[13px] font-bold text-muted">
          {filled} of {entries.length} filled <span aria-hidden="true">▾</span>
        </span>
      </summary>
      <div className="grid gap-4 border-t border-line p-5">
        <PropertyPicker properties={properties} activeId={active?.id ?? ""} onSelect={onSelect} onAdd={onAdd} onRename={onRename} onDelete={onDelete} deleteText={`Delete “${active?.name ?? ""}” and its details from this device?`} className="max-w-[420px]" />
        {imports.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {imports.map((i) => (
              <button key={i.kind} type="button" className="btn btn-outline min-h-11 px-3" onClick={i.onImport} data-import={i.kind}>
                {i.label}
              </button>
            ))}
          </div>
        )}
        {notice && (
          <p className="m-0 flex flex-wrap items-center gap-3 rounded-[12px] bg-green-25 px-3 py-2 text-sm" role="status" data-imported>
            {notice}
            <button type="button" className="min-h-11 font-bold underline" onClick={onUndo}>
              Undo
            </button>
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(([key, f]) => (
            <div key={key} className="grid content-start gap-1.5">
              <label htmlFor={`mp-${key}`} className="text-sm font-bold">
                {f.label}
              </label>
              {f.hint && <p className="m-0 text-[12px] text-muted">{f.hint}</p>}
              <FieldInput id={`mp-${key}`} def={f} value={profile[f.profile!] ?? ""} onChange={(v) => onChange(f.profile!, v)} />
              {f.type === "secret" && <SensitiveChip />}
              {key === "supportHours" && support && (
                <p className="m-0 text-[13px] font-bold text-amber" data-support-warning>
                  ⚠ {support.message}
                </p>
              )}
            </div>
          ))}
        </div>
        <p className={cn("m-0 text-[13px]", storageOk ? "text-muted" : "font-bold text-brand")}>{storageOk ? "Saved on this device only." : "This browser isn’t saving data, so your details will be lost when you leave."}</p>
      </div>
    </details>
  );
}
