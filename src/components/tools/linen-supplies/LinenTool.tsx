"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { InfoBadge } from "@/components/tools/Badges";
import { Num } from "@/components/tools/profit/Fields";
import { PropertyPicker } from "@/components/tools/PropertyPicker";
import { routes } from "@/config/navigation";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { scenariosKey, serviceHref, storageKey, toolSlug } from "@/content/tools/linenSuppliesId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import type { Figures } from "@/lib/tools/figures";
import { money } from "@/lib/tools/format";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import {
  addScenario,
  applyAppliances,
  costs,
  cupboardHandoff,
  cycleWord,
  defaultSetup,
  exampleSetup,
  feeHandoff,
  importSetup,
  linenKeepAtLeast,
  linenList,
  listText,
  newId,
  parFor,
  portfolioLinen,
  readContent,
  staysFromOccupancy,
  suppliesPlan,
  toBuy,
  validate,
  whatThisMeans,
  type Cycle,
  type ImportSource,
  type PropertyRec,
  type Scenario,
  type Setup,
  type Supply,
} from "@/lib/tools/linen-supplies";
import { downloadCsv, downloadPdf, downloadReminders } from "./exports";

const SOURCES = [
  { kind: "property-rooms", label: "rooms" },
  { kind: "listing-text", label: "Description" },
  { kind: "profit-inputs", label: "Profit calculator" },
  { kind: "booking-performance", label: "Booking performance" },
];
type Result = "shopping" | "restock" | "cupboard" | "costs";
const RESULT_LABEL: Record<Result, string> = { shopping: "Shopping list", restock: "Restock list", cupboard: "Cupboard levels", costs: "Costs" };
const anyData = (x: unknown) => (x && typeof x === "object" ? x : null);
const blank = (c: ReturnType<typeof readContent>): PropertyRec => ({ id: "main", name: "My property", setup: defaultSetup(c) });
const r2 = (n: number) => Math.round(n * 100) / 100;

function Card({ title, children, id, aside }: { title: string; children: ReactNode; id: string; aside?: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className="grid min-w-0 content-start gap-4 rounded-[20px] border border-line bg-white p-4 md:p-5" data-card={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${id}-h`} className="m-0 text-[18px] font-extrabold">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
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
        <span className="w-8 text-center text-[18px] font-extrabold" data-value={id}>
          {value}
        </span>
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line text-lg disabled:opacity-40" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} data-plus={id}>
          +
        </button>
      </div>
    </div>
  );
}

/** An optional number (empty = not given). */
function OptNum({ id, label, value, onChange, prefix, hideLabel, className }: { id: string; label: string; value: number | null; onChange: (v: number | null) => void; prefix?: string; hideLabel?: boolean; className?: string }) {
  const [draft, setDraft] = useState(value === null ? "" : String(value));
  const [last, setLast] = useState(value);
  if (value !== last) {
    setLast(value);
    if ((draft === "" ? null : Number(draft)) !== value) setDraft(value === null ? "" : String(value));
  }
  return (
    <label className={cn("grid gap-1 text-sm font-bold", className)}>
      <span className={hideLabel ? "sr-only-label" : ""}>{label}</span>
      <span className="flex min-h-11 items-center rounded-[12px] border-[1.5px] border-line bg-white focus-within:border-ink">
        {prefix && <span className="pl-3 font-bold text-muted">{prefix}</span>}
        <input
          id={id}
          inputMode="decimal"
          className="min-h-11 w-full min-w-0 bg-transparent px-2 text-base font-normal tabular-nums outline-none"
          value={draft}
          onChange={(e) => {
            const t = e.target.value.replace(/[£,\s]/g, "");
            setDraft(t);
            const n = t === "" ? null : Number(t);
            if (n === null || Number.isFinite(n)) {
              setLast(n);
              onChange(n);
            }
          }}
        />
      </span>
    </label>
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

export function LinenTool({ figures }: { figures: Figures }) {
  const c = useMemo(() => readContent(figures), [figures]);
  const [props, setProps] = useState<PropertyRec[]>(() => [blank(c)]);
  const [activeId, setActiveId] = useState("main");
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [tab, setTab] = useState<"linen" | "supplies">("linen");
  const [result, setResult] = useState<Result>("shopping");
  const [example, setExample] = useState(false);
  const [found, setFound] = useState<(ImportSource & { label: string })[]>([]);
  const [notice, setNotice] = useState<{ text: string; prev: Setup } | null>(null);
  const [inKit, setInKit] = useState(false);
  const [why, setWhy] = useState(false);
  const [occ, setOcc] = useState<number | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [scName, setScName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState<Supply | null>(null);
  const kitDone = useRef(false);

  const p = props.find((x) => x.id === activeId) ?? props[0];
  const s = p.setup;
  const set = (patch: Partial<Setup>) => setProps((ps) => ps.map((x) => (x.id === p.id ? { ...x, setup: { ...x.setup, ...patch } } : x)));
  const errors = validate(s);
  const par = parFor(s, c);
  const lines = linenList(s, par.par, c);
  const rows = suppliesPlan(s, s.supplies, s.cycle, s.buffer, c);
  const cost = costs(s, lines, rows, c);
  const linenItems = lines.reduce((a, l) => a + toBuy(l, s.own), 0);
  const packs = rows.reduce((a, r) => a + r.packsToOrder, 0);
  const tr = rows.find((r) => r.id === "toilet-roll");
  const fee = toolById("cleaning-fee-calculator");
  const checklist = toolById("cleaning-checklist-generator");

  useEffect(() => {
    const saved = deviceStorage.read<{ activeId?: string; properties?: PropertyRec[]; example?: boolean }>(storageKey);
    const base = defaultSetup(c);
    const list = (saved?.properties ?? []).filter((x) => x && typeof x.id === "string" && x.setup).map((x) => ({ ...x, setup: { ...base, ...x.setup, laundryPrices: { ...base.laundryPrices, ...x.setup.laundryPrices }, supplies: Array.isArray(x.setup.supplies) ? x.setup.supplies : base.supplies } }));
    const next = list.length ? list : [blank(c)];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the device once after mount
    setProps(next);
    setActiveId(saved?.activeId && next.some((x) => x.id === saved.activeId) ? saved.activeId : next[0].id);
    setExample(saved?.example === true);
    setScenarios((deviceStorage.read<Scenario[]>(scenariosKey) ?? []).filter((x) => x && x.setup).slice(-5));
    setFound(
      SOURCES.flatMap((src) => {
        const h = readHandoffData(src.kind, anyData);
        return h ? [{ kind: src.kind, source: h.source, data: h.data, label: src.kind === "property-rooms" ? (h.source === "cleaning-checklist-generator" ? "Cleaning checklist" : "Photo shot list") : src.label }] : [];
      }),
    );
    const kit = new URLSearchParams(window.location.search).get("kit") === "growing";
    setInKit(kit);
    setReady(true);
    track("tool_opened", toolSlug);
  }, [c]);
  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStorageOk(deviceStorage.write(storageKey, { v: 1, activeId, properties: props, example }));
  }, [ready, props, activeId, example]);
  useEffect(() => {
    if (ready) deviceStorage.write(scenariosKey, scenarios);
  }, [ready, scenarios]);
  useEffect(() => {
    if (ready && inKit && totalBedsOf(s) > 0 && !kitDone.current) {
      kitDone.current = true;
      track("kit_completed", toolSlug, { type: "growing" });
    }
  }, [ready, inKit, s]);

  const runImport = () => {
    const r = importSetup(s, found, c);
    setFound([]);
    if (!r.imported.length) {
      setMsg("Nothing new to import: we kept everything you'd already set.");
      return;
    }
    setNotice({ text: `Imported from the ${r.imported.map((i) => i.tool).join(" and the ")}: ${r.imported.flatMap((i) => i.fields).join(", ")}.`, prev: s });
    set(r.setup);
    for (const i of r.imported) track("import_used", toolSlug, { type: i.kind, count: i.fields.length });
  };
  const setSupply = (id: string, patch: Partial<Supply>) => set({ supplies: s.supplies.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const sendChecklist = () => {
    const ok = writeHandoff(makeHandoff("linen-par", toolSlug, cupboardHandoff(rows)));
    track("handoff_clicked", toolSlug, { type: "checklist" });
    if (ok && checklist && isLive(checklist)) window.location.assign(toolLink(checklist));
    else setMsg(ok ? "Saved on this device for the Cleaning checklist." : "This browser isn't saving data.");
  };
  const sendFee = () => {
    const ok = writeHandoff(makeHandoff("linen-costs", toolSlug, feeHandoff(cost)));
    track("handoff_clicked", toolSlug, { type: "cleaning-fee" });
    if (ok && fee && isLive(fee)) window.location.assign(toolLink(fee));
    else setMsg(ok ? "Saved on this device for the Cleaning fee calculator." : "This browser isn't saving data.");
  };

  const summary = (
    <div className="grid gap-2" aria-live="polite" data-summary>
      <p className="m-0 text-[15px]">
        <b data-par>Par: {par.par} sets per bed</b>{" "}
        <button type="button" className="min-h-11 text-sm font-bold underline" aria-expanded={why} onClick={() => setWhy(!why)} data-why>
          (why?)
        </button>
      </p>
      {why && (
        <p className="m-0 rounded-[10px] bg-violet-25 px-3 py-2 text-[13px]" data-reason>
          {par.recommended.reason}
          {s.parMode === "own" ? ` You've set ${par.par}.` : ""}
        </p>
      )}
      {par.low && (
        <p className="m-0 text-[13px] font-bold text-brand" data-par-warning>
          ⚠ {par.warning}
        </p>
      )}
      <p className="m-0 text-[15px]" data-linen-count>
        Linen to buy: <b>{linenItems} items</b>
      </p>
      <p className="m-0 text-[15px]" data-packs>
        This {cycleWord(s.cycle)}: order <b>{packs} packs</b>
      </p>
      {(cost.linenTotal !== null || cost.suppliesMonth !== null || cost.laundryPerTurnover !== null) && (
        <p className="m-0 text-[15px] font-bold" data-costs-line>
          {[cost.linenTotal !== null && `${money(cost.linenTotal)} linen`, cost.suppliesMonth !== null && `${money(cost.suppliesMonth)}/month supplies`, cost.suppliesPerStay !== null && `${money(cost.suppliesPerStay)} per stay`].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );

  const bedSizes = c.bedSizes;
  const groups = [...new Set(lines.map((l) => l.group))];

  return (
    <div className="grid gap-6" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      {inKit && (
        <div className="flex flex-wrap gap-2">
          <InfoBadge dot="#5B3FA0">
            <span data-kit-badge>Growing host kit · step 5</span>
          </InfoBadge>
        </div>
      )}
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

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-4">
          {/* Shared property and bookings card */}
          <Card title="Your property and bookings" id="property">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid content-start gap-1.5 text-sm font-bold">
                Property name
                <input className="field min-h-12 font-normal" maxLength={80} value={s.propertyName} onChange={(e) => set({ propertyName: e.target.value })} data-property-name />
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
                onRename={(name) => setProps((ps) => ps.map((x) => (x.id === p.id ? { ...x, name: name.trim() || x.name } : x)))}
                onDelete={() => {
                  const rest = props.filter((x) => x.id !== p.id);
                  const next = rest.length ? rest : [blank(c)];
                  setProps(next);
                  setActiveId(next[0].id);
                }}
                deleteText={`Delete “${p.name}” from this device?`}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline min-h-11 px-4"
                onClick={() => {
                  set(exampleSetup(c));
                  setExample(true);
                }}
                data-example
              >
                Try an example
              </button>
              <button
                type="button"
                className="btn btn-outline min-h-11 px-4"
                onClick={() => {
                  set({ pillowsPerBed: { ...c.figures.pillowsPerBed }, towels: { ...c.figures.towelsPerGuest }, matsPerBathroom: c.figures.matsPerBathroom, teaTowelsPerKitchen: c.figures.teaTowelsPerKitchen, protectorPar: c.figures.protectorPar, buffer: c.figures.safetyBufferStays, lifespans: { ...c.figures.lifespanWashes }, supplies: applyAppliances(defaultSetup(c).supplies, s) });
                  setMsg("Our starting assumptions are filled in. Adjust them to what you actually use.");
                }}
                data-assumptions
              >
                Use our starting assumptions
              </button>
              <button
                type="button"
                className="min-h-11 px-2 text-sm font-bold underline"
                onClick={() => {
                  set(defaultSetup(c));
                  setExample(false);
                }}
              >
                Reset
              </button>
            </div>
            <fieldset className="m-0 grid gap-3 border-none p-0">
              <legend className="mb-1 p-0 text-sm font-bold">Beds (bunk beds and twin rooms count as 2 singles)</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {bedSizes.map((b) => (
                  <Stepper key={b.id} id={`bed-${b.id}`} label={b.label} value={s.beds[b.id] ?? 0} min={0} max={20} onChange={(v) => set({ beds: { ...s.beds, [b.id]: v } })} />
                ))}
                <Stepper id="sofa" label="Sofa bed" value={s.sofaBeds} min={0} max={5} onChange={(v) => set({ sofaBeds: v })} />
              </div>
              {s.sofaBeds > 0 && (
                <label className="grid max-w-[240px] gap-1.5 text-sm font-bold">
                  Sofa bed size
                  <select className="field min-h-11 font-normal" value={s.sofaBedSize} onChange={(e) => set({ sofaBedSize: e.target.value })}>
                    {bedSizes.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </fieldset>
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Stepper id="cots" label="Cots" value={s.cots} min={0} max={4} onChange={(v) => set({ cots: v })} />
              <Stepper id="bathrooms" label="Bathrooms" value={s.bathrooms} min={0} max={10} onChange={(v) => set({ bathrooms: v })} />
              <Stepper id="kitchens" label="Kitchens" value={s.kitchens} min={0} max={4} onChange={(v) => set({ kitchens: v })} />
              <Stepper id="maxGuests" label="Maximum guests" value={s.maxGuests} min={0} max={30} onChange={(v) => set({ maxGuests: v })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Num id="ls-stays" label="Stays per month" value={s.stays} onChange={(v) => set({ stays: v })} error={errors.stays} />
              <Num id="ls-guests" label="Average guests per stay" value={s.guests} onChange={(v) => set({ guests: v })} error={errors.guests} />
              <Num id="ls-nights" label="Average nights per stay" value={s.nights} onChange={(v) => set({ nights: v })} error={errors.nights} />
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <OptNum id="ls-occ" label="From occupancy (%)" value={occ} onChange={setOcc} className="w-[180px]" />
              <button type="button" className="btn btn-outline min-h-11 px-3" disabled={occ === null || s.nights < 1} onClick={() => occ !== null && set({ stays: r2(staysFromOccupancy(occ, s.nights, c)) })} data-from-occupancy>
                Work out stays
              </button>
              <span className="text-[12px] text-muted">Stays = {c.figures.daysPerMonth} days × occupancy ÷ average nights.</span>
            </div>
            <Radios legend="Can you have back-to-back stays (check-out and check-in on the same day)?" name="b2b" options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }]} value={s.backToBack ? "yes" : "no"} onChange={(v) => set({ backToBack: v === "yes" })} />
            {!s.backToBack && <Stepper id="gap" label="Shortest gap between changeovers (days)" value={Math.max(1, s.gapDays)} min={1} max={14} onChange={(v) => set({ gapDays: v })} />}
            <div className="flex flex-wrap gap-x-6">
              {(
                [
                  ["dishwasher", "Dishwasher"],
                  ["washer", "Washing machine"],
                  ["poolOrBeach", "Pool, hot tub or near the beach"],
                ] as const
              ).map(([k, l]) => (
                <label key={k} className="flex min-h-11 items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    className="size-5 accent-ink"
                    checked={s[k]}
                    onChange={(e) => {
                      const next = { ...s, [k]: e.target.checked };
                      const supplies = k === "poolOrBeach" ? s.supplies : next.supplies.map((x) => (x.requires === k ? { ...x, on: e.target.checked } : x));
                      set({ [k]: e.target.checked, supplies, ...(k === "poolOrBeach" && e.target.checked && !s.towels.pool ? { towels: { ...s.towels, pool: c.figures.poolTowelsSuggested } } : {}) });
                    }}
                    data-has={k}
                  />
                  {l}
                </label>
              ))}
            </div>
          </Card>

          <div role="tablist" aria-label="Inputs" className="flex gap-2">
            {(
              [
                ["linen", "Linen"],
                ["supplies", "Supplies"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => {
                  setTab(id);
                  track("tab_viewed", toolSlug, { type: id });
                }}
                className={cn("min-h-11 flex-1 rounded-[12px] px-4 text-[15px] font-bold sm:flex-none", tab === id ? "bg-ink text-white" : "bg-fog")}
                data-input-tab={id}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "linen" ? (
            <Card title="Linen" id="linen">
              <Radios
                legend="Laundry"
                name="laundry"
                options={[
                  { id: "same-day" as const, label: "Done at the property, same day" },
                  { id: "service" as const, label: "Laundry service" },
                  { id: "home" as const, label: "Taken home" },
                ]}
                value={s.laundry.mode}
                onChange={(mode) => set({ laundry: { mode, days: mode === "same-day" ? 0 : s.laundry.days > 0 ? s.laundry.days : 2 } })}
              />
              {s.laundry.mode !== "same-day" && <Stepper id="turnaround" label="Turnaround (days)" value={s.laundry.days} min={1} max={14} onChange={(v) => set({ laundry: { ...s.laundry, days: v } })} />}
              <Radios legend="Par level" name="par" options={[{ id: "recommended" as const, label: `Recommended (${par.recommended.par})` }, { id: "own" as const, label: "Set my own" }]} value={s.parMode} onChange={(v) => set({ parMode: v })} />
              {s.parMode === "own" && <Stepper id="own-par" label="Sets per bed" value={s.ownPar} min={c.figures.minOwnPar} max={c.figures.maxOwnPar} onChange={(v) => set({ ownPar: v })} />}
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Pillows, towels and protectors (our starting assumptions)</summary>
                <div className="grid gap-3 pt-2 sm:grid-cols-3">
                  {bedSizes.map((b) => (
                    <Num key={b.id} id={`pil-${b.id}`} label={`Pillows per ${b.label.toLowerCase()} bed`} value={s.pillowsPerBed[b.id] ?? 0} onChange={(v) => set({ pillowsPerBed: { ...s.pillowsPerBed, [b.id]: v } })} />
                  ))}
                  {(
                    [
                      ["bath", "Bath towels per guest"],
                      ["hand", "Hand towels per guest"],
                      ["face", "Face cloths per guest"],
                      ["sheet", "Bath sheets per guest"],
                      ["pool", "Pool or beach towels per guest"],
                    ] as const
                  ).map(([k, l]) => (
                    <Num key={k} id={`tw-${k}`} label={l} value={s.towels[k] ?? 0} onChange={(v) => set({ towels: { ...s.towels, [k]: v } })} />
                  ))}
                  <Num id="mats" label="Bath mats per bathroom" value={s.matsPerBathroom} onChange={(v) => set({ matsPerBathroom: v })} />
                  <Num id="teatowels" label="Tea towels per kitchen" value={s.teaTowelsPerKitchen} onChange={(v) => set({ teaTowelsPerKitchen: v })} />
                  <Num id="protpar" label="Protectors per item (on + spare)" value={s.protectorPar} onChange={(v) => set({ protectorPar: v })} />
                  <Num id="sparepil" label="Spare pillows" value={s.sparePillows} onChange={(v) => set({ sparePillows: v })} />
                  <label className="flex min-h-11 items-center gap-2 self-end text-sm font-bold">
                    <input type="checkbox" className="size-5 accent-ink" checked={s.spareDuvet} onChange={(e) => set({ spareDuvet: e.target.checked })} />
                    A spare duvet
                  </label>
                </div>
              </details>
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Laundry service prices per turnover (optional)</summary>
                <div className="grid gap-3 pt-2 sm:grid-cols-3">
                  {bedSizes.map((b) => (
                    <OptNum key={b.id} id={`lp-${b.id}`} label={`Bed set (${b.label.toLowerCase()})`} prefix="£" value={s.laundryPrices.sets[b.id] ?? null} onChange={(v) => set({ laundryPrices: { ...s.laundryPrices, sets: { ...s.laundryPrices.sets, [b.id]: v } } })} />
                  ))}
                  <OptNum id="lp-towel" label="Towel set (bath + hand)" prefix="£" value={s.laundryPrices.towelSet} onChange={(v) => set({ laundryPrices: { ...s.laundryPrices, towelSet: v } })} />
                  <OptNum id="lp-mat" label="Bath mat" prefix="£" value={s.laundryPrices.bathMat} onChange={(v) => set({ laundryPrices: { ...s.laundryPrices, bathMat: v } })} />
                  <OptNum id="lp-tea" label="Tea towel" prefix="£" value={s.laundryPrices.teaTowel} onChange={(v) => set({ laundryPrices: { ...s.laundryPrices, teaTowel: v } })} />
                </div>
                <Radios legend="Beds made per stay" name="beds-made" options={[{ id: "all" as const, label: "All beds" }, { id: "guests" as const, label: "Based on guests" }]} value={s.bedsMade} onChange={(v) => set({ bedsMade: v })} />
              </details>
              <p className="m-0 text-[12px] text-muted">Linen prices and “already own” go in the Shopping list below. Lifespans for the replacement budget are in the Costs tab.</p>
            </Card>
          ) : (
            <Card title="Supplies" id="supplies">
              <div className="flex flex-wrap gap-6">
                <Radios<Cycle> legend="Restock cycle" name="cycle" options={[{ id: "weekly", label: "Weekly" }, { id: "fortnightly", label: "Fortnightly" }, { id: "monthly", label: "Monthly" }]} value={s.cycle} onChange={(v) => set({ cycle: v })} />
                <Stepper id="buffer" label="Keep enough for extra stays" value={s.buffer} min={0} max={10} onChange={(v) => set({ buffer: v })} />
              </div>
              <div className="overflow-x-auto" data-scroll-box>
                <table className="w-full min-w-[720px] border-collapse text-sm" data-supplies-table>
                  <thead className="text-[12px] text-muted uppercase">
                    <tr>
                      <th className="py-1.5 text-left">Item</th>
                      <th className="py-1.5 pl-2 text-left">Usage</th>
                      <th className="py-1.5 pl-2 text-left">Unit</th>
                      <th className="py-1.5 pl-2 text-left">Pack</th>
                      <th className="py-1.5 pl-2 text-left">£ / pack</th>
                      <th className="py-1.5 pl-2 text-left">On hand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.supplies.map((it) => (
                      <tr key={it.id} className={cn("border-t border-line", !it.on && "opacity-60")} data-supply={it.id}>
                        <td className="py-1.5">
                          <label className="flex min-h-11 items-center gap-2 font-bold">
                            <input type="checkbox" className="size-5 accent-ink" checked={it.on} onChange={(e) => setSupply(it.id, { on: e.target.checked })} data-supply-on={it.id} />
                            <span>{it.name}</span>
                          </label>
                        </td>
                        <td className="w-[90px] py-1.5 pl-2">
                          <Num id={`u-${it.id}`} label={`${it.name}: usage`} hideLabel value={it.usage} onChange={(v) => setSupply(it.id, { usage: v })} error={errors[`usage.${it.id}`]} />
                        </td>
                        <td className="py-1.5 pl-2">
                          <select aria-label={`${it.name}: unit`} className="field min-h-11" value={it.unit} onChange={(e) => setSupply(it.id, { unit: e.target.value as Supply["unit"] })}>
                            {c.units.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="w-[90px] py-1.5 pl-2">
                          <Num id={`p-${it.id}`} label={`${it.name}: pack size`} hideLabel value={it.pack} onChange={(v) => setSupply(it.id, { pack: v })} error={errors[`pack.${it.id}`]} />
                        </td>
                        <td className="w-[100px] py-1.5 pl-2">
                          <OptNum id={`pr-${it.id}`} label={`${it.name}: price per pack`} hideLabel prefix="£" value={it.price} onChange={(v) => setSupply(it.id, { price: v })} />
                        </td>
                        <td className="w-[90px] py-1.5 pl-2">
                          <OptNum id={`oh-${it.id}`} label={`${it.name}: on hand now`} hideLabel value={it.onHand} onChange={(v) => setSupply(it.id, { onHand: v })} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {adding ? (
                <div className="grid gap-2 rounded-[14px] bg-fog p-3 sm:grid-cols-5" data-add-supply>
                  <label className="grid gap-1 text-[13px] font-bold sm:col-span-2">
                    Item name
                    <input className="field min-h-11 font-normal" value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} data-new-supply />
                  </label>
                  <Num id="new-usage" label="Usage" value={adding.usage} onChange={(v) => setAdding({ ...adding, usage: v })} />
                  <label className="grid gap-1 text-[13px] font-bold">
                    Unit
                    <select className="field min-h-11 font-normal" value={adding.unit} onChange={(e) => setAdding({ ...adding, unit: e.target.value as Supply["unit"] })}>
                      {c.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Num id="new-pack" label="Pack size" value={adding.pack} onChange={(v) => setAdding({ ...adding, pack: v })} />
                  <div className="flex gap-2 sm:col-span-5">
                    <button
                      type="button"
                      className="btn btn-coral min-h-11 px-3"
                      disabled={!adding.name.trim() || adding.pack < 1}
                      onClick={() => {
                        set({ supplies: [...s.supplies, { ...adding, name: adding.name.trim() }] });
                        setAdding(null);
                      }}
                      data-add-supply-save
                    >
                      Add item
                    </button>
                    <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setAdding(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="min-h-11 justify-self-start text-sm font-bold underline" onClick={() => setAdding({ id: `custom-${newId()}`, name: "", on: true, usage: 1, unit: "stay", pack: 1, price: null, onHand: null, itemLabel: "items", custom: true })} data-add-supply-open>
                  + Add item
                </button>
              )}
            </Card>
          )}
        </div>

        <aside className="grid gap-3 rounded-[20px] border border-line bg-white p-4 md:p-5 lg:sticky lg:top-4" aria-label="Summary">
          {summary}
          <div className="grid gap-2 border-t border-line pt-3">
            <button
              type="button"
              className="btn btn-coral min-h-11"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await downloadPdf(s, { par: par.par, reason: par.recommended.reason }, lines, rows);
                  track("file_downloaded", toolSlug, { type: "pdf" });
                } finally {
                  setBusy(false);
                }
              }}
              data-download-pdf
            >
              {busy ? "Making your PDF…" : "Printable lists (PDF)"}
            </button>
            <div className="grid grid-cols-3 gap-2">
              {(["shopping", "restock", "both"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  className="btn btn-outline min-h-11 px-2 text-[13px]"
                  onClick={() => {
                    downloadCsv(w, s, lines, rows);
                    track("file_downloaded", toolSlug, { type: `csv-${w}` });
                  }}
                  data-csv={w}
                >
                  CSV: {w}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-outline min-h-11"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(listText(s, par, lines, rows));
                  setMsg("Lists copied as text.");
                } catch {
                  setMsg("Copy didn't work in this browser.");
                }
              }}
              data-copy-text
            >
              Copy as text
            </button>
            <div className="flex gap-2">
              <input aria-label="Scenario name" className="field min-h-11 min-w-0 flex-1" placeholder="Scenario name" value={scName} onChange={(e) => setScName(e.target.value)} />
              <button
                type="button"
                className="btn btn-outline min-h-11 px-3"
                onClick={() => {
                  setScenarios((x) => addScenario(x, scName, s));
                  setScName("");
                  track("scenario_saved", toolSlug);
                }}
                data-save-scenario
              >
                Save scenario
              </button>
            </div>
            {scenarios.length > 0 && (
              <ul className="m-0 grid list-none gap-1 p-0 text-sm" data-scenarios>
                {scenarios.map((x) => (
                  <li key={x.id} className="flex items-center gap-2">
                    <span className="flex-1 truncate">{x.name}</span>
                    <button type="button" className="min-h-11 font-bold underline" onClick={() => set(x.setup)}>
                      Load
                    </button>
                    <button type="button" className="min-h-11 text-muted" aria-label={`Delete ${x.name}`} onClick={() => setScenarios((l) => l.filter((y) => y.id !== x.id))}>
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {msg && (
              <p className="m-0 text-sm font-bold" role="status">
                {msg}
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Results */}
      <section className="grid gap-4 rounded-[20px] border border-line bg-white p-4 md:p-6" aria-label="Results" data-results>
        <div role="tablist" aria-label="Results" className="flex flex-wrap gap-2">
          {(Object.keys(RESULT_LABEL) as Result[]).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={result === r}
              onClick={() => {
                setResult(r);
                track("tab_viewed", toolSlug, { type: r });
              }}
              className={cn("min-h-11 rounded-[10px] px-4 text-sm font-bold", result === r ? "bg-ink text-white" : "bg-fog")}
              data-result-tab={r}
            >
              {RESULT_LABEL[r]}
            </button>
          ))}
        </div>

        {result === "shopping" && (
          <div className="overflow-x-auto" data-scroll-box>
            <table className="w-full min-w-[640px] border-collapse text-sm" data-shopping>
              <thead className="text-[12px] text-muted uppercase">
                <tr>
                  <th className="py-1.5 text-left">Item</th>
                  <th className="py-1.5 pl-2 text-right">Needed</th>
                  <th className="py-1.5 pl-2 text-left">Already own</th>
                  <th className="py-1.5 pl-2 text-right">To buy</th>
                  <th className="py-1.5 pl-2 text-left">Price</th>
                  <th className="py-1.5 pl-2 text-right">Total</th>
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g}>
                  <tr>
                    <th colSpan={6} className="pt-4 pb-1 text-left text-[13px] font-extrabold text-violet">
                      {g}
                    </th>
                  </tr>
                  {lines
                    .filter((l) => l.group === g)
                    .map((l) => {
                      const buy = toBuy(l, s.own);
                      const price = s.prices[l.id];
                      return (
                        <tr key={l.id} className="border-t border-line" data-line={l.id}>
                          <td className="py-1">
                            <label className="flex min-h-11 items-center gap-2">
                              <input type="checkbox" className="size-5 accent-ink" checked={s.ticked.includes(l.id)} onChange={(e) => set({ ticked: e.target.checked ? [...s.ticked, l.id] : s.ticked.filter((x) => x !== l.id) })} aria-label={`Bought: ${l.label}`} />
                              <span className={cn(s.ticked.includes(l.id) && "text-muted line-through")}>{l.label}</span>
                            </label>
                          </td>
                          <td className="py-1 pl-2 text-right font-bold tabular-nums" data-qty>
                            {l.qty}
                          </td>
                          <td className="w-[90px] py-1 pl-2">
                            <OptNum id={`own-${l.id}`} label={`Already own: ${l.label}`} hideLabel value={s.own[l.id] ?? null} onChange={(v) => set({ own: { ...s.own, [l.id]: Math.max(0, v ?? 0) } })} />
                          </td>
                          <td className="py-1 pl-2 text-right font-bold tabular-nums" data-buy>
                            {buy}
                          </td>
                          <td className="w-[100px] py-1 pl-2">
                            <OptNum id={`price-${l.id}`} label={`Price: ${l.label}`} hideLabel prefix="£" value={price ?? null} onChange={(v) => set({ prices: { ...s.prices, [l.id]: v } })} />
                          </td>
                          <td className="py-1 pl-2 text-right tabular-nums">{typeof price === "number" ? money(buy * price) : "–"}</td>
                        </tr>
                      );
                    })}
                </tbody>
              ))}
            </table>
            {props.length > 1 && (
              <details className="mt-3">
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Totals across all {props.length} properties</summary>
                <ul className="m-0 grid gap-0.5 pl-5 text-sm" data-portfolio>
                  {portfolioLinen(props, c).map((l) => (
                    <li key={l.label}>
                      {l.label}: {l.qty}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}

        {result === "restock" && (
          <div className="grid gap-3">
            <div className="overflow-x-auto" data-scroll-box>
              <table className="w-full min-w-[760px] border-collapse text-sm" data-restock>
                <thead className="text-[12px] text-muted uppercase">
                  <tr>
                    <th className="py-1.5 text-left">Item</th>
                    <th className="py-1.5 pl-2 text-right">Monthly need</th>
                    <th className="py-1.5 pl-2 text-right">This {cycleWord(s.cycle)}</th>
                    <th className="py-1.5 pl-2 text-right">Keep at least</th>
                    <th className="py-1.5 pl-2 text-right">On hand</th>
                    <th className="py-1.5 pl-2 text-right">To order</th>
                    <th className="py-1.5 pl-2 text-right">Packs</th>
                    <th className="py-1.5 pl-2 text-right">Pack spend</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className={cn("border-t border-line", r.low && "bg-coral-50")} data-restock-row={r.id}>
                      <td className="py-2 font-bold">
                        {r.name}
                        {r.low && (
                          <span className="ml-2 rounded-md bg-brand px-1.5 py-[1px] text-[11px] font-extrabold text-white" data-low>
                            Low
                          </span>
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums">{r2(r.monthly)}</td>
                      <td className="py-2 pl-2 text-right tabular-nums">{r2(r.cycleNeed)}</td>
                      <td className="py-2 pl-2 text-right tabular-nums" data-keep>
                        {r.keepAtLeast}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums">{r.onHand ?? "–"}</td>
                      <td className="py-2 pl-2 text-right tabular-nums" data-to-order>
                        {r.toOrder}
                      </td>
                      <td className="py-2 pl-2 text-right font-bold tabular-nums" data-packs-to-order>
                        {r.packsToOrder}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums">{r.packSpend === null ? "–" : money(r.packSpend)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className="btn btn-outline min-h-11 justify-self-start px-4"
              onClick={() => {
                downloadReminders(s, rows);
                track("reminders_downloaded", toolSlug, { type: s.cycle });
              }}
              data-reminders
            >
              Set restock reminders (calendar file)
            </button>
          </div>
        )}

        {result === "cupboard" && (
          <div className="grid gap-3" data-cupboard>
            <p className="m-0 text-sm text-ink-copy">Keep at least this much in the cupboard, and check it at every turnover.</p>
            <div className="overflow-x-auto" data-scroll-box>
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead className="text-[12px] text-muted uppercase">
                  <tr>
                    <th className="py-1.5 text-left">Item</th>
                    <th className="py-1.5 pl-2 text-right">Keep at least</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="py-2">{r.name}</td>
                      <td className="py-2 pl-2 text-right font-bold">
                        {r.keepAtLeast} {r.itemLabel}
                      </td>
                    </tr>
                  ))}
                  {lines
                    .filter((l) => l.group !== "Protectors and bedding basics")
                    .map((l) => (
                      <tr key={l.id} className="border-t border-line">
                        <td className="py-2">{l.label} (clean)</td>
                        <td className="py-2 pl-2 text-right font-bold">{linenKeepAtLeast(l)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn-coral min-h-11 justify-self-start px-4" onClick={sendChecklist} data-send-checklist>
              Send to cleaning checklist
            </button>
          </div>
        )}

        {result === "costs" && (
          <div className="grid gap-4" data-costs>
            <dl className="m-0 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["Linen shopping total", cost.linenTotal, "Add prices in the Shopping list."],
                  ["Yearly linen replacement budget", cost.replacementTotal, "Add prices in the Shopping list."],
                  ["Supplies per month", cost.suppliesMonth, "Add pack prices in the Supplies tab."],
                  ["Supplies per stay", cost.suppliesPerStay, "Add pack prices in the Supplies tab."],
                  ["Pack spend this cycle", cost.packSpend, "Add pack prices in the Supplies tab."],
                  ["Laundry cost per turnover", cost.laundryPerTurnover, "Add laundry service prices in the Linen tab."],
                ] as const
              ).map(([label, v, hint]) => (
                <div key={label} className="rounded-[14px] border border-line p-3" data-cost={label}>
                  <dt className="text-[13px] font-bold text-muted">{label}</dt>
                  <dd className="m-0 text-[20px] font-extrabold">{v === null ? <span className="text-[13px] font-normal text-muted">{hint}</span> : money(v)}</dd>
                </div>
              ))}
            </dl>
            {cost.replacement.length > 0 && (
              <table className="w-full border-collapse text-sm" data-replacement>
                <caption className="mb-1 text-left font-extrabold">Replacement budget by item type (a year)</caption>
                <tbody>
                  {cost.replacement.map((r) => (
                    <tr key={r.type} className="border-t border-line">
                      <td className="py-1.5">{r.label}</td>
                      <td className="w-[110px] py-1.5">
                        <Num id={`life-${r.type}`} label={`${r.label}: lifespan in washes`} hideLabel value={s.lifespans[r.type] ?? 0} onChange={(v) => set({ lifespans: { ...s.lifespans, [r.type]: v } })} />
                      </td>
                      <td className="py-1.5 pl-2 text-right font-bold">{money(r.perYear)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button type="button" className="btn btn-coral min-h-11 justify-self-start px-4" onClick={sendFee} disabled={cost.laundryPerTurnover === null && cost.suppliesPerStay === null} data-send-fee>
              Send to cleaning fee calculator
            </button>
          </div>
        )}
      </section>

      <div className="grid gap-1 rounded-[16px] border border-line bg-white p-4 text-[15px]" data-what>
        <b>What this means</b>
        <span>{whatThisMeans(s, par, rows)}</span>
      </div>

      {inKit ? (
        <div className="grid gap-2 rounded-[20px] bg-ink p-6 text-white" data-kit-complete>
          <span className="text-[13px] font-bold tracking-[0.6px] text-coral-200 uppercase">Growing host kit · complete</span>
          <span className="text-[22px] font-extrabold">Kit complete. You&apos;ve built the systems a growing host needs.</span>
          <span className="text-sm opacity-85">Profit, hosting time, booking performance, direct bookings and now linen and stock.</span>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href={routes.freeTools} className="btn btn-coral" data-kit-hub>
              Back to all free tools
            </Link>
            <Link href={serviceHref} className="btn border-[1.5px] border-white bg-transparent text-white hover:text-white" onClick={() => track("next_step_clicked", toolSlug, { type: "laundry" })}>
              Want us to run linen and restocking for you? Laundry and maintenance
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-2 rounded-[20px] bg-ink p-6 text-white" data-next-step>
          <Link href={serviceHref} className="grid gap-1 text-white no-underline hover:text-white" onClick={() => track("next_step_clicked", toolSlug, { type: "laundry" })}>
            <span className="text-[13px] font-bold tracking-[0.6px] text-coral-200 uppercase">Next step</span>
            <span className="text-[20px] font-extrabold">Want us to run linen and restocking for you? Laundry and maintenance →</span>
          </Link>
          <div className="flex flex-wrap gap-x-4 text-sm">
            <button type="button" className="min-h-11 font-bold text-white underline" onClick={sendChecklist}>
              Send cupboard levels to your cleaning checklist
            </button>
            <button type="button" className="min-h-11 font-bold text-white underline" onClick={sendFee}>
              Send laundry cost to the cleaning fee calculator
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-4 text-sm">
        <button
          type="button"
          className="min-h-11 font-bold underline"
          onClick={() => {
            if (!window.confirm("Clear your properties, lists and scenarios from this device?")) return;
            deviceStorage.remove(storageKey);
            deviceStorage.remove(scenariosKey);
            setProps([blank(c)]);
            setActiveId("main");
            setScenarios([]);
            setExample(false);
          }}
        >
          Clear my data
        </button>
        <span className={cn("self-center text-[13px]", storageOk ? "text-muted" : "font-bold text-brand")}>{storageOk ? "Saved on this device only." : "This browser isn't saving data."}</span>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-2 backdrop-blur lg:hidden" data-sticky-bar>
        <span className="flex-1 text-sm font-bold">
          {par.par} sets per bed{tr ? ` · ${Math.round(tr.monthly)} rolls a month` : ""}
        </span>
        <button type="button" className="btn btn-coral min-h-11 px-3" onClick={() => document.querySelector("[data-results]")?.scrollIntoView({ behavior: "smooth" })}>
          See lists
        </button>
      </div>
    </div>
  );
}

const totalBedsOf = (s: Setup) => Object.values(s.beds).reduce((a, n) => a + n, 0) + s.sofaBeds;
