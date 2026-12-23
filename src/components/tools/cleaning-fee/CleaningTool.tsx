"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CopyButton } from "@/components/tools/CopyButton";
import { Chips, Num } from "@/components/tools/profit/Fields";
import { Toggle } from "@/components/tools/Toggle";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { scenariosKey, storageKey, toolSlug } from "@/content/tools/cleaningFeeId";
import { toolPath as profitPath } from "@/content/tools/profitId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import type { Figures } from "@/lib/tools/figures";
import { money, percent } from "@/lib/tools/format";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import {
  addScenario,
  byStayLength,
  calculate,
  cleanScenarios,
  compareScenarios,
  compareSummary,
  defaultInputs,
  exampleInputs,
  importFromProfit,
  importChecklist,
  importLinen,
  importStayMix,
  OPTION_LABEL,
  pennies,
  profitHandoff,
  readContent,
  removeScenario,
  renameScenario,
  stayMix,
  summaryText,
  validate,
  type Inputs,
  type OptionId,
  type Scenario,
} from "@/lib/tools/cleaning-fee";
import { useCleaning } from "./Context";

type Saved = { v: 1; inputs: Inputs; example: boolean; importedAt: Record<string, string> };
type Tab = "overview" | "compare" | "mix";
const TAB_LABEL: Record<Tab, string> = { overview: "Overview", compare: "Compare options", mix: "Your stay mix" };
const MIX_LABEL = ["1 night", "2 nights", "3 nights", "4 nights", "5 nights", "6 nights", "7+ nights"];

const Card = ({ title, children, id, aside }: { title: string; children: ReactNode; id: string; aside?: ReactNode }) => (
  <section aria-labelledby={`${id}-h`} className="grid min-w-0 gap-4 rounded-[28px] border border-white bg-white p-5 md:p-6" data-card={id}>
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 id={`${id}-h`} className="m-0 text-[20px] font-bold">
        {title}
      </h2>
      {aside}
    </div>
    {children}
  </section>
);
const Box = ({ children }: { children: ReactNode }) => <div className="grid min-w-0 gap-4 rounded-[18px] border border-line bg-white p-5">{children}</div>;

/** A stepper (− / +) under a number field. */
function Stepper({ value, step, min, onChange, label }: { value: number; step: number; min: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="flex gap-1.5">
      <button type="button" className="btn btn-outline min-h-11 flex-1 px-0" aria-label={`${label}: less`} onClick={() => onChange(Math.max(min, Math.round((value - step) * 100) / 100))}>
        −
      </button>
      <button type="button" className="btn btn-outline min-h-11 flex-1 px-0" aria-label={`${label}: more`} onClick={() => onChange(Math.round((value + step) * 100) / 100)}>
        +
      </button>
    </div>
  );
}

export function CleaningTool({ figures }: { figures: Figures }) {
  const c = useMemo(() => readContent(figures), [figures]);
  const router = useRouter();
  const { setResult, setOnProfit } = useCleaning();
  const [inp, setInp] = useState<Inputs>(() => defaultInputs(c));
  const [example, setExample] = useState(false);
  const [ready, setReady] = useState(false);
  const [importedAt, setImportedAt] = useState<Record<string, string>>({});
  const [imported, setImported] = useState<{ text: string; prev: Inputs } | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [scName, setScName] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = deviceStorage.read<Saved>(storageKey);
    let next = s?.v === 1 && s.inputs && typeof s.inputs.avgStay === "number" ? { ...defaultInputs(c), ...s.inputs, mix: Array.isArray(s.inputs.mix) && s.inputs.mix.length === 7 ? s.inputs.mix : defaultInputs(c).mix } : defaultInputs(c);
    const at: Record<string, string> = { ...(s?.importedAt ?? {}) };
    const fields: string[] = [];
    const sources: string[] = [];
    const prev = next;
    // Shared device format: never overwrites what the host has filled in.
    for (const [kind, label, fn] of [
      ["profit-inputs", "Profit calculator", importFromProfit],
      ["stay-mix", "Booking performance", importStayMix],
      ["linen-costs", "Linen and supplies calculator", importLinen],
      ["cleaning-checklist", "Cleaning checklist generator", importChecklist],
    ] as const) {
      const h = readHandoffData(kind, (x) => x);
      if (!h || h.createdAt === at[kind]) continue;
      const r = fn(next, h.data, c);
      at[kind] = h.createdAt;
      if (r.fields.length) {
        next = r.inputs;
        fields.push(...r.fields);
        sources.push(label);
      }
    }
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from device storage after hydration */
    setInp(next);
    setImportedAt(at);
    setImported(fields.length ? { text: `Imported from ${sources.join(" and ")}: ${fields.join(", ")}.`, prev } : null);
    setExample(s?.example === true && !fields.length);
    setScenarios(cleanScenarios(deviceStorage.read(scenariosKey), c.model.maxScenarios));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    track("tool_opened", toolSlug);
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
  const errors = validate(inp, c);
  const valid = Object.keys(errors).length === 0;
  const r = valid ? calculate(inp, c) : null;
  const rows = r ? byStayLength(inp, r) : [];
  const mix = r && inp.mixOn ? stayMix(inp, r, c) : null;
  const liveCost = calculate({ ...inp }, c).cost.total;

  const profitLive = isLive(toolById("short-let-profit-calculator"));
  // Stable action (shared with the next-step card): reads the latest result when clicked.
  const latest = useRef(r);
  useEffect(() => {
    latest.current = r;
  });
  const toProfit = useCallback(() => {
    const cur = latest.current;
    if (!cur) return;
    writeHandoff(makeHandoff("cleaning-fee", toolSlug, profitHandoff(cur)));
    track("handoff_clicked", toolSlug, { type: "short-let-profit-calculator" });
    router.push(profitPath);
  }, [router]);
  useEffect(() => {
    if (ready) setResult(inp, valid);
  }, [ready, inp, valid, setResult]);
  const hasResult = !!r;
  useEffect(() => {
    setOnProfit(profitLive && hasResult ? toProfit : null);
  }, [profitLive, hasResult, toProfit, setOnProfit]);
  const shown = useRef(false);
  useEffect(() => {
    if (ready && r && r.cost.total > 0 && !shown.current) {
      shown.current = true;
      track("result_shown", toolSlug);
    }
  }, [ready, r]);

  const linen = toolById("linen-and-supplies-calculator");
  const tabs: Tab[] = ["overview", "compare", "mix"];
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : -1;
    if (n < 0) return;
    e.preventDefault();
    setTab(tabs[n]);
    document.getElementById(`cf-tab-${tabs[n]}`)?.focus();
  };
  const setMix = (i: number, v: number) => {
    const m = [...inp.mix];
    m[i] = v;
    if (i !== 6) m[6] = Math.max(0, Math.round((100 - m.slice(0, 6).reduce((t, x) => t + (Number.isFinite(x) ? x : 0), 0)) * 10) / 10);
    set({ mix: m });
  };
  const optionIds: OptionId[] = ["A", "B", ...(inp.hybrid > 0 ? (["C"] as OptionId[]) : []), ...(inp.shortOn ? (["D"] as OptionId[]) : [])];

  return (
    <div className="grid min-w-0 gap-6 pb-20 lg:pb-0" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-outline min-h-11" onClick={() => (setInp(exampleInputs(c)), setExample(true), setImported(null))} data-example>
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
          {/* YOUR TURNOVER COST */}
          <Card
            title="Your turnover cost"
            id="cost"
            aside={
              <span className="text-sm font-bold tabular-nums" data-live-cost>
                Cost per turnover: {Number.isFinite(liveCost) ? money(liveCost) : "—"}
              </span>
            }
          >
            <Chips
              legend="Cleaner"
              name="cf-cleaner"
              value={inp.cleanerKind}
              onChange={(cleanerKind) => set({ cleanerKind })}
              options={[
                { value: "flat", label: "Flat fee per clean" },
                { value: "hourly", label: "Hours × hourly rate" },
              ]}
            />
            {inp.cleanerKind === "flat" ? (
              <Num id="cf-cleaner-flat" label="Cleaner’s fee per clean" prefix="£" value={inp.cleanerFlat} onChange={(cleanerFlat) => set({ cleanerFlat })} error={errors.cleanerFlat} className="sm:max-w-[260px]" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-1.5">
                  <Num id="cf-hours" label="Hours per clean" suffix="hours" value={inp.hours} onChange={(hours) => set({ hours })} error={errors.hours} />
                  <Stepper value={inp.hours} step={0.25} min={0} onChange={(hours) => set({ hours })} label="Hours" />
                </div>
                <Num id="cf-rate" label="Hourly rate" prefix="£" value={inp.hourRate} onChange={(hourRate) => set({ hourRate })} error={errors.hourRate} />
              </div>
            )}
            <Chips
              legend="Laundry"
              name="cf-laundry"
              value={inp.laundryKind}
              onChange={(laundryKind) => set({ laundryKind })}
              options={[
                { value: "flat", label: "Flat per turnover" },
                { value: "sets", label: "Per set" },
              ]}
            />
            {inp.laundryKind === "flat" ? (
              <Num
                id="cf-laundry-flat"
                label="Laundry per turnover"
                prefix="£"
                value={inp.laundryFlat}
                onChange={(laundryFlat) => set({ laundryFlat })}
                error={errors.laundryFlat}
                hint={
                  linen ? (
                    <Link href={toolLink(linen)} className="font-bold text-brand" data-linen-link>
                      Work out my laundry cost{isLive(linen) ? "" : " (Linen and supplies calculator, coming soon)"}
                    </Link>
                  ) : undefined
                }
                className="sm:max-w-[320px]"
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-1.5">
                  <Num id="cf-beds" label="Bed sets" value={inp.bedSets} onChange={(bedSets) => set({ bedSets })} error={errors.bedSets} />
                  <Stepper value={inp.bedSets} step={1} min={0} onChange={(bedSets) => set({ bedSets })} label="Bed sets" />
                </div>
                <Num id="cf-bed-price" label="£ per bed set" prefix="£" value={inp.bedSetPrice} onChange={(bedSetPrice) => set({ bedSetPrice })} error={errors.bedSetPrice} />
                <div className="grid content-start gap-1.5">
                  <Num id="cf-towels" label="Towel sets" value={inp.towelSets} onChange={(towelSets) => set({ towelSets })} error={errors.towelSets} />
                  <Stepper value={inp.towelSets} step={1} min={0} onChange={(towelSets) => set({ towelSets })} label="Towel sets" />
                </div>
                <Num id="cf-towel-price" label="£ per towel set" prefix="£" value={inp.towelSetPrice} onChange={(towelSetPrice) => set({ towelSetPrice })} error={errors.towelSetPrice} />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Num id="cf-consumables" label="Consumables per stay" prefix="£" value={inp.consumables} onChange={(consumables) => set({ consumables })} hint="Toiletries, tea and coffee, toilet roll, bin bags." error={errors.consumables} />
              <Num id="cf-waste" label="Waste collection share" prefix="£" value={inp.waste} onChange={(waste) => set({ waste })} hint="Per turnover." error={errors.waste} />
              <Num id="cf-travel" label="Travel or key handover" prefix="£" value={inp.travel} onChange={(travel) => set({ travel })} error={errors.travel} />
              <Num id="cf-inspection" label="Inspection or photo check" prefix="£" value={inp.inspection} onChange={(inspection) => set({ inspection })} hint="For example, a VA or manager checking photos." error={errors.inspection} />
              <Num id="cf-breakage" label="Breakage and replacement allowance" prefix="£" value={inp.breakage} onChange={(breakage) => set({ breakage })} hint="Per turnover." error={errors.breakage} />
              <Num id="cf-other" label="Other" prefix="£" value={inp.other} onChange={(other) => set({ other })} error={errors.other} />
            </div>
          </Card>

          {/* HOW YOU CHARGE */}
          <Card title="How you charge" id="charge">
            <div className="grid gap-4 sm:grid-cols-2">
              <Num id="cf-stay" label="Average stay" suffix="nights" value={inp.avgStay} onChange={(avgStay) => set({ avgStay })} hint="Decimals are fine, e.g. 2.6." error={errors.avgStay} />
              <Num id="cf-nightly" label="Your nightly rate" prefix="£" value={inp.rate} onChange={(rate) => set({ rate })} hint="For the guest price examples." error={errors.rate} />
            </div>
            <Chips
              legend="Platform fee taken from the cleaning fee"
              hint="Most platforms take their fee from the cleaning fee too."
              name="cf-fee"
              value={inp.feePreset}
              onChange={(feePreset) => set({ feePreset })}
              options={[
                { value: "host-only", label: `Host-only fee ${percent(c.fees.hostOnly)}` },
                { value: "split", label: `Split fee (host part) ${percent(c.fees.split)}` },
                { value: "direct", label: `Direct booking card fee ${percent(c.fees.direct)}` },
                { value: "custom", label: "Custom" },
              ]}
            />
            {inp.feePreset === "custom" && <Num id="cf-custom" label="Platform fee" suffix="%" value={inp.customFee} onChange={(customFee) => set({ customFee })} error={errors.customFee ?? errors.fees} className="sm:max-w-[240px]" />}
            <div className="grid gap-4 sm:grid-cols-2">
              <Num id="cf-mgmt" label="Management fee on cleaning fees" suffix="%" value={inp.mgmt} onChange={(mgmt) => set({ mgmt })} hint="Only if your manager takes a % of cleaning fees." error={errors.mgmt ?? (inp.feePreset !== "custom" ? errors.fees : undefined)} />
              <Num id="cf-current" label="My current fee (optional)" prefix="£" value={inp.currentFee} onChange={(currentFee) => set({ currentFee })} hint="To see whether it covers your cost." error={errors.currentFee} />
            </div>
            <Toggle label="I’m VAT registered" checked={inp.vat} onChange={(vat) => set({ vat })} hint={inp.vat ? `The fee you charge includes VAT at ${percent(c.vatRate, 0)}.` : undefined} />
            <Chips
              legend="Round the suggested fee up"
              name="cf-round"
              value={String(inp.rounding)}
              onChange={(v) => set({ rounding: Number(v) })}
              options={c.model.roundingOptions.map((o) => ({ value: String(o), label: o === 0 ? "No rounding" : `To the nearest £${o}` }))}
            />
            <details className="rounded-[14px] bg-cloud-2 p-4" open={inp.mixOn || undefined}>
              <summary className="min-h-11 cursor-pointer font-bold">Optional: your stay mix, short-stay fee, hybrid and mid-stay cleans</summary>
              <div className="mt-3 grid gap-5">
                <Toggle label="Use my stay mix" checked={inp.mixOn} onChange={(mixOn) => set({ mixOn })} hint="Share of bookings by length, for the Your stay mix tab." />
                {inp.mixOn && (
                  <div className="grid gap-2">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {MIX_LABEL.map((l, i) => (
                        <Num key={l} id={`cf-mix-${i}`} label={l} suffix="%" value={inp.mix[i]} onChange={(v) => setMix(i, v)} error={errors[`mix.${i}`]} hint={i === 6 ? "Fills to 100%." : undefined} />
                      ))}
                    </div>
                    <p className={cn("m-0 text-sm font-bold", errors.mix ? "text-brand" : "text-ink-copy")} role="status" data-mix-total>
                      {errors.mix ?? "Stay mix adds up to 100%."}
                    </p>
                  </div>
                )}
                <Toggle label="My platform lets me set a separate short-stay cleaning fee" checked={inp.shortOn} onChange={(shortOn) => set({ shortOn })} hint={c.notes.shortStayFee} />
                {inp.shortOn && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Num id="cf-short-max" label="Short stays are up to" suffix="nights" value={inp.shortMax} onChange={(shortMax) => set({ shortMax })} error={errors.shortMax} />
                    <Num id="cf-short-fee" label="Short-stay cleaning fee" prefix="£" value={inp.shortFee} onChange={(shortFee) => set({ shortFee })} error={errors.shortFee} />
                  </div>
                )}
                <Num id="cf-hybrid" label="Hybrid: a smaller cleaning fee (optional)" prefix="£" value={inp.hybrid} onChange={(hybrid) => set({ hybrid })} hint="The rest goes on the nightly rate." error={errors.hybrid} className="sm:max-w-[320px]" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Num id="cf-mid" label="Mid-stay clean (optional)" prefix="£" value={inp.midCost} onChange={(midCost) => set({ midCost })} hint="What one mid-stay clean costs you." error={errors.midCost} />
                  <Num id="cf-mid-every" label="Every" suffix="nights" value={inp.midEvery} onChange={(midEvery) => set({ midEvery })} error={errors.midEvery} />
                </div>
              </div>
            </details>
          </Card>
        </div>

        {/* RESULT PANEL */}
        <div ref={panelRef} className="grid scroll-mt-4 gap-3 lg:sticky transition-[top] duration-300 ease-out lg:top-[calc(var(--hdr,0px)+1rem)]">
          {!r ? (
            <p className="m-0 rounded-[14px] bg-amber-25 px-4 py-3 text-sm font-bold" role="alert" data-no-result>
              {errors.fees ? "Fees take the whole cleaning fee. Check your percentages." : "Fix the fields marked in red to see your fee."}
            </p>
          ) : (
            <section aria-label="Your cleaning fee" className="grid gap-4 rounded-[28px] border border-white bg-white p-5 shadow-[0_10px_40px_rgba(20,33,43,0.10)]" data-result>
              <div aria-live="polite" aria-atomic="true" className="grid gap-1">
                <p className="m-0 text-[13px] font-semibold text-muted">Suggested cleaning fee</p>
                <p className="m-0 text-[40px] leading-[1.05] font-bold tracking-[-1px] tabular-nums" data-fee>
                  Charge {money(r.a.suggested, Number.isInteger(r.a.suggested) ? 0 : 2)}
                </p>
                <p className="m-0 text-sm font-semibold text-ink-copy" data-covers>
                  Covers {money(r.cost.total)} after fees (exact: {money(r.a.required)})
                </p>
              </div>
              {r.current && r.current.short > 0.004 && (
                <p className="m-0 rounded-[12px] bg-coral-25 px-3 py-2 text-sm font-semibold" data-short>
                  A {money(inp.currentFee, 0)} fee would only leave you {money(r.current.kept)}, which is {money(r.current.short)} short each turnover.
                </p>
              )}
              {!r.current && r.cost.total > 0 && r.a.required - r.cost.total > 0.004 && (
                <p className="m-0 rounded-[12px] bg-coral-25 px-3 py-2 text-sm font-semibold" data-short>
                  A {money(r.cost.total, 0)} fee would only leave you {money(pennies(r.cost.total * r.kr.k))}, which is {money(pennies(r.cost.total - r.cost.total * r.kr.k))} short each turnover.
                </p>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {(
                  [
                    ["cost", "Cost per turnover", money(r.cost.total)],
                    ["night", `Adds ${money(r.a.perNight)} a night`, `at ${+inp.avgStay.toFixed(2)} nights`],
                    ["rate", `Or raise your rate by ${money(r.b.uplift)}`, "a night instead"],
                  ] as [string, string, string][]
                ).map(([id, a, b]) => (
                  <div key={id} className="grid content-start gap-0.5 rounded-[14px] bg-cloud-2 p-3" data-tile={id}>
                    <span className="text-[15px] leading-[1.3] font-bold tabular-nums">{a}</span>
                    <span className="text-[12px] text-muted">{b}</span>
                  </div>
                ))}
              </div>
              <CostBars lines={r.cost.lines} total={r.cost.total} />
            </section>
          )}
        </div>
      </div>

      {r && (
        <section aria-label="Results" className="grid min-w-0 gap-4" data-results>
          <div role="tablist" aria-label="Results" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {tabs.map((t, i) => (
              <button
                key={t}
                id={`cf-tab-${t}`}
                type="button"
                role="tab"
                aria-selected={tab === t}
                aria-controls={`cf-panel-${t}`}
                tabIndex={tab === t ? 0 : -1}
                onKeyDown={(e) => onTabKey(e, i)}
                onClick={() => {
                  setTab(t);
                  track("tab_viewed", toolSlug, { type: t });
                  if (t === "compare") track("option_compared", toolSlug, { type: optionIds.join("") });
                }}
                className={cn("min-h-11 flex-none rounded-full border-[1.5px] px-4 text-sm font-bold", tab === t ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink")}
                data-tab={t}
              >
                {TAB_LABEL[t]}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`cf-panel-${tab}`} aria-labelledby={`cf-tab-${tab}`} className="min-w-0" data-panel={tab}>
            {tab === "overview" && (
              <Box>
                <table className="w-full border-collapse text-sm" data-cost-table>
                  <caption className="mb-1 text-left text-lg font-bold">Cost per turnover</caption>
                  <thead className="text-[13px] font-semibold text-muted">
                    <tr>
                      <th className="py-1.5 text-left">Line</th>
                      <th className="py-1.5 pl-3 text-right">£</th>
                      <th className="py-1.5 pl-3 text-right">% of cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.cost.lines
                      .filter((l) => l.value > 0)
                      .map((l) => (
                        <tr key={l.id} className="border-t border-line">
                          <th scope="row" className="py-1.5 text-left font-normal">{l.label}</th>
                          <td className="py-1.5 pl-3 text-right tabular-nums">{money(l.value)}</td>
                          <td className="py-1.5 pl-3 text-right tabular-nums">{r.cost.total > 0 ? `${((l.value / r.cost.total) * 100).toFixed(1)}%` : "—"}</td>
                        </tr>
                      ))}
                    <tr className="border-t-2 border-ink font-bold">
                      <th scope="row" className="py-1.5 text-left">Total</th>
                      <td className="py-1.5 pl-3 text-right tabular-nums">{money(r.cost.total)}</td>
                      <td className="py-1.5 pl-3 text-right">100%</td>
                    </tr>
                  </tbody>
                </table>
                <p className="m-0 rounded-[12px] bg-sand px-4 py-3 text-sm leading-[1.6]" data-gross-up>
                  Platform fee {percent(r.kr.f)} on the cleaning fee{r.kr.m > 0 ? `, plus ${percent(r.kr.m)} management` : ""}
                  {inp.vat ? `, and VAT at ${percent(c.vatRate, 0)}` : ""}: you keep £{r.kr.k.toFixed(3)} of every £1. So to end up with {money(r.cost.total)}, the fee has to be {money(r.a.required)}.
                </p>
                {r.mid && (
                  <p className="m-0 text-sm" data-mid>
                    Mid-stay clean: charge {money(r.mid.fee)} per clean for stays over {r.mid.every} nights (covers {money(inp.midCost)} after fees). Shown separately from the turnover fee.
                  </p>
                )}
                {r.d && (
                  <p className="m-0 text-sm font-bold" data-short-covers>
                    Your short-stay fee of {money(inp.shortFee)} leaves {money(r.d.kept)}: {r.d.covers ? "covers your cost" : `${money(r.cost.total - r.d.kept)} short of your cost`}.
                  </p>
                )}
              </Box>
            )}

            {tab === "compare" && (
              <Box>
                <p className="m-0 text-[15px] leading-[1.6]" data-compare-summary>
                  {compareSummary(rows)}
                </p>
                <div className="-mx-5 overflow-x-auto px-5" data-compare-scroll>
                  <table className="w-full min-w-[640px] border-collapse text-sm" data-compare-table>
                    <caption className="sr-only-label">Guest total, guest per night and what you keep after cleaning, by stay length and option</caption>
                    <thead className="text-[13px] font-semibold text-muted">
                      <tr>
                        <th scope="col" className="py-2 text-left">Stay</th>
                        {optionIds.map((id) => (
                          <th key={id} scope="col" className="py-2 pl-3 text-left" data-option={id}>
                            {id}. {OPTION_LABEL[id]}
                            {id === "C" ? ` (£${inp.hybrid} fee)` : ""}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.nights} className="border-t border-line align-top" data-row={row.nights}>
                          <th scope="row" className="py-2 text-left">{row.label}</th>
                          {optionIds.map((id) => {
                            const o = row.options[id];
                            if (!o) return <td key={id} />;
                            return (
                              <td key={id} className="py-2 pl-3 tabular-nums">
                                <span className="block">Guest {money(o.total)}</span>
                                <span className="block text-ink-copy">{money(o.perNight)} a night</span>
                                <span className="block">You keep {money(o.keep)}</span>
                                {row.cheapest.includes(id) && <span className="mt-0.5 block self-start rounded bg-green-100 px-1.5 text-[11px] font-bold text-green">Cheapest a night for guests</span>}
                                {row.bestKeep.includes(id) && <span className="mt-0.5 block rounded bg-sand px-1.5 text-[11px] font-bold text-ink">You keep most</span>}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="m-0 text-[13px] text-muted">“You keep” is after platform fees, management on cleaning fees, VAT if registered, and the cleaning cost.</p>
              </Box>
            )}

            {tab === "mix" && (
              <Box>
                {!mix ? (
                  <p className="m-0 text-sm">
                    Turn on <strong>Use my stay mix</strong> in How you charge to see which option collects too much or too little across your bookings.
                  </p>
                ) : (
                  <>
                    {mix.prompt && (
                      <p className="m-0 flex flex-wrap items-center gap-2 rounded-[12px] bg-amber-25 px-4 py-3 text-sm font-semibold" data-mix-prompt>
                        Your stay mix averages {mix.mixAvg.toFixed(1)} nights, but you entered {inp.avgStay}. Use {mix.mixAvg.toFixed(1)}?
                        <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => set({ avgStay: Math.round(mix.mixAvg * 100) / 100 })}>
                          Use {mix.mixAvg.toFixed(1)} nights
                        </button>
                      </p>
                    )}
                    <table className="w-full border-collapse text-sm" data-mix-table>
                      <caption className="mb-1 text-left text-lg font-bold">Per 100 bookings (your mix averages {mix.mixAvg.toFixed(2)} nights)</caption>
                      <thead className="text-[13px] font-semibold text-muted">
                        <tr>
                          <th className="py-1.5 text-left">Option</th>
                          <th className="py-1.5 pl-3 text-right">Collected</th>
                          <th className="py-1.5 pl-3 text-right">Cost</th>
                          <th className="py-1.5 pl-3 text-right">Over / under</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mix.options.map((o) => (
                          <tr key={o.id} className="border-t border-line" data-mix-option={o.id}>
                            <th scope="row" className="py-1.5 text-left">{o.id}. {OPTION_LABEL[o.id]}</th>
                            <td className="py-1.5 pl-3 text-right tabular-nums">{money(o.collected, 0)}</td>
                            <td className="py-1.5 pl-3 text-right tabular-nums">{money(o.cost, 0)}</td>
                            <td className="py-1.5 pl-3 text-right font-bold tabular-nums">
                              {Math.abs(o.diff) < 0.005 ? "Exact" : `${o.diff > 0 ? "Over" : "Under"} ${money(Math.abs(o.diff))}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="grid gap-2">
                      <p className="m-0 text-sm font-bold">Folding into the rate (Option B): over or under per booking</p>
                      <MixBars rows={mix.perLengthB} />
                    </div>
                  </>
                )}
              </Box>
            )}
          </div>

          <div className="grid gap-3 rounded-[18px] border border-line bg-white p-4" data-actions>
            <div className="flex flex-wrap items-end gap-2">
              <CopyButton getText={() => summaryText(inp, c)} label="Copy summary" className="btn btn-outline min-h-11" onCopied={() => track("copied", toolSlug)} />
              <div className="grid gap-1.5">
                <label htmlFor="cf-sc-name" className="text-sm font-bold">
                  Scenario name
                </label>
                <input id="cf-sc-name" className="field min-h-11" value={scName} maxLength={40} onChange={(e) => setScName(e.target.value)} placeholder={`Scenario ${scenarios.length + 1}`} />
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
              {profitLive && (
                <button type="button" className="btn btn-coral min-h-11" onClick={toProfit} data-to-profit>
                  Use this turnover cost in the profit calculator →
                </button>
              )}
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
                          <th key={s.id} className="py-2 pl-4 text-right font-bold">{s.name}</th>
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

      {r && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-white px-4 py-2.5 shadow-[0_-6px_20px_rgba(20,33,43,0.12)] lg:hidden" data-mobile-bar>
          <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3">
            <p className="m-0 text-[14px] font-bold tabular-nums">
              Charge {money(r.a.suggested, 0)} to cover {money(r.cost.total, 0)}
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
    </div>
  );
}

function CostBars({ lines, total }: { lines: { id: string; label: string; value: number }[]; total: number }) {
  const shown = lines.filter((l) => l.value > 0);
  if (!shown.length || total <= 0) return null;
  const COLOURS = ["#14212B", "#F0595A", "#14212B", "#14212B", "#8E8E93", "#14212B", "#14212B", "#D2D2D7"];
  return (
    <div className="grid gap-2">
      <figure className="m-0 grid gap-2" aria-hidden="true" data-cost-chart>
        <span className="flex h-6 overflow-hidden rounded-[6px]">
          {shown.map((l, i) => (
            <span key={l.id} style={{ width: `${(l.value / total) * 100}%`, background: COLOURS[i % COLOURS.length] }} />
          ))}
        </span>
        <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted">
          {shown.map((l, i) => (
            <span key={l.id}>
              <span className="mr-1 inline-block size-2.5 rounded-[2px]" style={{ background: COLOURS[i % COLOURS.length] }} />
              {l.label} {money(l.value)}
            </span>
          ))}
        </figcaption>
      </figure>
      <p className="sr-only-label">Cost breakdown: {shown.map((l) => `${l.label} ${money(l.value)}`).join(", ")}.</p>
    </div>
  );
}

function MixBars({ rows }: { rows: { label: string; share: number; diff: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.diff)));
  return (
    <div className="grid gap-2">
      <figure className="m-0 grid gap-1.5" aria-hidden="true" data-mix-chart>
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2">
            <span className="text-[12px] font-bold">{r.label}</span>
            <span className="relative h-6">
              <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-line-strong" />
              <span className={cn("absolute inset-y-1 rounded-[3px]", r.diff >= 0 ? "bg-green" : "bg-brand")} style={r.diff >= 0 ? { left: "50%", width: `${(r.diff / max) * 46}%` } : { right: "50%", width: `${(-r.diff / max) * 46}%` }} />
            </span>
          </div>
        ))}
      </figure>
      <table className="w-full border-collapse text-sm" data-mix-length-table>
        <caption className="sr-only-label">Option B: over or under collected per booking, by stay length</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-line">
              <th scope="row" className="py-1 text-left font-normal">
                {r.label} ({r.share}% of bookings)
              </th>
              <td className="py-1 text-right tabular-nums">{Math.abs(r.diff) < 0.005 ? "Exact" : `${r.diff > 0 ? "Over" : "Under"} by ${money(Math.abs(r.diff))}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
