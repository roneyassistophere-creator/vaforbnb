/**
 * The Quick month check: one property, one month, worked out with exactly the
 * same rules as the Monthly finance sheet's "This month" tab (Bookings, Costs
 * and Blocked nights for one property column). Runs on the visitor's device;
 * nothing here is sent anywhere. Dates are "YYYY-MM-DD", months "YYYY-MM".
 * Round only for display.
 */

export const channels = ["Airbnb", "Booking.com", "Vrbo", "Direct booking", "Other"] as const;
export const statuses = ["Confirmed", "Cancelled (paid)", "Cancelled (refunded)"] as const;
export type Channel = (typeof channels)[number];
export type BookingStatus = (typeof statuses)[number];

export type QBooking = { channel: Channel; checkIn: string; checkOut: string; total: number | null; cleaning: number | null; fees: number | null; status: BookingStatus };
export type QCost = { description: string; amount: number | null; cleaning: boolean };
export type QInput = { month: string; start: string; blocked: number; bookings: QBooking[]; costs: QCost[] };

export const MAX_ROWS = 20;

/** The workbook's Check messages, in the order the workbook tests them. */
export const messages = {
  checkIn: "Add a check-in date",
  checkOut: "Add a check-out date",
  order: "Check-out must be after check-in",
  paid: "Add what the guest paid",
  cleaning: "Cleaning fee is more than the total",
  fees: "Fees are more than the total",
  overlap: "Overlaps another booking",
} as const;

export type BookingResult = { nights: number; guest: number; cleaning: number; fees: number; message: string | null };

export type QResult = {
  nights: number;
  daysAvailable: number;
  bookable: number;
  occupancy: number;
  guest: number;
  cleaningFees: number;
  fees: number;
  net: number;
  costs: number;
  profit: number;
  adr: number;
  revpar: number;
  feesPct: number;
  cleaningCosts: number;
  cleaningDiff: number;
  bookings: BookingResult[];
};

const DAY = 86_400_000;
/** Days since 1970 for a "YYYY-MM-DD" date, or null. */
export function day(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const t = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(t) ? null : Math.round(t / DAY);
}
/** First day of the month and first day of the next month (days since 1970). */
export function monthBounds(month: string): { S: number; E: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  if (mo < 0 || mo > 11) return null;
  return { S: Date.UTC(y, mo, 1) / DAY, E: Date.UTC(y, mo + 1, 1) / DAY };
}

const n = (v: number | null) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const confirmed = (b: QBooking) => b.status === "Confirmed";

/** The Check message for one booking (the workbook's "Check" column), or null when the row is fine or empty. */
export function checkBooking(b: QBooking, all: QBooking[]): string | null {
  const d = day(b.checkIn);
  const e = day(b.checkOut);
  if (d === null && e === null && b.total === null) return null;
  if (d === null) return messages.checkIn;
  if (e === null) return messages.checkOut;
  if (e <= d) return messages.order;
  if (b.total === null) return messages.paid;
  if (n(b.cleaning) > n(b.total)) return messages.cleaning;
  if (n(b.fees) > n(b.total)) return messages.fees;
  if (confirmed(b)) {
    // COUNTIFS(check-in < this check-out, check-out > this check-in, not cancelled) > 1 (the row counts itself).
    const count = all.filter((o) => {
      const od = day(o.checkIn);
      const oe = day(o.checkOut);
      return confirmed(o) && od !== null && oe !== null && od < e && oe > d;
    }).length;
    if (count > 1) return messages.overlap;
  }
  return null;
}

/** One booking's nights and money inside the month. */
export function bookingInMonth(b: QBooking, S: number, E: number): Omit<BookingResult, "message"> {
  const zero = { nights: 0, guest: 0, cleaning: 0, fees: 0 };
  const d = day(b.checkIn);
  const e = day(b.checkOut);
  if (b.status === "Cancelled (refunded)" || d === null) return zero;
  if (b.status === "Cancelled (paid)") {
    // The full amounts count in the month the stay would have started; no nights.
    return d >= S && d < E ? { nights: 0, guest: n(b.total), cleaning: n(b.cleaning), fees: n(b.fees) } : zero;
  }
  if (e === null) return zero;
  const N = Math.max(0, e - d);
  if (N === 0) return zero;
  const nights = Math.max(0, Math.min(e, E) - Math.max(d, S));
  const share = nights / N;
  return { nights, guest: n(b.total) * share, cleaning: n(b.cleaning) * share, fees: n(b.fees) * share };
}

export function quickMonth(input: QInput): QResult | null {
  const m = monthBounds(input.month);
  if (!m) return null;
  const { S, E } = m;
  const bookings = input.bookings.slice(0, MAX_ROWS).map((b, _i, all) => ({ ...bookingInMonth(b, S, E), message: checkBooking(b, all) }));
  const sum = (k: keyof Omit<BookingResult, "message">) => bookings.reduce((a, b) => a + b[k], 0);
  const nights = sum("nights");
  const guest = sum("guest");
  const cleaningFees = sum("cleaning");
  const fees = sum("fees");
  const start = day(input.start);
  const daysAvailable = Math.max(0, E - Math.max(S, start ?? S));
  const blocked = Math.max(0, Math.floor(n(input.blocked)));
  const bookable = Math.max(0, daysAvailable - blocked);
  const costs = input.costs.slice(0, MAX_ROWS).reduce((a, c) => a + n(c.amount), 0);
  const cleaningCosts = input.costs.slice(0, MAX_ROWS).reduce((a, c) => a + (c.cleaning ? n(c.amount) : 0), 0);
  const net = guest - fees;
  const room = guest - cleaningFees;
  return {
    nights,
    daysAvailable,
    bookable,
    occupancy: bookable === 0 ? 0 : nights / bookable,
    guest,
    cleaningFees,
    fees,
    net,
    costs,
    profit: net - costs,
    adr: nights === 0 ? 0 : room / nights,
    revpar: bookable === 0 ? 0 : room / bookable,
    feesPct: guest === 0 ? 0 : fees / guest,
    cleaningCosts,
    cleaningDiff: cleaningFees - cleaningCosts,
    bookings,
  };
}

/** £1,331.25 / -£12.00 (to the penny). */
export function money(v: number): string {
  const r = Math.round(v * 100) / 100;
  const s = Math.abs(r).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${r < 0 ? "-" : ""}£${s}`;
}
/** 40.7% (1 decimal place). */
export const percent = (v: number) => `${(Math.round(v * 1000) / 10).toFixed(1)}%`;

export function cleaningLine(diff: number): string {
  const r = Math.round(diff * 100) / 100;
  return r >= 0 ? "Your cleaning fees cover cleaning costs" : `Your cleaning fees don't cover cleaning costs by ${money(-r)}`;
}

/** The previous calendar month for a London date "YYYY-MM-DD". */
export function lastMonth(today: string): string {
  const [y, m] = today.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

/** Test 1 of the brief: the workbook's Seaview Cottage example for November 2026. */
export const example: QInput = {
  month: "2026-11",
  start: "2026-03-01",
  blocked: 3,
  bookings: [
    { channel: "Direct booking", checkIn: "2026-11-13", checkOut: "2026-11-20", total: 1050, cleaning: 80, fees: 15.75, status: "Confirmed" },
    { channel: "Airbnb", checkIn: "2026-11-27", checkOut: "2026-12-02", total: 750, cleaning: 80, fees: 116.25, status: "Confirmed" },
  ],
  costs: [
    { description: "Cleaning", amount: 60, cleaning: true },
    { description: "Plumber", amount: 85, cleaning: false },
    { description: "Insurance", amount: 35, cleaning: false },
    { description: "Broadband", amount: 30, cleaning: false },
  ],
};
