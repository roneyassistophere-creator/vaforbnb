"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { saveChecklistLibraryAction } from "@/app/admin/checklistActions";
import { cn } from "@/lib/cn";
import { coverage, validateItem, validateLibrary, type CleanType, type Library, type LibraryItem } from "@/lib/tools/cleaning-checklist";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      {hint && <p className="m-0 text-[12px] text-muted">{hint}</p>}
      {children}
    </div>
  );
}

/** A JSON text box that only applies valid JSON. */
function JsonBox({ id, label, hint, value, onApply, rows = 6 }: { id: string; label: string; hint?: string; value: unknown; onApply: (v: unknown) => string | null; rows?: number }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [err, setErr] = useState("");
  return (
    <Field id={id} label={label} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        className="field p-3 font-mono text-[12px]"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          try {
            const r = onApply(text.trim() ? JSON.parse(text) : undefined);
            setErr(r ?? "");
          } catch {
            setErr("That isn't valid JSON.");
          }
        }}
      />
      {err && <p className="m-0 text-[13px] font-bold text-brand">{err}</p>}
    </Field>
  );
}

const blankItem = (area: string): LibraryItem => ({ id: `new-${Math.random().toString(36).slice(2, 6)}`, area, text: "", order: 99, frequency: "every-clean", cleanTypes: ["turnover"], photo: "none", safety: false, minutes: 2 }) as LibraryItem;

export function ChecklistLibraryEditor({ initial, seeded }: { initial: Library; seeded: boolean }) {
  const router = useRouter();
  const [lib, setLib] = useState<Library>(initial);
  const [tab, setTab] = useState<"items" | "languages" | "settings">("items");
  const [area, setArea] = useState(lib.areas[0]?.id ?? "");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string>(() => lib.items.find((i) => i.area === (lib.areas[0]?.id ?? ""))?.id ?? "");
  const [msg, setMsg] = useState<{ text: string; ok: boolean; errors?: string[] }>({ text: "", ok: true });
  const [pending, start] = useTransition();
  const all = useMemo(() => validateLibrary(lib), [lib]);
  const list = lib.items.filter((i) => (q.trim() ? i.text.toLowerCase().includes(q.trim().toLowerCase()) || i.id.includes(q.trim().toLowerCase()) : i.area === area)).sort((a, b) => a.area.localeCompare(b.area) || a.order - b.order);
  const item = lib.items.find((i) => i.id === sel);
  const errors = item ? validateItem(item, lib) : [];
  const setItem = (patch: Partial<LibraryItem>) => {
    setLib((l) => ({ ...l, items: l.items.map((i) => (i.id === sel ? ({ ...i, ...patch } as LibraryItem) : i)) }));
    if (patch.id) setSel(patch.id);
  };

  return (
    <div className="grid gap-4" data-checklist-admin>
      {!seeded && <p className="m-0 rounded-[12px] bg-amber-50 p-3 text-sm">The library isn&apos;t in the database yet, so you&apos;re seeing the built-in version. Saving stores it.</p>}
      <div role="tablist" aria-label="Checklist library" className="flex flex-wrap gap-2">
        {(
          [
            ["items", "Items"],
            ["languages", "Translations"],
            ["settings", "Areas and settings"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("min-h-11 rounded-[10px] px-4 text-sm font-bold", tab === id ? "bg-ink text-white" : "bg-fog text-ink")} data-admin-tab={id}>
            {label}
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <section className="grid content-start gap-3 rounded-[18px] border border-line bg-white p-4">
            <Field id="cl-area" label="Area">
              <select id="cl-area" className="field min-h-11" value={area} onChange={(e) => setArea(e.target.value)}>
                {lib.areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} ({lib.items.filter((i) => i.area === a.id).length})
                  </option>
                ))}
              </select>
            </Field>
            <Field id="cl-search" label="Search all items">
              <input id="cl-search" type="search" className="field min-h-11" value={q} onChange={(e) => setQ(e.target.value)} />
            </Field>
            <ul className="m-0 grid max-h-[560px] list-none gap-1 overflow-y-auto p-0">
              {list.map((i) => (
                <li key={i.id}>
                  <button type="button" onClick={() => setSel(i.id)} aria-current={i.id === sel ? "true" : undefined} className={cn("min-h-11 w-full rounded-[10px] px-3 py-1.5 text-left text-[13px]", i.id === sel ? "bg-ink text-white" : "bg-fog")} data-admin-item={i.id}>
                    {i.safety ? "🛡 " : ""}
                    {i.text || "(no text yet)"}
                    <span className="block text-[11px] opacity-75">
                      {i.frequency} · {i.cleanTypes.join(", ")} · {i.minutes} min
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn btn-outline min-h-11 px-3"
              onClick={() => {
                const n = blankItem(area);
                setLib((l) => ({ ...l, items: [...l.items, n] }));
                setSel(n.id);
              }}
              data-add-item
            >
              Add an item
            </button>
          </section>

          {item ? (
            <section className="grid content-start gap-3 rounded-[18px] border border-line bg-white p-4" data-item-form>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="cl-id" label="Id">
                  <input id="cl-id" className="field min-h-11" value={item.id} onChange={(e) => setItem({ id: e.target.value })} />
                </Field>
                <Field id="cl-item-area" label="Area">
                  <select id="cl-item-area" className="field min-h-11" value={item.area} onChange={(e) => setItem({ area: e.target.value })}>
                    {lib.areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field id="cl-text" label="Task text">
                <textarea id="cl-text" rows={2} className="field p-3" value={item.text} onChange={(e) => setItem({ text: e.target.value })} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-4">
                <Field id="cl-order" label="Order">
                  <input id="cl-order" inputMode="numeric" className="field min-h-11" value={String(item.order)} onChange={(e) => setItem({ order: Number(e.target.value) })} />
                </Field>
                <Field id="cl-freq" label="Frequency">
                  <select id="cl-freq" className="field min-h-11" value={item.frequency} onChange={(e) => setItem({ frequency: e.target.value as LibraryItem["frequency"] })}>
                    {["every-clean", "weekly", "monthly", "quarterly"].map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </Field>
                <Field id="cl-photo" label="Photo">
                  <select id="cl-photo" className="field min-h-11" value={item.photo} onChange={(e) => setItem({ photo: e.target.value as LibraryItem["photo"] })}>
                    {["none", "before", "after", "both"].map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </Field>
                <Field id="cl-min" label="Minutes (assumption)">
                  <input id="cl-min" inputMode="numeric" className="field min-h-11" value={String(item.minutes)} onChange={(e) => setItem({ minutes: Number(e.target.value) })} />
                </Field>
              </div>
              <fieldset className="m-0 border-none p-0">
                <legend className="mb-1 p-0 text-sm font-bold">Clean types</legend>
                <div className="flex flex-wrap gap-x-4">
                  {lib.cleanTypes.map((t) => (
                    <label key={t.id} className="flex min-h-11 items-center gap-2 text-sm">
                      <input type="checkbox" className="size-5" checked={item.cleanTypes.includes(t.id)} onChange={(e) => setItem({ cleanTypes: (e.target.checked ? [...item.cleanTypes, t.id] : item.cleanTypes.filter((x) => x !== t.id)) as CleanType[] })} />
                      {t.label}
                    </label>
                  ))}
                </div>
                <p className="m-0 text-[12px] text-muted">Turnover items also appear in deep cleans; weekly, monthly and quarterly items appear only in deep cleans.</p>
              </fieldset>
              <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
                <input type="checkbox" className="size-5" checked={item.safety} onChange={(e) => setItem({ safety: e.target.checked })} />
                Safety check (locked: hosts must confirm to remove it)
              </label>
              <JsonBox key={`aw-${item.id}`} id="cl-applies" label="Applies when (JSON)" hint={`Setup keys: ${lib.conditionKeys.join(", ")}. Example: {"appliance":"dishwasher"}`} value={item.appliesWhen ?? {}} rows={2} onApply={(v) => (setItem({ appliesWhen: v && Object.keys(v as object).length ? (v as LibraryItem["appliesWhen"]) : undefined }), null)} />
              <Field id="cl-notes" label="Notes for the cleaner" hint="Or the name of a stored text, such as hotTubGuidance or flushGuidance.">
                <input id="cl-notes" className="field min-h-11" value={item.notes ?? ""} onChange={(e) => setItem({ notes: e.target.value || undefined })} />
              </Field>
              {lib.languages.map((l) => (
                <Field key={l.code} id={`cl-tr-${l.code}`} label={`Translation: ${l.label}${l.approved ? "" : " (not approved yet)"}`}>
                  <input id={`cl-tr-${l.code}`} className="field min-h-11" value={item.translations?.[l.code] ?? ""} onChange={(e) => setItem({ translations: { ...(item.translations ?? {}), [l.code]: e.target.value } })} />
                </Field>
              ))}
              <div data-item-errors aria-live="polite">
                {errors.length ? (
                  <ul className="m-0 grid gap-1 rounded-[12px] bg-coral-50 p-3 pl-7 text-sm text-brand">
                    {errors.map((e) => (
                      <li key={e}>✕ {e}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 text-sm font-bold text-green">✓ This item passes the checks.</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline min-h-11 justify-self-start px-3"
                onClick={() => {
                  if (!window.confirm("Delete this item from the library?")) return;
                  setLib((l) => ({ ...l, items: l.items.filter((i) => i.id !== sel) }));
                  setSel("");
                }}
              >
                Delete item
              </button>
            </section>
          ) : (
            <p className="text-sm">Choose an item, or add one.</p>
          )}
        </div>
      )}

      {tab === "languages" && (
        <section className="grid gap-4 rounded-[18px] border border-line bg-white p-5">
          <table className="w-full border-collapse text-sm" data-coverage>
            <caption className="mb-2 text-left text-base font-extrabold">Coverage</caption>
            <thead className="text-[12px] text-muted uppercase">
              <tr>
                <th className="py-1 text-left">Language</th>
                <th className="py-1 text-left">Items translated</th>
                <th className="py-1 text-left">Offered to hosts</th>
              </tr>
            </thead>
            <tbody>
              {lib.languages.map((l) => (
                <tr key={l.code} className="border-t border-line">
                  <th scope="row" className="py-2 text-left font-bold">
                    {l.label} <span className="font-normal text-muted">({l.code})</span>
                  </th>
                  <td className="py-2" data-coverage-of={l.code}>
                    {Math.round(coverage(lib, l.code) * 100)}%
                  </td>
                  <td className="py-2">
                    <label className="flex min-h-11 items-center gap-2">
                      <input type="checkbox" className="size-5" checked={l.approved} onChange={(e) => setLib((x) => ({ ...x, languages: x.languages.map((y) => (y.code === l.code ? { ...y, approved: e.target.checked } : y)) }))} data-approve={l.code} />
                      Approved (checked by a fluent speaker)
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <JsonBox
            id="cl-languages"
            label="Languages: headings and labels (JSON)"
            hint="Add a language with a code (for example ro), a label, approved: false, and translated headings and labels. Item texts are translated on the Items tab."
            value={lib.languages}
            rows={14}
            onApply={(v) => {
              if (!Array.isArray(v)) return "Keep a list of languages.";
              setLib((x) => ({ ...x, languages: v as Library["languages"] }));
              return null;
            }}
          />
        </section>
      )}

      {tab === "settings" && (
        <section className="grid gap-4 rounded-[18px] border border-line bg-white p-5 md:grid-cols-2">
          <div className="grid content-start gap-2">
            <p className="m-0 text-sm font-bold">Area order</p>
            <ol className="m-0 grid list-none gap-1 p-0">
              {lib.areas.map((a, i) => (
                <li key={a.id} className="flex items-center gap-2 rounded-[10px] bg-fog px-3">
                  <span className="flex-1 text-sm">{a.label}</span>
                  <button type="button" aria-label={`Move ${a.label} up`} className="min-h-11 min-w-11" disabled={i === 0} onClick={() => setLib((x) => { const ar = [...x.areas]; [ar[i - 1], ar[i]] = [ar[i], ar[i - 1]]; return { ...x, areas: ar }; })}>
                    ↑
                  </button>
                  <button type="button" aria-label={`Move ${a.label} down`} className="min-h-11 min-w-11" disabled={i === lib.areas.length - 1} onClick={() => setLib((x) => { const ar = [...x.areas]; [ar[i + 1], ar[i]] = [ar[i], ar[i + 1]]; return { ...x, areas: ar }; })}>
                    ↓
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid content-start gap-3">
            <Field id="cl-naming" label="Photo naming format">
              <input id="cl-naming" className="field min-h-11" value={lib.rules.photoNaming} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, photoNaming: e.target.value } }))} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="cl-days" label="Pre-arrival: days empty before flushing" hint="VERIFY against HSE legionella guidance.">
                <input id="cl-days" inputMode="numeric" className="field min-h-11" value={String(lib.rules.prearrival.emptyDays)} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, prearrival: { ...x.rules.prearrival, emptyDays: Number(e.target.value) } } }))} />
              </Field>
              <Field id="cl-run" label="Run time (minutes)">
                <input id="cl-run" inputMode="numeric" className="field min-h-11" value={String(lib.rules.prearrival.runMinutes)} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, prearrival: { ...x.rules.prearrival, runMinutes: Number(e.target.value) } } }))} />
              </Field>
            </div>
            {(["flushGuidance", "hotTubGuidance", "summary"] as const).map((k) => (
              <Field key={k} id={`cl-${k}`} label={k === "summary" ? "Phone summary format" : k === "flushGuidance" ? "Flushing guidance (VERIFY)" : "Hot tub guidance (VERIFY)"}>
                <textarea id={`cl-${k}`} rows={3} className="field p-3 text-[13px]" value={lib.rules[k]} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, [k]: e.target.value } }))} />
              </Field>
            ))}
            <JsonBox id="cl-restock" label="Default restock list (JSON)" value={lib.defaultRestock} onApply={(v) => (Array.isArray(v) ? (setLib((x) => ({ ...x, defaultRestock: v as Library["defaultRestock"] })), null) : "Keep a list of { name, par }.")} />
          </div>
        </section>
      )}

      <div className="sticky bottom-0 grid gap-2 rounded-[18px] border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-coral min-h-12"
            disabled={pending}
            data-save-library
            onClick={() =>
              start(async () => {
                const r = await saveChecklistLibraryAction(lib);
                setMsg({ text: r.message, ok: r.ok, errors: r.errors });
                if (r.ok && r.version) setLib((x) => ({ ...x, library: { ...x.library, version: r.version! } }));
                router.refresh();
              })
            }
          >
            Save the library
          </button>
          <span className="text-sm text-ink-copy">
            Version {lib.library.version} · {lib.items.length} items · {all.length ? `${all.length} ${all.length === 1 ? "problem" : "problems"} to fix` : "no problems"}
          </span>
          {msg.text && (
            <p className={cn("m-0 text-sm font-bold", msg.ok ? "text-green" : "text-brand")} role="status">
              {msg.text}
            </p>
          )}
        </div>
        {(msg.errors ?? all).length > 0 && (
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Show the problems</summary>
            <ul className="m-0 grid gap-1 pl-5 text-sm">
              {(msg.errors ?? all).slice(0, 50).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
