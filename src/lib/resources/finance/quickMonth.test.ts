import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readZipEntry } from "../zip";
import { cleaningLine, example, lastMonth, messages, money, percent, quickMonth, type QBooking, type QInput } from "./quickMonth";

const base: QInput = { month: "2026-11", start: "", blocked: 0, bookings: [], costs: [] };
const bk = (checkIn: string, checkOut: string, total: number, cleaning: number, fees: number, status: QBooking["status"] = "Confirmed"): QBooking => ({ channel: "Airbnb", checkIn, checkOut, total, cleaning, fees, status });
const r2 = (v: number) => Math.round(v * 100) / 100;

describe("Quick month check: the brief's tests (hand-checked against the workbook)", () => {
  it("test 1: the example (Seaview Cottage, November 2026)", () => {
    const r = quickMonth(example)!;
    expect(r.nights).toBe(11);
    expect(r.bookings.map((b) => b.nights)).toEqual([7, 4]);
    expect(r.bookable).toBe(27);
    expect(percent(r.occupancy)).toBe("40.7%");
    expect(money(r.guest)).toBe("£1,650.00");
    expect(money(r.cleaningFees)).toBe("£144.00");
    expect(money(r.fees)).toBe("£108.75");
    expect(money(r.net)).toBe("£1,541.25");
    expect(money(r.costs)).toBe("£210.00");
    expect(money(r.profit)).toBe("£1,331.25");
    expect(money(r.adr)).toBe("£136.91");
    expect(money(r.revpar)).toBe("£55.78");
    expect(percent(r.feesPct)).toBe("6.6%");
    expect(money(r.cleaningDiff)).toBe("£84.00");
    expect(cleaningLine(r.cleaningDiff)).toBe("Your cleaning fees cover cleaning costs");
    expect(r.bookings.every((b) => b.message === null)).toBe(true);
  });
  it("test 2: a stay crossing months (October 2026)", () => {
    const r = quickMonth({ ...base, month: "2026-10", bookings: [bk("2026-10-30", "2026-11-02", 330, 60, 51.15)] })!;
    expect([r.nights, r.bookable, percent(r.occupancy)]).toEqual([2, 31, "6.5%"]);
    expect([money(r.guest), money(r.cleaningFees), money(r.fees), money(r.net), money(r.adr)]).toEqual(["£220.00", "£40.00", "£34.10", "£185.90", "£90.00"]);
  });
  it("test 3: cancelled (paid) counts the money in the month it would have started, no nights", () => {
    const r = quickMonth({ ...base, bookings: [bk("2026-11-20", "2026-11-22", 150, 0, 23.25, "Cancelled (paid)")] })!;
    expect([r.nights, money(r.guest), money(r.fees), money(r.net), percent(r.occupancy), money(r.adr)]).toEqual([0, "£150.00", "£23.25", "£126.75", "0.0%", "£0.00"]);
  });
  it("test 4: cancelled (refunded) is ignored", () => {
    const r = quickMonth({ ...base, bookings: [bk("2026-11-20", "2026-11-22", 150, 0, 23.25, "Cancelled (refunded)")] })!;
    expect([r.nights, r.guest, r.cleaningFees, r.fees, r.net, r.profit, r.adr, r.revpar]).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });
  it("test 5: a start date mid-month", () => {
    expect(quickMonth({ ...base, start: "2026-11-15" })!.bookable).toBe(16);
  });
  it("test 6: overlapping confirmed bookings are flagged on both rows", () => {
    const r = quickMonth({ ...base, bookings: [bk("2026-11-06", "2026-11-09", 300, 0, 0), bk("2026-11-08", "2026-11-10", 200, 0, 0)] })!;
    expect(r.bookings.map((b) => b.message)).toEqual([messages.overlap, messages.overlap]);
  });
  it("test 7: check-out before check-in is flagged and adds nothing", () => {
    const r = quickMonth({ ...base, bookings: [bk("2026-11-10", "2026-11-08", 200, 50, 20)] })!;
    expect(r.bookings[0].message).toBe("Check-out must be after check-in");
    expect([r.nights, r.guest, r.fees]).toEqual([0, 0, 0]);
  });
});

describe("other rules from the workbook", () => {
  it("blocked nights come off bookable nights (never below 0); a start after the month gives 0", () => {
    expect(quickMonth({ ...base, blocked: 40 })!.bookable).toBe(0);
    expect(quickMonth({ ...base, start: "2027-01-05" })!.daysAvailable).toBe(0);
    expect(quickMonth({ ...base, start: "2025-01-01" })!.daysAvailable).toBe(30);
  });
  it("the other Check messages, in the workbook's order; cancelled rows never overlap", () => {
    const r = quickMonth({ ...base, bookings: [bk("2026-11-01", "2026-11-03", 100, 120, 0), bk("2026-11-04", "2026-11-06", 100, 0, 150), { ...bk("2026-11-07", "", 0, 0, 0) }, bk("2026-11-01", "2026-11-03", 100, 0, 0, "Cancelled (paid)")] })!;
    expect(r.bookings.map((b) => b.message)).toEqual([messages.cleaning, messages.fees, messages.checkOut, null]);
  });
  it("an empty row says nothing; a negative cleaning difference says by how much", () => {
    expect(quickMonth({ ...base, bookings: [{ channel: "Airbnb", checkIn: "", checkOut: "", total: null, cleaning: null, fees: null, status: "Confirmed" }] })!.bookings[0].message).toBeNull();
    expect(cleaningLine(-38)).toBe("Your cleaning fees don't cover cleaning costs by £38.00");
  });
  it("default month: last month (London date)", () => {
    expect(lastMonth("2026-12-04")).toBe("2026-11");
    expect(lastMonth("2027-01-10")).toBe("2026-12");
  });
});

/** Cached results Excel saved in the published workbook (sheet2.xml is "This month"). */
function thisMonth(): Record<string, number> {
  const xlsx = new Uint8Array(readFileSync("resources/short-let-finance-sheet/vaforbnb-short-let-finance-sheet-v1-0.xlsx"));
  const xml = new TextDecoder().decode(readZipEntry(xlsx, "xl/worksheets/sheet2.xml")!);
  const out: Record<string, number> = {};
  for (const m of xml.matchAll(/<c r="([A-Z]+\d+)"[^>]*>(?:<f>[\s\S]*?<\/f>)?<v>([^<]*)<\/v><\/c>/g)) out[m[1]] = Number(m[2]);
  return out;
}

describe("matches the workbook", () => {
  const c = thisMonth();
  it("test 1 equals the Seaview Cottage column of “This month” for November 2026", () => {
    const r = quickMonth(example)!;
    expect(r.nights).toBe(c.C12);
    expect(r.bookable).toBe(c.C15);
    expect(r2(r.occupancy * 1e6)).toBe(r2(c.C16 * 1e6));
    expect(r2(r.guest)).toBe(c.C18);
    expect(r2(r.cleaningFees)).toBe(c.C19);
    expect(r2(-r.fees)).toBe(c.C20);
    expect(r2(r.net)).toBe(c.C21);
    expect(r2(-r.costs)).toBe(c.C26);
    expect(r2(r.profit)).toBe(c.C28);
    expect(r2(r.adr)).toBe(r2(c.C32));
    expect(r2(r.revpar)).toBe(r2(c.C33));
    expect(r2(r.cleaningDiff)).toBe(c.C39);
  });
  it("test 8: the whole-workbook totals used in the page's example text", () => {
    expect([c.H12, c.H15, percent(c.H16)]).toEqual([15, 57, "26.3%"]);
    expect([c.H18, c.H19, -c.H20, c.H21, -c.H26, c.H28]).toEqual([2330, 224, 212.05, 2117.95, 1060, 1057.95]);
    expect([money(c.H32), money(c.H33), money(c.H30)]).toEqual(["£140.40", "£36.95", "£211.59"]);
  });
});
