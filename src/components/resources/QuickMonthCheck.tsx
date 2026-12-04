"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { channels, cleaningLine, example, lastMonth, MAX_ROWS, money, percent, quickMonth, statuses, type BookingStatus, type Channel, type QInput } from "@/lib/resources/finance/quickMonth";

/**
 * The Quick month check: one property, one month, worked out in the browser
 * with the finance sheet's own rules. Nothing is sent anywhere. The last
 * entries are remembered on this device only (and it all works if that
 * storage is blocked); "Clear all" forgets them.
 */
type BRow = { channel: Channel; checkIn: string; checkOut: string; total: string; cleaning: string; fees: string; status: BookingStatus };
type CRow = { description: string; amount: string; cleaning: boolean };
type Form = { month: string; start: string; blocked: string; bookings: BRow[]; costs: CRow[] };

const KEY = "vaforbnb:quick-month-check:v1";
const emptyBooking = (): BRow => ({ channel: "Airbnb", checkIn: "", checkOut: "", total: "", cleaning: "", fees: "", status: "Confirmed" });
const emptyCost = (): CRow => ({ description: "", amount: "", cleaning: false });
const blank = (month: string): Form => ({ month, start: "", blocked: "0", bookings: [emptyBooking()], costs: [emptyCost()] });
const str = (v: number | null) => (v === null ? "" : String(v));
const exampleForm = (): Form => ({
  month: example.month,
  start: example.start,
  blocked: String(example.blocked),
  bookings: example.bookings.map((b) => ({ channel: b.channel, checkIn: b.checkIn, checkOut: b.checkOut, total: str(b.total), cleaning: str(b.cleaning), fees: str(b.fees), status: b.status })),
  costs: example.costs.map((c) => ({ description: c.description, amount: str(c.amount), cleaning: c.cleaning })),
});
const num = (s: string): number | null => {
  const t = s.replace(/[£,\s]/g, "");
  if (!t) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
};
const toInput = (f: Form): QInput => ({
  month: f.month,
  start: f.start,
  blocked: Math.max(0, Math.floor(num(f.blocked) ?? 0)),
  bookings: f.bookings.map((b) => ({ channel: b.channel, checkIn: b.checkIn, checkOut: b.checkOut, total: num(b.total), cleaning: num(b.cleaning), fees: num(b.fees), status: b.status })),
  costs: f.costs.map((c) => ({ description: c.description, amount: num(c.amount), cleaning: c.cleaning })),
});

/** Only well-formed saved entries are restored. */
function restore(raw: string | null, month: string): Form | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Partial<Form>;
    if (typeof o.month !== "string" || !Array.isArray(o.bookings) || !Array.isArray(o.costs)) return null;
    const s = (v: unknown) => (typeof v === "string" ? v.slice(0, 40) : "");
    return {
      month: /^\d{4}-\d{2}$/.test(o.month) ? o.month : month,
      start: s(o.start),
      blocked: s(o.blocked) || "0",
      bookings: o.bookings.slice(0, MAX_ROWS).map((b) => ({ ...emptyBooking(), ...b, channel: channels.includes(b?.channel) ? b.channel : "Airbnb", status: statuses.includes(b?.status) ? b.status : "Confirmed", checkIn: s(b?.checkIn), checkOut: s(b?.checkOut), total: s(b?.total), cleaning: s(b?.cleaning), fees: s(b?.fees) })),
      costs: o.costs.slice(0, MAX_ROWS).map((c) => ({ description: s(c?.description).slice(0, 40), amount: s(c?.amount), cleaning: c?.cleaning === true })),
    };
  } catch {
    return null;
  }
}

function monthOptions(today: string): { value: string; label: string }[] {
  const [y, m] = today.split("-").map(Number);
  const out: { value: string; label: string }[] = [];
  for (let k = 12; k >= -36; k--) {
    const d = new Date(Date.UTC(y, m - 1 + k, 1));
    out.push({ value: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`, label: d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) });
  }
  return out;
}

const field = "min-h-11 w-full min-w-0 rounded-[10px] border border-sand-border bg-white px-3 text-[15px] text-ink";
const lab = "grid min-w-0 gap-1 text-[13px] font-bold text-body";

export function QuickMonthCheck({ today, downloadHref }: { today: string; downloadHref: string | null }) {
  const def = lastMonth(today);
  const [f, setF] = useState<Form>(() => blank(def));
  /** True once this device's saved entries (if any) are restored; nothing is saved before that. */
  const [ready, setReady] = useState(false);
  const months = useMemo(() => {
    const list = monthOptions(today);
    return list.some((o) => o.value === f.month) ? list : [...list, { value: f.month, label: f.month }];
  }, [today, f.month]);

  useEffect(() => {
    let saved: Form | null = null;
    try {
      saved = restore(window.localStorage.getItem(KEY), def);
    } catch {
      // Storage blocked: start empty.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring this device's saved entries after hydration
    if (saved) setF(saved);
    setReady(true);
  }, [def]);
  useEffect(() => {
    if (!ready) return;
    try {
      // An empty form is forgotten rather than saved ("Clear all").
      if (JSON.stringify(f) === JSON.stringify(blank(def))) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, JSON.stringify(f));
    } catch {
      // Storage blocked: nothing is remembered, everything still works.
    }
  }, [f, ready, def]);

  const r = useMemo(() => quickMonth(toInput(f)), [f]);
  const setB = (i: number, p: Partial<BRow>) => setF((x) => ({ ...x, bookings: x.bookings.map((b, k) => (k === i ? { ...b, ...p } : b)) }));
  const setC = (i: number, p: Partial<CRow>) => setF((x) => ({ ...x, costs: x.costs.map((c, k) => (k === i ? { ...c, ...p } : c)) }));
  const clearAll = () => setF(blank(def));

  return (
    <section aria-labelledby="quick-check" className="rounded-[20px] border border-sand-line bg-white p-4 md:p-6" data-quick-check>
      <h2 id="quick-check" className="m-0 text-[24px] font-extrabold tracking-[-0.5px]">
        Quick month check
      </h2>
      <p className="m-0 mt-2 text-[15.5px] leading-[1.55] text-body">One property, one month, worked out with the same rules as the sheet. Everything stays on your device: nothing is sent or stored by us.</p>
      <p className="m-0 mt-1 text-[14.5px] text-body">
        Want every month, every property and a 12-month chart?{" "}
        {downloadHref ? (
          <a href={downloadHref} className="font-bold text-brand">
            Download the full sheet.
          </a>
        ) : (
          "Download the full sheet."
        )}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setF(exampleForm())} data-load-example>
          Load example
        </button>
        <button type="button" className="btn btn-outline min-h-11 px-4" onClick={clearAll} data-clear-all>
          Clear all
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className={lab}>
          Month
          <select className={field} value={f.month} onChange={(e) => setF((x) => ({ ...x, month: e.target.value }))} data-field="month">
            {months.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className={lab}>
          Property started taking bookings (optional)
          <input type="date" className={field} value={f.start} onChange={(e) => setF((x) => ({ ...x, start: e.target.value }))} data-field="start" />
        </label>
        <label className={lab}>
          Blocked nights this month
          <input type="number" inputMode="numeric" min={0} step={1} className={field} value={f.blocked} onChange={(e) => setF((x) => ({ ...x, blocked: e.target.value }))} data-field="blocked" />
        </label>
      </div>

      <h3 className="m-0 mt-6 text-[18px] font-extrabold">Bookings</h3>
      <div className="mt-2 grid gap-3">
        {f.bookings.map((b, i) => {
          const msg = r?.bookings[i]?.message ?? null;
          return (
            <fieldset key={i} className={cn("m-0 grid min-w-0 grid-cols-2 items-end gap-2 rounded-[14px] border p-3 sm:grid-cols-4", msg ? "border-coral bg-coral-50" : "border-sand-line bg-sand/40")} data-booking-row={i}>
              <legend className="px-1 text-[13px] font-extrabold">Booking {i + 1}</legend>
              <label className={lab}>
                Channel
                <select className={field} value={b.channel} onChange={(e) => setB(i, { channel: e.target.value as Channel })} data-field="channel">
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className={cn(lab, "col-span-2 sm:col-span-1")}>
                Check-in
                <input type="date" className={field} value={b.checkIn} onChange={(e) => setB(i, { checkIn: e.target.value })} data-field="check-in" />
              </label>
              <label className={cn(lab, "col-span-2 sm:col-span-1")}>
                Check-out
                <input type="date" className={field} value={b.checkOut} onChange={(e) => setB(i, { checkOut: e.target.value })} data-field="check-out" />
              </label>
              <label className={lab}>
                Total paid by guest £
                <input inputMode="decimal" className={field} value={b.total} onChange={(e) => setB(i, { total: e.target.value })} data-field="total" />
              </label>
              <label className={lab}>
                Of which cleaning fee £
                <input inputMode="decimal" className={field} value={b.cleaning} onChange={(e) => setB(i, { cleaning: e.target.value })} data-field="cleaning" />
              </label>
              <label className={lab}>
                Platform and payment fees £
                <input inputMode="decimal" className={field} value={b.fees} onChange={(e) => setB(i, { fees: e.target.value })} data-field="fees" />
              </label>
              <label className={lab}>
                Status
                <select className={field} value={b.status} onChange={(e) => setB(i, { status: e.target.value as BookingStatus })} data-field="status">
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setF((x) => ({ ...x, bookings: x.bookings.filter((_, k) => k !== i) }))} aria-label={`Remove booking ${i + 1}`}>
                Remove
              </button>
              {msg && (
                <p className="m-0 text-[14px] font-bold text-brand sm:col-span-full" role="status" data-row-message>
                  {msg}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
      <button type="button" className="btn btn-outline mt-3 min-h-11 px-4" disabled={f.bookings.length >= MAX_ROWS} onClick={() => setF((x) => ({ ...x, bookings: [...x.bookings, emptyBooking()] }))} data-add-booking>
        Add a booking{f.bookings.length >= MAX_ROWS ? ` (up to ${MAX_ROWS})` : ""}
      </button>

      <h3 className="m-0 mt-6 text-[18px] font-extrabold">Costs this month</h3>
      <div className="mt-2 grid gap-3">
        {f.costs.map((c, i) => (
          <fieldset key={i} className="m-0 grid min-w-0 grid-cols-2 items-end gap-2 rounded-[14px] border border-sand-line bg-sand/40 p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto]" data-cost-row={i}>
            <legend className="px-1 text-[13px] font-extrabold">Cost {i + 1}</legend>
            <label className={cn(lab, "col-span-2 sm:col-span-1")}>
              Description
              <input className={field} value={c.description} maxLength={40} onChange={(e) => setC(i, { description: e.target.value })} data-field="description" />
            </label>
            <label className={lab}>
              Amount £
              <input inputMode="decimal" className={field} value={c.amount} onChange={(e) => setC(i, { amount: e.target.value })} data-field="amount" />
            </label>
            <label className="flex min-h-11 items-center gap-2 text-[14px] font-bold text-body">
              <input type="checkbox" className="size-5" checked={c.cleaning} onChange={(e) => setC(i, { cleaning: e.target.checked })} data-field="is-cleaning" />
              Cleaning or laundry?
            </label>
            <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setF((x) => ({ ...x, costs: x.costs.filter((_, k) => k !== i) }))} aria-label={`Remove cost ${i + 1}`}>
              Remove
            </button>
          </fieldset>
        ))}
      </div>
      <button type="button" className="btn btn-outline mt-3 min-h-11 px-4" disabled={f.costs.length >= MAX_ROWS} onClick={() => setF((x) => ({ ...x, costs: [...x.costs, emptyCost()] }))} data-add-cost>
        Add a cost{f.costs.length >= MAX_ROWS ? ` (up to ${MAX_ROWS})` : ""}
      </button>

      {r && (
        <div className="mt-6 rounded-[18px] bg-green-50 p-4 md:p-5" aria-live="polite" data-results>
          <p className="m-0 text-[13px] font-extrabold tracking-[1px] text-green uppercase">Your month</p>
          <p className={cn("m-0 mt-1 text-[clamp(32px,6vw,44px)] leading-[1.1] font-extrabold tracking-[-1px]", r.profit < 0 ? "text-brand" : "text-ink")} data-result="profit" data-negative={r.profit < 0 ? "" : undefined}>
            {money(r.profit)}
          </p>
          <p className="m-0 text-[14px] font-bold text-body">Profit {r.profit < 0 ? "(a loss)" : ""}</p>
          <dl className="m-0 mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {(
              [
                ["Net income", money(r.net), "net"],
                ["Total costs", money(r.costs), "costs"],
                ["Occupancy", `${percent(r.occupancy)} (${r.nights} of ${r.bookable} nights)`, "occupancy"],
                ["Average nightly rate", money(r.adr), "adr"],
                ["RevPAR", money(r.revpar), "revpar"],
                ["Fees", `${percent(r.feesPct)} of guest payments`, "fees"],
                ["Cleaning difference", `${r.cleaningDiff >= 0 ? "+" : ""}${money(r.cleaningDiff)}`, "cleaning"],
              ] as const
            ).map(([k, v, id]) => (
              <div key={id} className="min-w-0">
                <dt className="text-[13px] font-bold text-body">{k}</dt>
                <dd className="m-0 text-[17px] font-extrabold break-words text-ink" data-result={id}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-3 text-[14.5px] font-bold" data-result="cleaning-line">
            {cleaningLine(r.cleaningDiff)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-green-100 pt-4">
            <p className="m-0 text-[15px] font-bold">Track every month and every property with the free sheet</p>
            {downloadHref && (
              <a href={downloadHref} className="btn btn-coral min-h-12 px-5" data-results-download>
                Download the free sheet
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
