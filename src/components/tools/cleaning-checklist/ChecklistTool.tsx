"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { PageView } from "@/components/tools/print/PageView";
import { PropertyPicker } from "@/components/tools/PropertyPicker";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { runKey, storageKey, toolSlug } from "@/content/tools/cleaningChecklistId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import type { Figures } from "@/lib/tools/figures";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import type { Doc } from "@/lib/tools/print-layout";
import {
  addHistory,
  approvedLanguages,
  buildChecklist,
  checklistHandoffData,
  checklistText,
  coverage,
  defaultSetup,
  duplicateProperty,
  editText,
  emptyEdits,
  exampleSetup,
  importSetup,
  moveItem,
  newId,
  placeItem,
  readContent,
  removeItem,
  resetOrder,
  restoreRemoved,
  roomsHandoffData,
  type HostEdits,
  type ImportSource,
  type Photo,
  type PropertyRec,
  type Run,
  type Section,
  type Setup,
} from "@/lib/tools/cleaning-checklist";
import { downloadChecklistPdf, layoutPdf } from "./exports";
import { newRun, PhoneMode } from "./PhoneMode";

const SOURCES = [
  { kind: "property-rooms", label: "Photo shot list" },
  { kind: "listing-text", label: "Description" },
  { kind: "welcome-guide", label: "Welcome guide" },
  { kind: "linen-par", label: "Linen and supplies" },
];
const anyData = (x: unknown) => (x && typeof x === "object" ? x : null);
const blank = (c: ReturnType<typeof readContent>): PropertyRec => ({ id: "main", name: "My property", setup: defaultSetup(c), edits: emptyEdits(), history: [] });

function Step({ n, title, done, open, onToggle, children, id }: { n: number; title: string; done: boolean; open: boolean; onToggle: (o: boolean) => void; children: ReactNode; id: string }) {
  return (
    <details className="group rounded-[18px] border border-line bg-white open:border-grey-300" open={open} onToggle={(e) => onToggle(e.currentTarget.open)} data-step={id}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 md:px-5 [&::-webkit-details-marker]:hidden">
        <span className={cn("grid size-7 flex-none place-items-center rounded-full text-[13px] font-bold", done ? "bg-green-100 text-green" : "bg-violet-50 text-violet")} aria-hidden="true">
          {done ? "✓" : n}
        </span>
        <span className="flex-1 text-[16px] font-bold">
          Step {n}: {title}
          {done && <span className="sr-only-label"> (done)</span>}
        </span>
        <span aria-hidden="true" className="text-muted group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="grid gap-4 border-t border-line px-4 py-4 md:px-5">{children}</div>
    </details>
  );
}

function Stepper({ label, value, min, max, onChange, id }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; id: string }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-bold" id={`${id}-l`}>
        {label}
      </span>
      <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-l`}>
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line text-lg disabled:opacity-40" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} data-minus={id}>
          −
        </button>
        <span className="w-8 text-center text-[18px] font-bold" aria-live="polite" data-value={id}>
          {value}
        </span>
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line text-lg disabled:opacity-40" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} data-plus={id}>
          +
        </button>
      </div>
    </div>
  );
}

function Checks({ legend, options, value, onChange, name }: { legend: string; options: { id: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; name: string }) {
  return (
    <fieldset className="m-0 border-none p-0">
      <legend className="mb-2 p-0 text-sm font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line bg-white px-3.5 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
            <input type="checkbox" className="size-4 accent-ink" checked={value.includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((x) => x !== o.id))} data-check={`${name}-${o.id}`} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Radios<T extends string>({ legend, options, value, onChange, name }: { legend: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; name: string }) {
  return (
    <fieldset className="m-0 border-none p-0">
      <legend className="mb-2 p-0 text-sm font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line bg-white px-3.5 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
            <input type="radio" name={name} className="size-4 accent-ink" checked={value === o.id} onChange={() => onChange(o.id)} data-radio={`${name}-${o.id}`} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ChecklistTool({ figures }: { figures: Figures }) {
  const c = useMemo(() => readContent(figures), [figures]);
  const [props, setProps] = useState<PropertyRec[]>(() => [blank(c)]);
  const [activeId, setActiveId] = useState("main");
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [open, setOpen] = useState<Record<string, boolean>>({ property: true, rooms: false, type: false });
  const [example, setExample] = useState(false);
  const [found, setFound] = useState<(ImportSource & { label: string })[]>([]);
  const [notice, setNotice] = useState<{ text: string; prev: Setup } | null>(null);
  const [editing, setEditing] = useState<{ key: string; text: string } | null>(null);
  const [adding, setAdding] = useState<{ section: string; text: string; photo: Photo; minutes: string } | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [perArea, setPerArea] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState<Doc | null>(null);
  const [previewOn, setPreviewOn] = useState(false);
  const [page, setPage] = useState(0);
  const [runs, setRuns] = useState<Record<string, Run>>({});
  const [phone, setPhone] = useState(false);

  const p = props.find((x) => x.id === activeId) ?? props[0];
  const setup = p.setup;
  const edits = p.edits;
  const update = (patch: Partial<PropertyRec>) => setProps((ps) => ps.map((x) => (x.id === p.id ? { ...x, ...patch } : x)));
  const set = (patch: Partial<Setup>) => update({ setup: { ...setup, ...patch } });
  const setEdits = (e: HostEdits) => update({ edits: e });
  const list = useMemo(() => buildChecklist(setup, c, edits), [setup, c, edits]);
  const langs = approvedLanguages(c);
  const run = runs[p.id] ?? newRun(setup);

  useEffect(() => {
    const saved = deviceStorage.read<{ activeId?: string; properties?: PropertyRec[]; example?: boolean }>(storageKey);
    const ok = (x: PropertyRec) => x && typeof x.id === "string" && x.setup && x.edits;
    const list0 = (saved?.properties ?? []).filter(ok).map((x) => ({ ...x, setup: { ...defaultSetup(c), ...x.setup, options: { ...defaultSetup(c).options, ...x.setup.options } }, edits: { ...emptyEdits(), ...x.edits }, history: Array.isArray(x.history) ? x.history.slice(0, 10) : [] }));
    const next = list0.length ? list0 : [blank(c)];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the device once after mount
    setProps(next);
    setActiveId(saved?.activeId && next.some((x) => x.id === saved.activeId) ? saved.activeId : next[0].id);
    setExample(saved?.example === true);
    setRuns(deviceStorage.read<Record<string, Run>>(runKey) ?? {});
    setFound(
      SOURCES.flatMap((s) => {
        const h = readHandoffData(s.kind, anyData);
        // Skip what this tool shared itself.
        return h && h.source !== toolSlug ? [{ kind: s.kind, source: h.source, data: h.data, label: s.label }] : [];
      }),
    );
    setReady(true);
    track("tool_opened", toolSlug);
  }, [c]);

  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStorageOk(deviceStorage.write(storageKey, { v: 1, activeId, properties: props, example }));
    // Share beds and rooms for the Linen and supplies calculator (not tasks or notes).
    const active = props.find((x) => x.id === activeId) ?? props[0];
    if (!example) writeHandoff(makeHandoff("property-rooms", toolSlug, roomsHandoffData(active.setup)));
  }, [ready, props, activeId, example]);
  useEffect(() => {
    if (ready) deviceStorage.write(runKey, runs);
  }, [ready, runs]);
  useEffect(() => {
    if (ready) track("checklist_built", toolSlug, { type: setup.cleanType, band: list.counts.tasks < 30 ? "small" : list.counts.tasks < 60 ? "medium" : "large" });
  }, [ready, setup.cleanType, list.counts.tasks]);

  // Paginated preview of the PDF (laid out with the PDF's own metrics).
  useEffect(() => {
    if (!previewOn) return;
    let live = true;
    const t = setTimeout(() => layoutPdf(list, setup, edits, c, { onePagePerArea: perArea }).then((d) => live && (setPreview(d), setPage((x) => Math.min(x, d.pages.length - 1)))), 200);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [previewOn, list, setup, edits, c, perArea]);

  const runImport = () => {
    const r = importSetup(setup, found, c);
    setFound([]);
    if (!r.imported.length) {
      setMsg("Nothing new to import: we kept everything you'd already set.");
      return;
    }
    setNotice({ text: `Imported from the ${r.imported.map((i) => i.tool).join(" and the ")}.`, prev: setup });
    set(r.setup);
    for (const i of r.imported) track("import_used", toolSlug, { type: i.kind, count: i.fields.length });
  };

  const setBedrooms = (n: number) => {
    const b = [...setup.bedrooms];
    while (b.length < n) b.push({ name: "", bed: "double", ensuite: false });
    set({ bedrooms: b.slice(0, n) });
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadChecklistPdf(list, setup, edits, c, { onePagePerArea: perArea });
      track("file_downloaded", toolSlug, { type: "pdf" });
      if (setup.language !== "en") track("language_used", toolSlug, { type: setup.language });
    } finally {
      setBusy(false);
    }
  };

  const fee = toolById("cleaning-fee-calculator");
  const linen = toolById("linen-and-supplies-calculator");

  const row = (sec: Section, it: Section["items"][number], i: number) => {
    const isEditing = editing?.key === it.key;
    return (
      <li
        key={it.key}
        draggable
        onDragStart={() => setDrag(it.key)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (drag) setEdits(placeItem(edits, sec, drag, it.key));
          setDrag(null);
        }}
        className="flex min-w-0 items-start gap-2 border-t border-line py-1.5 first:border-t-0"
        data-item={it.key}
      >
        <span aria-hidden="true" className="mt-3 size-4 flex-none rounded-[4px] border-2 border-ink" />
        <div className="min-w-0 flex-1 py-2">
          {isEditing ? (
            <div className="grid gap-2">
              <label className="grid gap-1 text-[13px] font-bold">
                Task text
                <input className="field min-h-11 font-normal" value={editing.text} onChange={(e) => setEditing({ key: it.key, text: e.target.value })} data-edit-input />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-coral min-h-11 px-3"
                  onClick={() => {
                    setEdits(editText(edits, it.key, editing.text));
                    setEditing(null);
                  }}
                  data-save-edit
                >
                  Save
                </button>
                <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="m-0 text-[15px] leading-snug">
              {it.text}
              {it.en && <span className="ml-1 text-[12px] text-muted">(EN)</span>}
              {it.custom && <span className="ml-1.5 rounded-md bg-fog px-1.5 text-[11px] font-bold">YOUR TASK</span>}
            </p>
          )}
          <p className="m-0 mt-1 flex flex-wrap gap-x-3 text-[12px]">
            {it.photo !== "none" && (
              <span className="font-bold text-violet" data-photo-icon={it.photo}>
                📷 Photo point: {it.photo === "both" ? "before and after" : it.photo}
              </span>
            )}
            {it.safety && (
              <span className="font-bold text-brand" data-safety-icon>
                🛡 Safety check
              </span>
            )}
            <span className="text-muted">{it.minutes} min</span>
          </p>
        </div>
        {sec.area !== "report" && !isEditing && (
          <div className="flex flex-none items-center">
            <button type="button" className="grid min-h-11 min-w-10 place-items-center rounded-[8px] text-[13px] font-bold underline" onClick={() => setEditing({ key: it.key, text: it.text })} aria-label={`Edit: ${it.text}`} data-edit={it.key}>
              Edit
            </button>
            <button type="button" className="grid min-h-11 min-w-9 place-items-center rounded-[8px] disabled:opacity-30" aria-label={`Move up: ${it.text}`} disabled={i === 0} onClick={() => setEdits(moveItem(edits, sec, it.key, -1))} data-up={it.key}>
              ↑
            </button>
            <button type="button" className="grid min-h-11 min-w-9 place-items-center rounded-[8px] disabled:opacity-30" aria-label={`Move down: ${it.text}`} disabled={i === sec.items.length - 1} onClick={() => setEdits(moveItem(edits, sec, it.key, 1))} data-down={it.key}>
              ↓
            </button>
            <button
              type="button"
              className="grid min-h-11 min-w-10 place-items-center rounded-[8px] text-muted"
              aria-label={`Remove: ${it.text}`}
              onClick={() => {
                if (it.safety && !window.confirm("This is a safety check. Remove anyway?")) return;
                setEdits(removeItem(edits, it.key));
              }}
              data-remove={it.key}
            >
              ✕
            </button>
          </div>
        )}
      </li>
    );
  };

  const summary = (
    <div className="grid gap-3" data-summary-panel>
      <p className="m-0 text-[15px] font-bold" data-counts>
        {list.counts.tasks} tasks · {list.counts.photos} photo points · {list.counts.safety} safety checks · {list.estimate}
      </p>
      <p className="m-0 text-[12px] text-muted">Times are our starting assumptions. Agree real timings with your cleaner.</p>
      {list.removedSafety > 0 && (
        <p className="m-0 flex flex-wrap items-center gap-2 rounded-[10px] bg-coral-50 px-3 py-2 text-[13px] font-bold" data-removed-safety>
          Safety checks removed: {list.removedSafety}
          <button type="button" className="min-h-11 underline" onClick={() => setEdits(restoreRemoved(edits))}>
            Restore removed items
          </button>
        </p>
      )}
      {setup.options.restock && (
        <p className="m-0 text-[13px]" data-restock-summary>
          Restock: {setup.restock.length} items to keep topped up.
        </p>
      )}
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-ink" checked={perArea} onChange={(e) => setPerArea(e.target.checked)} />
        One page per area (otherwise compact)
      </label>
      <button type="button" className="btn btn-coral min-h-12" onClick={download} disabled={busy} data-download-pdf>
        {busy ? "Making your PDF…" : "Download the PDF"}
      </button>
      <button
        type="button"
        className="btn btn-outline min-h-11"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(checklistText(list, setup, edits, c));
            setMsg("Checklist copied as text.");
            track("file_downloaded", toolSlug, { type: "text" });
          } catch {
            setMsg("Copy didn't work in this browser.");
          }
        }}
        data-copy-text
      >
        Copy as text
      </button>
      <button type="button" className="btn btn-outline min-h-11" onClick={() => setPreviewOn((v) => !v)} aria-expanded={previewOn} data-preview-toggle>
        {previewOn ? "Hide preview" : "Preview the PDF"}
      </button>
      <button
        type="button"
        className="min-h-11 text-left text-sm font-bold underline"
        onClick={() => {
          const ok = writeHandoff(makeHandoff("cleaning-checklist", toolSlug, checklistHandoffData(list, setup)));
          track("handoff_clicked", toolSlug, { type: "cleaning-fee" });
          if (ok && fee && isLive(fee)) window.location.href = toolLink(fee);
          else setMsg(ok ? "Saved on this device for the Cleaning fee calculator." : "This browser isn't saving data.");
        }}
        data-send-fee
      >
        Send time estimate to the Cleaning fee calculator →
      </button>
      {msg && (
        <p className="m-0 text-sm font-bold" role="status">
          {msg}
        </p>
      )}
    </div>
  );

  return (
    <div className="grid gap-6" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      {found.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-[18px] border border-violet bg-violet-25 p-4" data-import-banner>
          <p className="m-0 flex-1 text-[15px] font-bold">We found details from your {found.map((f) => f.label).join(" / ")}. Import them?</p>
          <button type="button" className="btn btn-coral min-h-11 px-4" onClick={runImport} data-import-all>
            Import
          </button>
          <button type="button" className="min-h-11 px-2 text-sm font-bold underline" onClick={() => setFound([])}>
            Dismiss
          </button>
        </div>
      )}
      {notice && (
        <p className="m-0 flex flex-wrap items-center gap-3 rounded-[12px] bg-green-25 px-4 py-2 text-sm" role="status" data-imported>
          {notice.text}
          <button
            type="button"
            className="min-h-11 font-bold underline"
            onClick={() => {
              set(notice.prev);
              setNotice(null);
            }}
          >
            Undo import
          </button>
        </p>
      )}
      {example && (
        <p className="m-0 rounded-[12px] bg-violet-50 px-4 py-3 text-sm font-semibold" data-example-banner>
          {c.example.note}
        </p>
      )}

      {/* Setup */}
      <div className="grid gap-3">
        <Step n={1} id="property" title="Property" done={!!setup.propertyName.trim()} open={open.property} onToggle={(o) => setOpen((x) => ({ ...x, property: o }))}>
          <label className="grid gap-1.5 text-sm font-bold">
            Property name
            <input className="field min-h-12 font-normal" value={setup.propertyName} maxLength={80} onChange={(e) => set({ propertyName: e.target.value })} data-property-name />
          </label>
          <PropertyPicker
            properties={props.map((x) => ({ id: x.id, name: x.name }))}
            activeId={p.id}
            onSelect={setActiveId}
            onAdd={(name) => {
              const x = { ...blank(c), id: newId(), name: name.trim() || "New property" };
              setProps((ps) => [...ps, x]);
              setActiveId(x.id);
            }}
            onRename={(name) => update({ name: name.trim() || p.name })}
            onDelete={() => {
              const rest = props.filter((x) => x.id !== p.id);
              const next = rest.length ? rest : [blank(c)];
              setProps(next);
              setActiveId(next[0].id);
            }}
            deleteText={`Delete the checklist for “${p.name}” from this device?`}
            className="max-w-[420px]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline min-h-11 px-4"
              onClick={() => {
                const copy = duplicateProperty(p);
                setProps((ps) => [...ps, copy]);
                setActiveId(copy.id);
                setMsg(`Made “${copy.name}”, with your edits. Changes to it won't affect the original.`);
              }}
              data-duplicate
            >
              Duplicate checklist
            </button>
            <button
              type="button"
              className="btn btn-outline min-h-11 px-4"
              onClick={() => {
                update({ setup: exampleSetup(c), edits: emptyEdits() });
                setExample(true);
                setOpen({ property: true, rooms: true, type: false });
              }}
              data-example
            >
              Try an example
            </button>
            <button
              type="button"
              className="min-h-11 px-2 text-sm font-bold underline"
              onClick={() => {
                update({ setup: defaultSetup(c), edits: emptyEdits() });
                setExample(false);
              }}
              data-reset
            >
              Reset
            </button>
          </div>
        </Step>

        <Step n={2} id="rooms" title="Rooms and extras" done={setup.bedrooms.length > 0 || setup.bathrooms > 0} open={open.rooms} onToggle={(o) => setOpen((x) => ({ ...x, rooms: o }))}>
          <div className="flex flex-wrap gap-6">
            <Stepper id="bedrooms" label="Bedrooms" value={setup.bedrooms.length} min={0} max={12} onChange={setBedrooms} />
            <Stepper id="bathrooms" label="Bathrooms" value={setup.bathrooms} min={0} max={10} onChange={(v) => set({ bathrooms: v })} />
            <Stepper id="wcs" label="WC only" value={setup.wcs} min={0} max={6} onChange={(v) => set({ wcs: v })} />
          </div>
          {setup.bedrooms.map((b, i) => (
            <div key={i} className="grid gap-2 rounded-[14px] border border-line p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" data-bedroom={i + 1}>
              <label className="grid gap-1.5 text-sm font-bold">
                Bedroom {i + 1} name (optional)
                <input className="field min-h-11 font-normal" maxLength={40} placeholder={`Bedroom ${i + 1}`} value={b.name} onChange={(e) => set({ bedrooms: setup.bedrooms.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
              </label>
              <label className="grid gap-1.5 text-sm font-bold">
                Bed type
                <select className="field min-h-11 font-normal" value={b.bed} onChange={(e) => set({ bedrooms: setup.bedrooms.map((x, j) => (j === i ? { ...x, bed: e.target.value } : x)) })} data-bed={i + 1}>
                  {c.bedTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label[0].toUpperCase() + t.label.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-bold">
                <input type="checkbox" className="size-5 accent-ink" checked={b.ensuite} onChange={(e) => set({ bedrooms: setup.bedrooms.map((x, j) => (j === i ? { ...x, ensuite: e.target.checked } : x)) })} />
                Ensuite
              </label>
            </div>
          ))}
          <Checks legend="Rooms" name="room" options={c.rooms} value={setup.rooms} onChange={(v) => set({ rooms: v })} />
          <Checks legend="Appliances" name="appliance" options={c.appliances} value={setup.appliances} onChange={(v) => set({ appliances: v })} />
          {setup.appliances.includes("hob") && <Radios legend="Hob type" name="hob" options={c.hobTypes.map((h) => ({ id: h, label: h[0].toUpperCase() + h.slice(1) }))} value={setup.hob} onChange={(v) => set({ hob: v })} />}
          <Checks legend="Extras" name="extra" options={c.extras} value={setup.extras} onChange={(v) => set({ extras: v })} />
          <div className="flex flex-wrap gap-6">
            <Radios legend="Pets allowed?" name="pets" options={[{ id: "no", label: "No" }, { id: "yes", label: "Yes" }]} value={setup.pets ? "yes" : "no"} onChange={(v) => set({ pets: v === "yes" })} />
            <Radios legend="Smoking area outside?" name="smoking" options={[{ id: "no", label: "No" }, { id: "yes", label: "Yes" }]} value={setup.smokingArea ? "yes" : "no"} onChange={(v) => set({ smokingArea: v === "yes" })} />
          </div>
          <Radios legend="Flooring" name="flooring" options={[{ id: "carpets" as const, label: "Carpets" }, { id: "hard" as const, label: "Hard floors" }, { id: "both" as const, label: "Both" }]} value={setup.flooring} onChange={(v) => set({ flooring: v })} />
        </Step>

        <Step n={3} id="type" title="Clean type and options" done={!!setup.cleanType} open={open.type} onToggle={(o) => setOpen((x) => ({ ...x, type: o }))}>
          <fieldset className="m-0 border-none p-0">
            <legend className="mb-2 p-0 text-sm font-bold">Clean type</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {c.cleanTypes.map((t) => (
                <label key={t.id} className="flex min-h-14 cursor-pointer items-start gap-2.5 rounded-[14px] border-[1.5px] border-line bg-white p-3 has-checked:border-ink has-checked:bg-sand">
                  <input type="radio" name="clean-type" className="mt-1 size-4 accent-ink" checked={setup.cleanType === t.id} onChange={() => set({ cleanType: t.id })} data-clean-type={t.id} />
                  <span>
                    <span className="block text-sm font-bold">{t.label}</span>
                    <span className="block text-[12px] text-muted">{t.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {setup.cleanType === "prearrival" && (
            <label className="grid max-w-[280px] gap-1.5 text-sm font-bold">
              Days the property has been empty
              <input inputMode="numeric" className="field min-h-12 font-normal" value={setup.emptyDays ?? ""} onChange={(e) => set({ emptyDays: e.target.value.trim() === "" ? null : Math.max(0, Math.min(365, Math.round(Number(e.target.value) || 0))) })} data-empty-days />
              <span className="text-[12px] font-normal text-muted">
                {c.rules.prearrival.emptyDays}+ days adds running the taps and showers (legionella).
              </span>
            </label>
          )}
          <fieldset className="m-0 grid gap-1 border-none p-0">
            <legend className="mb-1 p-0 text-sm font-bold">Options</legend>
            {(
              [
                ["before", "Include before photos"],
                ["after", "Include after photos"],
                ["restock", "Include the restock section"],
                ["report", "Include the damage and issues report"],
                ["signOff", "Include the sign-off block"],
              ] as const
            ).map(([k, l]) => (
              <label key={k} className="flex min-h-11 items-center gap-2.5 text-sm">
                <input type="checkbox" className="size-5 accent-ink" checked={setup.options[k]} onChange={(e) => set({ options: { ...setup.options, [k]: e.target.checked } })} data-option={k} />
                {l}
              </label>
            ))}
          </fieldset>
          <label className="grid max-w-[320px] gap-1.5 text-sm font-bold">
            Checklist language (for the cleaner)
            <select className="field min-h-12 font-normal" value={setup.language} onChange={(e) => set({ language: e.target.value })} data-language>
              <option value="en">English</option>
              {langs.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          {setup.language !== "en" && coverage(c, setup.language) < 1 && <p className="m-0 text-[13px] text-amber">Partly translated: missing items appear in English, marked (EN).</p>}
          {!langs.length && <p className="m-0 text-[12px] text-muted">More languages appear here once a fluent speaker has checked the translation.</p>}
        </Step>
      </div>

      {/* Editor + summary */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-3" data-editor>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 text-[20px] font-bold">Your checklist</h2>
            <button type="button" className="min-h-11 text-sm font-bold underline" onClick={() => setEdits(resetOrder(edits))} data-reset-order>
              Reset to recommended order
            </button>
          </div>
          <label className="grid gap-1.5 text-sm font-bold">
            Property quirks (printed at the top)
            <textarea rows={2} maxLength={600} className="field min-h-[72px] p-3 font-normal" placeholder="For example: tumble dryer filter is behind the panel" value={edits.quirks} onChange={(e) => setEdits({ ...edits, quirks: e.target.value })} data-quirks />
          </label>
          {list.counts.photos > 0 && <p className="m-0 text-[13px] text-muted">Photo names: {c.rules.photoNaming}</p>}
          {list.sections.map((sec) => (
            <details key={sec.key} open className="rounded-[16px] border border-line bg-white" data-section={sec.key}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2 [&::-webkit-details-marker]:hidden">
                <span className="text-[16px] font-bold">{sec.title}</span>
                <span className="text-[12px] text-muted">{sec.items.length} items</span>
              </summary>
              <div className="border-t border-line px-3 pb-3 md:px-4">
                <ul className="m-0 list-none p-0">{sec.items.map((it, i) => row(sec, it, i))}</ul>
                {sec.area === "restock" && (
                  <div className="mt-2 grid gap-2" data-restock>
                    <p className="m-0 flex flex-wrap items-baseline gap-x-3 text-[13px] font-bold">
                      Restock list{linen && isLive(linen) ? "" : " (simple par levels)"}
                      {linen && isLive(linen) && (
                        <Link href={toolLink(linen)} className="text-violet underline" data-linen-link>
                          Work out my stock levels
                        </Link>
                      )}
                    </p>
                    {setup.restock.map((r, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input aria-label={`Restock item ${i + 1}`} className="field min-h-11 min-w-0 flex-1" value={r.name} onChange={(e) => set({ restock: setup.restock.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                        <input aria-label={`Keep at least (${r.name})`} inputMode="numeric" className="field min-h-11 w-16" value={r.par} onChange={(e) => set({ restock: setup.restock.map((x, j) => (j === i ? { ...x, par: Math.max(0, Math.round(Number(e.target.value) || 0)) } : x)) })} />
                        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line" aria-label={`Remove ${r.name}`} onClick={() => set({ restock: setup.restock.filter((_, j) => j !== i) })}>
                          ✕
                        </button>
                      </div>
                    ))}
                    <button type="button" className="min-h-11 justify-self-start text-sm font-bold underline" onClick={() => set({ restock: [...setup.restock, { name: "", par: 1 }] })}>
                      + Add a restock item
                    </button>
                  </div>
                )}
                {sec.area !== "report" &&
                  (adding?.section === sec.key ? (
                    <div className="mt-2 grid gap-2 rounded-[12px] bg-fog p-3" data-add-form>
                      <label className="grid gap-1 text-[13px] font-bold">
                        New task
                        <input className="field min-h-11 font-normal" maxLength={160} value={adding.text} onChange={(e) => setAdding({ ...adding, text: e.target.value })} data-new-task />
                      </label>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="grid gap-1 text-[13px] font-bold">
                          Photo point
                          <select className="field min-h-11 font-normal" value={adding.photo} onChange={(e) => setAdding({ ...adding, photo: e.target.value as Photo })}>
                            <option value="none">None</option>
                            <option value="before">Before photo</option>
                            <option value="after">After photo</option>
                            <option value="both">Before and after</option>
                          </select>
                        </label>
                        <label className="grid gap-1 text-[13px] font-bold">
                          Minutes
                          <input inputMode="numeric" className="field min-h-11 font-normal" value={adding.minutes} onChange={(e) => setAdding({ ...adding, minutes: e.target.value })} data-new-minutes />
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="btn btn-coral min-h-11 px-3"
                          disabled={!adding.text.trim()}
                          onClick={() => {
                            setEdits({ ...edits, custom: [...edits.custom, { id: newId(), section: sec.key, text: adding.text.trim(), photo: adding.photo, minutes: Math.max(0, Math.min(240, Number(adding.minutes) || 0)) }] });
                            setAdding(null);
                          }}
                          data-add-save
                        >
                          Add task
                        </button>
                        <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setAdding(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" className="mt-1 min-h-11 text-sm font-bold underline" onClick={() => setAdding({ section: sec.key, text: "", photo: "none", minutes: "2" })} data-add-task={sec.key}>
                      + Add a task
                    </button>
                  ))}
              </div>
            </details>
          ))}
        </div>

        <aside className="grid gap-4 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+1rem)]" aria-label="Summary">
          <div className="grid gap-3 rounded-[28px] border border-white bg-white p-4 md:p-5">{summary}</div>
          <button type="button" className="min-h-14 rounded-[16px] bg-violet px-5 text-[17px] font-bold text-white" onClick={() => setPhone(true)} data-start-phone>
            Start phone checklist
          </button>
          {previewOn && (
            <div className="grid gap-2 rounded-[20px] border border-line bg-fog p-3" data-preview>
              <div className="flex items-center justify-between gap-2 text-sm">
                <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line bg-white disabled:opacity-40" aria-label="Previous page" disabled={!preview || page === 0} onClick={() => setPage(page - 1)}>
                  ‹
                </button>
                <span className="font-bold" data-page-count>
                  {preview ? `Page ${page + 1} of ${preview.pages.length}` : "Preparing preview…"}
                </span>
                <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line bg-white disabled:opacity-40" aria-label="Next page" disabled={!preview || page >= preview.pages.length - 1} onClick={() => setPage(page + 1)}>
                  ›
                </button>
              </div>
              {preview?.pages[page] && (
                <div className="mx-auto w-fit max-w-full overflow-x-auto">
                  <PageView doc={preview} page={preview.pages[page]} width={300} label={`Checklist page ${page + 1} of ${preview.pages.length}`} />
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      <div className="grid gap-1 rounded-[16px] border border-line bg-white p-4 text-[15px]" data-what>
        <b>What this means</b>
        <span>
          Your checklist has {list.counts.tasks} tasks, {list.counts.photos} photo points and {list.counts.safety} safety checks, and should take {list.estimate}. Print it or send your cleaner the phone version.
        </span>
      </div>

      <div className="grid gap-2 rounded-[20px] bg-ink p-6 text-white" data-next-step>
        <Link href="/services/cleaning-coordination" className="grid gap-1 text-white no-underline hover:text-white" onClick={() => track("next_step_clicked", toolSlug, { type: "cleaning-coordination" })}>
          <span className="text-[13px] font-semibold text-coral-200">Next step</span>
          <span className="text-[20px] font-bold">Want us to manage your cleaners and check every photo? Cleaning coordination →</span>
        </Link>
        {fee && (
          <Link href={toolLink(fee)} className="text-sm font-bold text-white underline" data-fee-link>
            Work out your real turnover cost
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <button
          type="button"
          className="min-h-11 font-bold underline"
          onClick={() => {
            if (!window.confirm("Clear every checklist, edit and run from this device?")) return;
            deviceStorage.remove(storageKey);
            deviceStorage.remove(runKey);
            setProps([blank(c)]);
            setActiveId("main");
            setRuns({});
            setExample(false);
          }}
        >
          Clear my data
        </button>
        <span className={cn("self-center text-[13px]", storageOk ? "text-muted" : "font-bold text-brand")}>{storageOk ? "Saved on this device only." : "This browser isn't saving data."}</span>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-2 backdrop-blur lg:hidden" data-sticky-bar>
        <span className="flex-1 text-sm font-bold">{list.counts.tasks} tasks</span>
        <button
          type="button"
          className="btn btn-outline min-h-11 px-3"
          onClick={() => {
            setPreviewOn(true);
            setTimeout(() => document.querySelector("[data-preview]")?.scrollIntoView({ behavior: "smooth" }), 50);
          }}
        >
          Preview
        </button>
        <button type="button" className="btn btn-coral min-h-11 px-3" onClick={download} disabled={busy}>
          Download
        </button>
      </div>

      {phone && (
        <PhoneMode
          list={list}
          setup={setup}
          lib={c}
          run={run}
          setRun={(r) => setRuns((x) => ({ ...x, [p.id]: r }))}
          history={p.history}
          onFinished={(e) => update({ history: addHistory(p.history, e) })}
          onClose={() => setPhone(false)}
        />
      )}
    </div>
  );
}
