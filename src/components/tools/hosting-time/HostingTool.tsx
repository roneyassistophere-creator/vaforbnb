"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CopyButton } from "@/components/tools/CopyButton";
import { LeadPdfModal } from "@/components/tools/LeadPdfModal";
import { Chips, Num } from "@/components/tools/profit/Fields";
import { SliderField } from "@/components/tools/SliderField";
import { Toggle } from "@/components/tools/Toggle";
import { brand } from "@/config/brand";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { runPackageHref, scenariosKey, storageKey, toolSlug } from "@/content/tools/hostingTimeId";
import { copy } from "@/content/tools/hostingTimeCopy";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import { formatDate, londonToday, type Figures } from "@/lib/tools/figures";
import { money } from "@/lib/tools/format";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import {
  addScenario,
  calcTime,
  cleanScenarios,
  compareScenarios,
  defaultInputs,
  exampleInputs,
  formatHm,
  importInputs,
  longLetHandoff,
  quickDefaults,
  quickToDetailed,
  readContent,
  removeScenario,
  renameScenario,
  summaryText,
  taskDefaults,
  tipsFor,
  UNIT_LABEL,
  validate,
  whatThisMeans,
  type CustomTask,
  type Inputs,
  type QuickValues,
  type Scenario,
} from "@/lib/tools/hosting-time";
import { useInKit } from "./Context";
import { downloadHostingPdf } from "./exports";

type Saved = { v: 1; inputs: Inputs; example: boolean; importedAt: Record<string, string> };
type Tab = "overview" | "where" | "worth" | "handover";
const TAB_LABEL: Record<Tab, string> = { overview: "Overview", where: "Where the time goes", worth: "What it’s worth", handover: "Hand it over" };
const VIOLET = "#5B3FA0";
const h1 = (m: number) => (Math.round((m / 60) * 10) / 10).toString();
const Box = ({ children }: { children: ReactNode }) => <div className="grid min-w-0 gap-4 rounded-[18px] border border-line bg-white p-5">{children}</div>;
const Card = ({ title, id, children, aside }: { title: string; id: string; children: ReactNode; aside?: ReactNode }) => (
  <section aria-labelledby={`${id}-h`} className="grid min-w-0 gap-4 rounded-[20px] border border-line bg-white p-5 md:p-6" data-card={id}>
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 id={`${id}-h`} className="m-0 text-[20px] font-extrabold">
        {title}
      </h2>
      {aside}
    </div>
    {children}
  </section>
);

export function HostingTool({ figures }: { figures: Figures }) {
  const c = useMemo(() => readContent(figures), [figures]);
  const router = useRouter();
  const inKit = useInKit();
  const [inp, setInp] = useState<Inputs>(() => defaultInputs(c));
  const [example, setExample] = useState(false);
  const [ready, setReady] = useState(false);
  const [importedAt, setImportedAt] = useState<Record<string, string>>({});
  const [imported, setImported] = useState<{ text: string; prev: Inputs } | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [sort, setSort] = useState<"time" | "list">("time");
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [scName, setScName] = useState("");
  const [modal, setModal] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [newCustom, setNewCustom] = useState<Omit<CustomTask, "id">>({ name: "", minutes: 30, unit: "week" });
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = deviceStorage.read<Saved>(storageKey);
    const base = defaultInputs(c);
    let next: Inputs = s?.v === 1 && s.inputs && typeof s.inputs.bookings === "number" ? { ...base, ...s.inputs, quick: { ...base.quick, ...s.inputs.quick }, tasks: { ...base.tasks, ...s.inputs.tasks } } : base;
    const at = { ...(s?.importedAt ?? {}) };
    const sources: { kind: string; data: unknown }[] = [];
    const names: string[] = [];
    for (const [kind, label] of [
      ["profit-inputs", "Profit calculator"],
      ["booking-performance", "Booking performance"],
      ["stay-mix", "Booking performance"],
    ] as const) {
      const h = readHandoffData(kind, (x) => x);
      if (h && h.createdAt !== at[kind]) {
        sources.push({ kind, data: h.data });
        at[kind] = h.createdAt;
        if (!names.includes(label)) names.push(label);
      }
    }
    const prev = next;
    const r = sources.length ? importInputs(next, sources, c) : { inputs: next, fields: [] };
    next = r.inputs;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from device storage after hydration */
    setInp(next);
    setImportedAt(at);
    setImported(r.fields.length ? { text: `Imported from ${names.join(" and ")}: ${r.fields.join(", ")}.`, prev } : null);
    setExample(s?.example === true && !r.fields.length);
    setScenarios(cleanScenarios(deviceStorage.read(scenariosKey), c.model.maxScenarios));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    track("tool_opened", toolSlug, { type: next.mode });
    if (new URLSearchParams(window.location.search).get("kit") === "growing") track("kit_started", toolSlug, { type: "growing" });
  }, [c]);
  useEffect(() => {
    if (ready) deviceStorage.write(storageKey, { v: 1, inputs: inp, example, importedAt } satisfies Saved);
  }, [ready, inp, example, importedAt]);
  useEffect(() => {
    if (ready) deviceStorage.write(scenariosKey, scenarios);
  }, [ready, scenarios]);

  const set = (patch: Partial<Inputs>) => {
    setInp((x) => ({ ...x, ...patch }));
    setExample(false);
  };
  const setQ = (patch: Partial<QuickValues>) => set({ quick: { ...inp.quick, ...patch } });
  const setTask = (id: string, patch: Partial<Inputs["tasks"][string]>) => set({ tasks: { ...inp.tasks, [id]: { ...inp.tasks[id], ...patch } } });
  const errors = validate(inp);
  const valid = Object.keys(errors).length === 0;
  const r = valid ? calcTime(inp, c) : null;
  const tips = r ? tipsFor(r, c) : [];
  const qd = quickDefaults(c);

  const shown = useRef(false);
  useEffect(() => {
    if (ready && r && r.totalMinutes > 0 && !shown.current) {
      shown.current = true;
      track("result_shown", toolSlug, { type: inp.mode });
    }
  }, [ready, r, inp.mode]);

  const switchMode = (mode: Inputs["mode"]) => {
    if (mode === inp.mode) return;
    setInp((x) => (mode === "detailed" ? { ...x, mode, tasks: quickToDetailed(x.quick, c, x.tasks) } : { ...x, mode }));
    track("mode_switched", toolSlug, { type: mode });
  };
  const useAssumptions = () => {
    set({ quick: quickDefaults(c), tasks: inp.mode === "detailed" ? taskDefaults(c) : inp.tasks });
    track("assumptions_used", toolSlug, { type: inp.mode });
  };
  const clearOwn = () => {
    const zeroQ = Object.fromEntries(Object.keys(inp.quick).map((k) => [k, 0])) as QuickValues;
    const zeroT = Object.fromEntries(Object.entries(inp.tasks).map(([k, v]) => [k, { ...v, a: 0, b: 0 }]));
    set({ quick: zeroQ, tasks: zeroT });
  };
  const toLongLet = () => {
    if (!r) return;
    writeHandoff(makeHandoff("hosting-time", toolSlug, longLetHandoff(inp, r)));
    track("handoff_clicked", toolSlug, { type: "short-let-vs-long-let" });
    const t = toolById("short-let-vs-long-let");
    if (t) router.push(toolLink(t));
  };
  const tabs: Tab[] = ["overview", "where", "worth", "handover"];
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : -1;
    if (n < 0) return;
    e.preventDefault();
    setTab(tabs[n]);
    document.getElementById(`ht-tab-${tabs[n]}`)?.focus();
  };
  const groups = [...new Set(c.tasks.map((t) => t.category))];
  const svl = toolById("short-let-vs-long-let");
  const perf = toolById("booking-performance");
  const resetDot = (isDefault: boolean, onReset: () => void, label: string) =>
    !isDefault && (
      <button type="button" className="min-h-11 px-1 text-[13px] font-bold text-[#5B3FA0] underline underline-offset-2" onClick={onReset} aria-label={`Use the default for ${label}`}>
        <span aria-hidden="true">● </span>Use default
      </button>
    );

  return (
    <div className="grid min-w-0 gap-6 pb-20 lg:pb-0" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      <div className="grid gap-4">
        <div role="radiogroup" aria-label="Mode" className="grid grid-cols-2 gap-1 rounded-[18px] border border-line bg-white p-1.5 md:max-w-[560px]">
          {(
            [
              ["quick", "Quick (6 sliders)"],
              ["detailed", "Detailed (every task)"],
            ] as [Inputs["mode"], string][]
          ).map(([m, label]) => (
            <button key={m} type="button" role="radio" aria-checked={inp.mode === m} onClick={() => switchMode(m)} className={cn("min-h-12 rounded-[14px] px-2 text-[15px] font-extrabold", inp.mode === m ? "text-white" : "text-ink hover:bg-cloud-2")} style={inp.mode === m ? { background: VIOLET } : undefined} data-mode={m}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-outline min-h-11" onClick={useAssumptions} data-assumptions>
            Use our starting assumptions
          </button>
          <button type="button" className="btn btn-outline min-h-11" onClick={clearOwn} data-clear-own>
            Clear to enter my own
          </button>
          <button type="button" className="btn btn-outline min-h-11" onClick={() => (setInp({ ...exampleInputs(c), mode: inp.mode, tasks: inp.mode === "detailed" ? quickToDetailed(quickDefaults(c), c) : taskDefaults(c) }), setExample(true), setImported(null))} data-example>
            Try an example
          </button>
          <button type="button" className="min-h-11 px-2 text-sm font-bold underline underline-offset-2" onClick={() => (setInp(defaultInputs(c)), setExample(false), setImported(null))} data-reset>
            Reset
          </button>
        </div>
        {example && (
          <p className="m-0 rounded-[14px] bg-amber-25 px-4 py-3 text-sm font-semibold text-ink-copy" data-example-banner>
            {c.example.note}
          </p>
        )}
        {imported && (
          <p className="m-0 flex flex-wrap items-center gap-2 rounded-[14px] bg-green-25 px-4 py-3 text-sm font-semibold" role="status" data-imported>
            {imported.text}
            <button type="button" className="min-h-11 px-1 font-bold underline" onClick={() => (setInp(imported.prev), setImported(null))}>
              Undo import
            </button>
          </p>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="grid min-w-0 gap-4">
          {/* BOOKINGS */}
          <Card title="Bookings" id="bookings">
            <Chips
              legend="How many bookings a month?"
              name="ht-bk"
              value={inp.bookingsKind}
              onChange={(bookingsKind) => set({ bookingsKind })}
              options={[
                { value: "number", label: "I know my bookings" },
                { value: "occupancy", label: "Work it out from my occupancy" },
              ]}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {inp.bookingsKind === "number" ? (
                <Num id="ht-bookings" label="Bookings per month" value={inp.bookings} onChange={(bookings) => set({ bookings })} hint="Decimals are fine." error={errors.bookings} />
              ) : (
                <Num id="ht-occ" label="Occupancy" suffix="%" value={inp.occupancy} onChange={(occupancy) => set({ occupancy })} hint={r ? `${r.bookings.toFixed(2)} bookings a month` : undefined} error={errors.occupancy} />
              )}
              <Num id="ht-stay" label="Average stay" suffix="nights" value={inp.avgStay} onChange={(avgStay) => set({ avgStay })} hint="For time per booked night." error={errors.avgStay} />
              <Num
                id="ht-turnovers"
                label="Turnovers per month"
                value={inp.turnovers ?? (r?.bookings ?? inp.bookings)}
                onChange={(turnovers) => set({ turnovers })}
                hint={
                  inp.turnovers === null ? (
                    "Same as bookings."
                  ) : (
                    <button type="button" className="font-bold text-ink underline" onClick={() => set({ turnovers: null })}>
                      Same as bookings
                    </button>
                  )
                }
                error={errors.turnovers}
              />
              <Num id="ht-enquiries" label="Enquiries that don’t book (a month)" value={inp.enquiries} onChange={(enquiries) => set({ enquiries })} hint="Optional." error={errors.enquiries} />
            </div>
          </Card>

          {/* TASKS */}
          {inp.mode === "quick" ? (
            <Card title="Your time" id="quick" aside={<span className="rounded-md bg-[#F0ECF8] px-2 py-1 text-[11px] font-extrabold tracking-[0.6px] text-[#5B3FA0]">ASSUMPTION until you change it</span>}>
              {(
                [
                  ["messaging", c.quick.messaging.label, c.quick.messaging.max, "min"],
                  ["turnover", c.quick.turnover.label, c.quick.turnover.max, "min"],
                  ["reviews", c.quick.reviews.label, c.quick.reviews.max, "min"],
                  ["pricing", c.quick.pricing.label, c.quick.pricing.max, "min"],
                ] as [keyof QuickValues, string, number, string][]
              ).map(([k, label, max, unit]) => (
                <SliderField key={k} label={label} value={String(inp.quick[k])} onChange={(v) => setQ({ [k]: v === "" ? 0 : Number(v) })} min={0} max={max} step={1} unit={unit} name={`ht-q-${k}`} error={errors[`quick.${k}`]}>
                  {resetDot(inp.quick[k] === qd[k], () => setQ({ [k]: qd[k] }), label)}
                </SliderField>
              ))}
              <div className="grid gap-3 sm:grid-cols-2">
                <Num id="ht-q-issues" label="Maintenance issues a month" value={inp.quick.issues} onChange={(issues) => setQ({ issues })} error={errors["quick.issues"]} />
                <Num id="ht-q-issue-min" label="Minutes per issue" suffix="min" value={inp.quick.issueMinutes} onChange={(issueMinutes) => setQ({ issueMinutes })} hint="Finding and booking trades." error={errors["quick.issueMinutes"]} />
              </div>
              <SliderField label={c.quick.admin.label} hint="Finance, platform admin, compliance." value={String(inp.quick.adminHours)} onChange={(v) => setQ({ adminHours: v === "" ? 0 : Number(v) })} min={0} max={c.quick.admin.max} step={0.25} unit="h" name="ht-q-admin" error={errors["quick.adminHours"]}>
                {resetDot(inp.quick.adminHours === qd.adminHours, () => setQ({ adminHours: qd.adminHours }), c.quick.admin.label)}
              </SliderField>
            </Card>
          ) : (
            <Card title="Every task" id="detailed">
              {groups.map((g) => (
                <fieldset key={g} className="m-0 grid min-w-0 gap-3 rounded-[14px] border border-line p-3" data-group={g}>
                  <legend className="px-1 text-[13px] font-extrabold tracking-[0.6px] text-muted uppercase">{g}</legend>
                  {c.tasks
                    .filter((t) => t.category === g)
                    .map((t) => {
                      const v = inp.tasks[t.id];
                      return (
                        <div key={t.id} role="group" aria-label={t.label} className={cn("grid gap-2 rounded-[12px] p-2", v.used ? "bg-cloud-2" : "")} data-task={t.id}>
                          <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
                            <input type="checkbox" className="size-5 accent-[#5B3FA0]" checked={v.used} onChange={(e) => setTask(t.id, { used: e.target.checked })} />
                            {t.label}
                            <span className="text-[12px] font-semibold text-muted">· {UNIT_LABEL[t.unit]}</span>
                          </label>
                          {v.used && (
                            <div className="grid gap-3 sm:max-w-[420px] sm:grid-cols-2">
                              {t.kind === "minutes" && <Num id={`ht-${t.id}-a`} label="Minutes" suffix="min" value={v.a} onChange={(a) => setTask(t.id, { a })} error={errors[`task.${t.id}`]} />}
                              {t.kind === "hours" && <Num id={`ht-${t.id}-a`} label="Hours" suffix="h" value={v.a} onChange={(a) => setTask(t.id, { a })} error={errors[`task.${t.id}`]} />}
                              {t.kind === "count" && (
                                <>
                                  <Num id={`ht-${t.id}-a`} label="How many a month" value={v.a} onChange={(a) => setTask(t.id, { a })} error={errors[`task.${t.id}`]} />
                                  <Num id={`ht-${t.id}-b`} label="Minutes each" suffix="min" value={v.b} onChange={(b) => setTask(t.id, { b })} />
                                </>
                              )}
                              {t.kind === "handover" && (
                                <>
                                  <Num id={`ht-${t.id}-a`} label="Minutes on site" suffix="min" value={v.a} onChange={(a) => setTask(t.id, { a })} error={errors[`task.${t.id}`]} />
                                  <Num id={`ht-${t.id}-b`} label="Travel each way" suffix="min" value={v.b} onChange={(b) => setTask(t.id, { b })} />
                                </>
                              )}
                              {t.hint && <p className="m-0 text-[12px] text-muted sm:col-span-2">{t.hint}</p>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  {g === "Listing" && inp.portfolioOn && inp.tasks.listing.used && <Toggle label="Listing updates are shared across properties" checked={inp.listingShared} onChange={(listingShared) => set({ listingShared })} />}
                </fieldset>
              ))}
              <fieldset className="m-0 grid min-w-0 gap-3 rounded-[14px] border border-line p-3" data-group="Custom">
                <legend className="px-1 text-[13px] font-extrabold tracking-[0.6px] text-muted uppercase">Custom tasks</legend>
                {inp.custom.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-[12px] bg-cloud-2 px-3 py-1.5 text-sm" data-custom={t.name}>
                    <span className="flex-1 font-bold">
                      {t.name} · {t.minutes} min {UNIT_LABEL[t.unit]}
                    </span>
                    <button type="button" className="min-h-11 px-2 font-bold text-brand underline" onClick={() => set({ custom: inp.custom.filter((x) => x.id !== t.id) })}>
                      Remove
                    </button>
                  </div>
                ))}
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_170px_auto] sm:items-end">
                  <div className="grid gap-1.5">
                    <label htmlFor="ht-custom-name" className="text-[15px] font-bold">
                      Task name
                    </label>
                    <input id="ht-custom-name" className="field min-h-11" value={newCustom.name} onChange={(e) => setNewCustom({ ...newCustom, name: e.target.value })} placeholder="e.g. Social media" />
                  </div>
                  <Num id="ht-custom-min" label="Minutes" value={newCustom.minutes} onChange={(minutes) => setNewCustom({ ...newCustom, minutes })} />
                  <div className="grid gap-1.5">
                    <label htmlFor="ht-custom-unit" className="text-[15px] font-bold">
                      How often
                    </label>
                    <select id="ht-custom-unit" className="field min-h-11" value={newCustom.unit} onChange={(e) => setNewCustom({ ...newCustom, unit: e.target.value as CustomTask["unit"] })}>
                      {(["booking", "turnover", "week", "month", "year"] as const).map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABEL[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline min-h-11"
                    disabled={!newCustom.name.trim() || !(newCustom.minutes >= 0)}
                    onClick={() => {
                      set({ custom: [...inp.custom, { ...newCustom, name: newCustom.name.trim(), id: `c${Date.now().toString(36)}` }] });
                      setNewCustom({ name: "", minutes: 30, unit: "week" });
                    }}
                    data-add-custom
                  >
                    Add task
                  </button>
                </div>
              </fieldset>
            </Card>
          )}

          {/* PORTFOLIO + VALUE */}
          <Card title="Several properties and your time’s value" id="extra">
            <Toggle label="I have several properties" checked={inp.portfolioOn} onChange={(portfolioOn) => set({ portfolioOn, properties: portfolioOn && !inp.properties.length ? [{ id: "p1", name: "Property 1", bookings: r?.bookings ?? inp.bookings, turnovers: null }] : inp.properties })} />
            {inp.portfolioOn && (
              <div className="grid gap-3" data-portfolio>
                {inp.properties.map((p, i) => (
                  <div key={p.id} className="grid gap-2 rounded-[12px] bg-cloud-2 p-3 sm:grid-cols-[minmax(0,1fr)_150px_auto] sm:items-end" data-property={p.name}>
                    <div className="grid gap-1.5">
                      <label htmlFor={`ht-p-${p.id}`} className="text-sm font-bold">
                        Property name
                      </label>
                      <input id={`ht-p-${p.id}`} className="field min-h-11" value={p.name} onChange={(e) => set({ properties: inp.properties.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)) })} />
                    </div>
                    <Num id={`ht-pb-${p.id}`} label={`${p.name || `Property ${i + 1}`}: bookings a month`} value={p.bookings} onChange={(bookings) => set({ properties: inp.properties.map((x) => (x.id === p.id ? { ...x, bookings } : x)) })} error={errors[`property.${p.id}`]} />
                    <button type="button" className="min-h-11 px-2 text-sm font-bold text-brand underline" onClick={() => set({ properties: inp.properties.filter((x) => x.id !== p.id) })} aria-label={`Remove ${p.name}`}>
                      Remove
                    </button>
                  </div>
                ))}
                <button type="button" className="btn btn-outline min-h-11 justify-self-start" onClick={() => set({ properties: [...inp.properties, { id: `p${Date.now().toString(36)}`, name: `Property ${inp.properties.length + 1}`, bookings: r?.bookings ?? 0, turnovers: null }] })} data-add-property>
                  + Add a property
                </button>
                <Toggle label="Admin time is shared across properties" checked={inp.shared} onChange={(shared) => set({ shared })} hint="Bookkeeping, platform admin, compliance and tax are counted once. Per-booking, per-turnover and pricing time is counted for each property." />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Num id="ht-value" label="Value my time at (optional)" prefix="£" suffix="/hour" value={inp.hourValue} onChange={(hourValue) => set({ hourValue })} error={errors.hourValue} />
              <Num id="ht-profit" label="My monthly profit (optional)" prefix="£" value={inp.profit} onChange={(profit) => set({ profit })} hint="For your effective hourly earnings." error={errors.profit} />
            </div>
          </Card>
        </div>

        {/* HEADLINE */}
        <div ref={panelRef} className="grid scroll-mt-4 gap-3 lg:sticky lg:top-4">
          {!r ? (
            <p className="m-0 rounded-[14px] bg-amber-25 px-4 py-3 text-sm font-bold" data-no-result>
              Fix the fields marked in red to see your hours.
            </p>
          ) : (
            <section aria-label="Your hosting time" className="grid gap-4 rounded-[22px] border-2 bg-white p-5" style={{ borderColor: VIOLET }} data-headline>
              <div aria-live="polite" aria-atomic="true" className="grid gap-1">
                <p className="m-0 text-[13px] font-extrabold tracking-[0.8px] text-muted uppercase">Your hosting time</p>
                <p className="m-0 text-[36px] leading-[1.05] font-extrabold tracking-[-1px] tabular-nums" data-hours>
                  {formatHm(r.totalMinutes)} <span className="text-[17px] font-bold text-ink-copy">a month</span>
                </p>
                <p className="m-0 text-[15px] font-semibold text-ink-copy" data-year>
                  {Math.round(r.hoursYear)} hours a year · {r.workingDays.toFixed(1)} working days
                </p>
              </div>
              <div className="grid gap-2">
                <div className="rounded-[14px] p-3" style={{ background: "#F0ECF8" }} data-tile="per-booking">
                  <span className="text-[15px] font-extrabold tabular-nums">{r.perBooking === null ? "–" : formatHm(r.perBooking)}</span> <span className="text-sm text-ink-copy">per booking</span>
                </div>
                {r.categories[0] && (
                  <div className="rounded-[14px] p-3" style={{ background: "#F0ECF8" }} data-tile="drain">
                    <span className="text-sm text-ink-copy">Biggest drain:</span>{" "}
                    <span className="text-[15px] font-extrabold">
                      {r.categories[0].category} ({h1(r.categories[0].minutes)} h a month)
                    </span>
                  </div>
                )}
                {r.outOfHours && (
                  <div className="rounded-[14px] p-3" style={{ background: "#F0ECF8" }} data-tile="ooh">
                    <span className="text-sm text-ink-copy">Out-of-hours:</span> <span className="text-[15px] font-extrabold">{r.outOfHours.messages} interruptions a month</span>
                  </div>
                )}
              </div>
              {r.effectiveHourly !== null && (
                <p className="m-0 text-[17px] font-extrabold" data-effective>
                  Your hosting pays you {money(r.effectiveHourly)} an hour
                </p>
              )}
            </section>
          )}
          <p className="m-0 text-center text-[12px] text-muted">{copy.assumptionsChip}</p>
        </div>
      </div>

      {r && (
        <section aria-label="Results" className="grid min-w-0 gap-4" data-results>
          <div role="tablist" aria-label="Results" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {tabs.map((t, i) => (
              <button key={t} id={`ht-tab-${t}`} type="button" role="tab" aria-selected={tab === t} aria-controls={`ht-panel-${t}`} tabIndex={tab === t ? 0 : -1} onKeyDown={(e) => onTabKey(e, i)} onClick={() => (setTab(t), track("tab_viewed", toolSlug, { type: t }))} className={cn("min-h-11 flex-none rounded-full border-[1.5px] px-4 text-sm font-bold", tab === t ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink")} data-tab={t}>
                {TAB_LABEL[t]}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`ht-panel-${tab}`} aria-labelledby={`ht-tab-${tab}`} className="min-w-0" data-panel={tab}>
            {tab === "overview" && (
              <Box>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-lg font-extrabold">Task by task</h3>
                  <button type="button" className="min-h-11 px-2 text-sm font-bold underline" onClick={() => setSort(sort === "time" ? "list" : "time")} data-sort>
                    Sort: {sort === "time" ? "most time first" : "task list order"}
                  </button>
                </div>
                <div className="-mx-5 overflow-x-auto px-5">
                  <table className="w-full min-w-[560px] border-collapse text-sm" data-task-table>
                    <thead className="text-[12px] text-muted uppercase">
                      <tr>
                        <th className="py-1.5 text-left">Task</th>
                        <th className="py-1.5 pl-3 text-left">Each</th>
                        <th className="py-1.5 pl-3 text-left">How often</th>
                        <th className="py-1.5 pl-3 text-right" aria-sort={sort === "time" ? "descending" : "none"}>
                          A month
                        </th>
                        <th className="py-1.5 pl-3 text-right">% of total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(sort === "time" ? [...r.lines].sort((a, b) => b.monthly - a.monthly) : r.lines)
                        .filter((l) => l.monthly > 0)
                        .map((l) => (
                          <tr key={l.id} className="border-t border-line" data-line={l.id}>
                            <th scope="row" className="py-1.5 text-left font-normal">{l.label}</th>
                            <td className="py-1.5 pl-3 whitespace-nowrap tabular-nums">{l.perUnit}</td>
                            <td className="py-1.5 pl-3 whitespace-nowrap">{l.unit === "custom" ? "" : UNIT_LABEL[l.unit]}</td>
                            <td className="py-1.5 pl-3 text-right whitespace-nowrap tabular-nums">{formatHm(l.monthly)}</td>
                            <td className="py-1.5 pl-3 text-right tabular-nums">{r.totalMinutes > 0 ? `${((l.monthly / r.totalMinutes) * 100).toFixed(1)}%` : "—"}</td>
                          </tr>
                        ))}
                      <tr className="border-t-2 border-ink font-extrabold">
                        <th scope="row" className="py-1.5 text-left" colSpan={3}>Total</th>
                        <td className="py-1.5 pl-3 text-right tabular-nums">{formatHm(r.totalMinutes)}</td>
                        <td className="py-1.5 pl-3 text-right">100%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                {r.portfolio && (
                  <table className="w-full border-collapse text-sm" data-portfolio-table>
                    <caption className="mb-1 text-left text-[13px] font-extrabold text-muted uppercase">By property</caption>
                    <tbody>
                      {r.portfolio.map((p) => (
                        <tr key={p.id} className="border-t border-line">
                          <th scope="row" className="py-1.5 text-left font-normal">{p.name}</th>
                          <td className="py-1.5 text-right tabular-nums">{formatHm(p.minutes)}</td>
                        </tr>
                      ))}
                      {inp.shared && (
                        <tr className="border-t border-line">
                          <th scope="row" className="py-1.5 text-left font-normal">Shared admin (counted once)</th>
                          <td className="py-1.5 text-right tabular-nums">{formatHm(r.totalMinutes - r.portfolio.reduce((s, p) => s + p.minutes, 0))}</td>
                        </tr>
                      )}
                      <tr className="border-t-2 border-ink font-extrabold">
                        <th scope="row" className="py-1.5 text-left">Total</th>
                        <td className="py-1.5 text-right tabular-nums" data-portfolio-total>
                          {formatHm(r.totalMinutes)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
                {r.perNight !== null && <p className="m-0 text-sm text-ink-copy">That’s {formatHm(r.perNight)} for every booked night.</p>}
              </Box>
            )}
            {tab === "where" && (
              <Box>
                <h3 className="m-0 text-lg font-extrabold">Where the time goes</h3>
                <figure className="m-0 grid gap-2" aria-hidden="true" data-category-chart>
                  {r.categories.map((x) => (
                    <div key={x.category} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-2">
                      <span className="text-[13px] font-bold">{x.category}</span>
                      <span className="flex items-center gap-2">
                        <span className="h-6 rounded-[4px]" style={{ width: `${Math.max(1, (x.minutes / r.categories[0].minutes) * 70)}%`, background: VIOLET }} />
                        <span className="text-[12px] font-extrabold whitespace-nowrap tabular-nums">
                          {h1(x.minutes)} h · {(x.share * 100).toFixed(1)}%
                        </span>
                      </span>
                    </div>
                  ))}
                </figure>
                <table className="w-full border-collapse text-sm" data-category-table>
                  <caption className="sr-only-label">Hours a month by category</caption>
                  <tbody>
                    {r.categories.map((x) => (
                      <tr key={x.category} className="border-t border-line">
                        <th scope="row" className="py-1 text-left font-normal">{x.category}</th>
                        <td className="py-1 text-right tabular-nums">{formatHm(x.minutes)} a month ({(x.share * 100).toFixed(1)}%)</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {r.perTurnover > 0 && <p className="m-0 text-sm font-semibold" data-rhythm>Most of your time lands on changeover days: about {Math.round(r.perTurnover)} minutes per turnover.</p>}
              </Box>
            )}
            {tab === "worth" && (
              <Box>
                <h3 className="m-0 text-lg font-extrabold">What your time is worth</h3>
                {r.value ? (
                  <p className="m-0 text-[15px]" data-value>
                    At {money(inp.hourValue)} an hour, your hosting time is worth <strong>{money(r.value.month)} a month</strong> ({money(r.value.year, 0)} a year).
                  </p>
                ) : (
                  <p className="m-0 text-sm text-muted">Add “Value my time at” to see what your hours are worth.</p>
                )}
                {r.effectiveHourly !== null ? (
                  <p className="m-0 text-[15px]" data-effective-line>
                    Your hosting pays you <strong>{money(r.effectiveHourly)} an hour</strong>. That’s {r.effectiveHourly >= c.wage.rate ? "above" : "below"} the National Living Wage ({money(c.wage.rate)}/hour from {formatDate(c.wage.from)}).
                  </p>
                ) : (
                  <p className="m-0 text-sm text-muted">Add your monthly profit to see your effective hourly earnings.</p>
                )}
                {svl && (
                  <button type="button" className="btn btn-outline min-h-11 justify-self-start" onClick={toLongLet} data-to-longlet>
                    Compare with long-letting →
                  </button>
                )}
              </Box>
            )}
            {tab === "handover" && (
              <Box>
                <h3 className="m-0 text-lg font-extrabold">What a team could take off your plate</h3>
                <p className="m-0 text-[15px] font-semibold" data-handover>
                  About {h1(r.delegable)} hours a month could be handed over · {h1(r.keep)} hours stay with you (decisions and approvals)
                </p>
                <figure className="m-0" aria-hidden="true" data-handover-chart>
                  <span className="flex h-8 overflow-hidden rounded-[6px]">
                    <span style={{ width: `${r.totalMinutes > 0 ? (r.delegable / r.totalMinutes) * 100 : 0}%`, background: VIOLET }} />
                    <span className="bg-[#C9CED3]" style={{ width: `${r.totalMinutes > 0 ? (r.keep / r.totalMinutes) * 100 : 0}%` }} />
                  </span>
                  <figcaption className="mt-1 flex flex-wrap gap-x-4 text-[12px] text-muted">
                    <span>
                      <span className="mr-1 inline-block size-2.5 rounded-[2px]" style={{ background: VIOLET }} />
                      Could be handed over
                    </span>
                    <span>
                      <span className="mr-1 inline-block size-2.5 rounded-[2px] bg-[#C9CED3]" />
                      Stays with you
                    </span>
                  </figcaption>
                </figure>
                <ul className="m-0 grid list-none gap-1 p-0 text-sm" data-handover-list>
                  {[...r.lines]
                    .filter((l) => l.monthly * l.share > 0)
                    .sort((a, b) => b.monthly * b.share - a.monthly * a.share)
                    .slice(0, 6)
                    .map((l) => (
                      <li key={l.id} className="flex justify-between gap-3 border-t border-line pt-1">
                        <span>
                          {l.label}
                          {l.share < 1 ? <span className="text-muted"> (partly)</span> : ""}
                        </span>
                        <span className="tabular-nums">{formatHm(l.monthly * l.share)}</span>
                      </li>
                    ))}
                </ul>
                <p className="m-0 rounded-[12px] bg-[#F0ECF8] px-4 py-3 text-sm font-semibold" data-service-hours>
                  {c.model.serviceHours}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href={runPackageHref} className="btn btn-coral min-h-11" onClick={() => track("next_step_clicked", toolSlug, { type: "run" })}>
                    See the Run package
                  </Link>
                  <a href={brand.links.bookCall} className="btn btn-outline min-h-11" onClick={() => track("next_step_clicked", toolSlug, { type: "call" })}>
                    Book a 20-minute call
                  </a>
                </div>
              </Box>
            )}
          </div>

          <div className="grid gap-3 rounded-[18px] border border-line bg-white p-4" data-actions>
            <div className="flex flex-wrap items-end gap-2">
              <CopyButton getText={() => summaryText(inp, c)} label="Copy summary" className="btn btn-outline min-h-11" onCopied={() => track("copied", toolSlug)} />
              <button type="button" className="btn btn-coral min-h-11" onClick={() => setModal(true)} data-pdf>
                Download PDF
              </button>
              <div className="grid gap-1.5">
                <label htmlFor="ht-sc-name" className="text-sm font-bold">
                  Scenario name
                </label>
                <input id="ht-sc-name" className="field min-h-11" value={scName} maxLength={40} onChange={(e) => setScName(e.target.value)} placeholder="e.g. Now, or With help" />
              </div>
              <button
                type="button"
                className="btn btn-outline min-h-11"
                disabled={scenarios.length >= c.model.maxScenarios}
                onClick={() => {
                  const res = addScenario(scenarios, scName, inp, c.model.maxScenarios);
                  if (res.full) return;
                  setScenarios(res.list);
                  setSelected((s) => (s.length < c.model.compareMax ? [...s, res.list[res.list.length - 1].id] : s));
                  setScName("");
                  track("scenario_saved", toolSlug, { count: res.list.length });
                }}
                data-save-scenario
              >
                Save scenario
              </button>
            </div>
            {scenarios.length > 0 && (
              <ul className="m-0 grid list-none gap-2 p-0" data-scenario-list>
                {scenarios.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-[12px] bg-cloud-2 px-3 py-1.5">
                    <label className="flex min-h-11 items-center">
                      <input type="checkbox" className="size-5" checked={selected.includes(s.id)} disabled={!selected.includes(s.id) && selected.length >= c.model.compareMax} onChange={(e) => setSelected(e.target.checked ? [...selected, s.id] : selected.filter((x) => x !== s.id))} />
                      <span className="sr-only-label">Compare {s.name}</span>
                    </label>
                    <input aria-label={`Rename ${s.name}`} className="field min-h-11 min-w-0 flex-1" defaultValue={s.name} onBlur={(e) => setScenarios((l) => renameScenario(l, s.id, e.target.value))} />
                    <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setInp({ ...defaultInputs(c), ...s.inputs })}>
                      Load
                    </button>
                    <button type="button" className="min-h-11 px-2 text-sm font-bold text-brand underline" onClick={() => (setScenarios((l) => removeScenario(l, s.id)), setSelected((x) => x.filter((i) => i !== s.id)))}>
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selected.length > 1 && (
              <div className="-mx-4 overflow-x-auto px-4">
                <table className="w-full min-w-[420px] border-collapse text-sm" data-compare>
                  <thead>
                    <tr>
                      <th />
                      {scenarios
                        .filter((s) => selected.includes(s.id))
                        .map((s) => (
                          <th key={s.id} className="py-2 pl-4 text-right font-extrabold">{s.name}</th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {compareScenarios(scenarios.filter((s) => selected.includes(s.id)), c).map((row) => (
                      <tr key={row.label} className={cn("border-t border-line", row.differs && "bg-amber-25")} data-differs={row.differs ? "" : undefined}>
                        <th scope="row" className="py-1.5 text-left">
                          {row.label}
                          {row.differs && <span className="sr-only-label"> (differs)</span>}
                        </th>
                        {row.values.map((v, i) => (
                          <td key={i} className="py-1.5 pl-4 text-right whitespace-nowrap tabular-nums">{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TIPS */}
      {tips.length > 0 && (
        <section aria-labelledby="ht-tips" className="grid gap-3" data-tips>
          <h2 id="ht-tips" className="h2 m-0 text-[24px]">
            Time-saving tips for your biggest drains
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {tips.map((t) => {
              const tool = t.tool ? toolById(t.tool) : undefined;
              const href = t.href === "financeSheet" ? brand.downloads.financeSheet : tool ? toolLink(tool) : undefined;
              return (
                <article key={t.id} className="grid content-start gap-2 rounded-[18px] border border-line bg-white p-5" data-tip={t.id}>
                  <p className="m-0 text-[15px] leading-[1.6]">{t.text}</p>
                  {href && t.linkLabel && (
                    <Link href={href} className="text-sm font-bold text-[#5B3FA0]">
                      {t.linkLabel}
                      {tool && !isLive(tool) ? " (coming soon)" : ""} →
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* WHAT THIS MEANS + NEXT STEP */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="rounded-[20px] border border-line bg-white p-6 md:p-8">
          <h2 className="h2 mb-2 text-[24px]">What this means</h2>
          <p className="m-0 text-base leading-[1.7] text-ink-copy" aria-live="polite" data-what-this-means>
            {r ? whatThisMeans(inp, r, c) : "Enter your bookings and task times to see where your hours go."}
          </p>
        </div>
        {inKit ? (
          <div className="flex flex-col rounded-[20px] p-6 text-white md:p-8" style={{ background: VIOLET }} data-next-step="kit">
            <p className="eyebrow text-white/80">{copy.kit.eyebrow}</p>
            <h2 className="m-0 mb-2 text-[22px] leading-[1.2] font-extrabold text-white">{copy.kit.title}</h2>
            <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.6] text-white/85">{copy.kit.text}</p>
            <div>
              <Link href={perf ? `${toolLink(perf)}${isLive(perf) ? "?kit=growing" : ""}` : "/free-tools"} className="btn btn-coral" onClick={() => track("next_step_clicked", toolSlug, { type: "kit" })} data-kit-next>
                {copy.kit.cta} →
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col rounded-[20px] bg-[#F0ECF8] p-6 md:p-8" data-next-step="service">
            <p className="eyebrow text-[#5B3FA0]">{copy.nextStep.eyebrow}</p>
            <h2 className="m-0 mb-2 text-[22px] leading-[1.2] font-extrabold">{copy.nextStep.title.replace("{hours}", r && r.delegable > 0 ? `about ${h1(r.delegable)}` : "some")}</h2>
            <p className="m-0 mb-5 flex-1 text-[15px] leading-[1.6] text-ink-copy">{copy.nextStep.text}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={runPackageHref} className="btn btn-coral" onClick={() => track("next_step_clicked", toolSlug, { type: "run" })}>
                {copy.nextStep.cta} →
              </Link>
              <a href={brand.links.bookCall} className="text-sm font-bold text-[#5B3FA0] underline underline-offset-2">
                {copy.nextStep.call}
              </a>
            </div>
          </div>
        )}
      </div>

      {r && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white px-4 py-2.5 shadow-[0_-6px_20px_rgba(20,33,43,0.12)] lg:hidden" style={{ borderColor: VIOLET }} data-mobile-bar>
          <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3">
            <p className="m-0 text-[14px] font-extrabold tabular-nums">
              {formatHm(r.totalMinutes)} a month · {Math.round(r.hoursYear)} h a year
            </p>
            <button type="button" className="btn btn-coral min-h-11 px-3.5 text-sm" onClick={() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              See result
            </button>
          </div>
        </div>
      )}

      <p className="m-0 text-[13px] text-muted">
        Your figures stay on this device.{" "}
        {confirmClear ? (
          <>
            <button
              type="button"
              className="inline-flex min-h-11 items-center font-bold text-brand underline"
              onClick={() => {
                deviceStorage.remove(storageKey);
                deviceStorage.remove(scenariosKey);
                setScenarios([]);
                setSelected([]);
                setInp(defaultInputs(c));
                setImported(null);
                setConfirmClear(false);
              }}
              data-clear-confirm
            >
              Yes, clear my data
            </button>{" "}
            <button type="button" className="inline-flex min-h-11 items-center font-bold underline" onClick={() => setConfirmClear(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className="inline-flex min-h-11 items-center font-bold text-ink underline" onClick={() => setConfirmClear(true)} data-clear>
            Clear my data
          </button>
        )}
      </p>

      <LeadPdfModal
        open={modal}
        onClose={() => setModal(false)}
        toolSlug={toolSlug}
        copy={copy.pdfModal}
        makePdf={async () => {
          track("file_downloaded", toolSlug, { type: "pdf" });
          await downloadHostingPdf(inp, c, copy.disclaimer, `hosting-time-${londonToday()}.pdf`, new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
        }}
      />
    </div>
  );
}
