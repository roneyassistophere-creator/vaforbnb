/**
 * One interval table for the Certificate reminders tool and the Certificate
 * and renewal log (its Lists tab, in the same order). The months always come
 * from stored figures; items with no fixed interval use the date on the
 * document. The "basis" lines are the workbook's own Lists tab wording
 * (checked against the published workbook in intervals.test.ts).
 */
import type { Figures } from "../figures";
import { monthsText } from "./schedule";

export type LogItem = {
  /** The item name, exactly as on the workbook's Lists tab. */
  item: string;
  /** Stored figure with the usual interval in months; null = use the date on the document. */
  monthsKey: string | null;
  /** UK Rules Hub card id, or null. */
  anchor: string | null;
  basis: string;
};

export const NO_INTERVAL = "Use the date on your document";

export const logItems: LogItem[] = [
  { item: "Gas safety record", monthsKey: "cert.gas.months", anchor: "gas-safety", basis: "Law if you have gas appliances: checked every 12 months by a Gas Safe registered engineer." },
  { item: "Electrical installation report (EICR)", monthsKey: "cert.eicr.months", anchor: "electrical-safety", basis: "Use the next inspection date on your report if it has one. Otherwise 5 years as a starting point. Required for Scotland's licence; strongly advised elsewhere." },
  { item: "Portable appliance testing (PAT)", monthsKey: "cert.pat.months", anchor: "electrical-safety", basis: "No single interval in law: 12 months is a starting point. Follow your electrician's advice. Required for Scotland's licence; advised elsewhere." },
  { item: "Fire risk assessment review", monthsKey: "cert.fra.reviewMonths", anchor: "fire-risk-assessment", basis: "Law to have one and keep it under review. We suggest at least yearly, and after any change." },
  { item: "Legionella risk assessment review", monthsKey: "cert.legionella.reviewMonths", anchor: "legionella", basis: "Law to have one. Review it regularly and after any change: 24 months is a starting point only." },
  { item: "Fire extinguisher service", monthsKey: "cert.extinguisher.months", anchor: "fire-risk-assessment", basis: "If provided: serviced yearly by a competent contractor (GOV.UK guide for small paying guest accommodation)." },
  { item: "Emergency lighting service", monthsKey: "cert.emergencyLighting.months", anchor: "fire-risk-assessment", basis: "If fitted: serviced yearly by a competent contractor (GOV.UK guide for small paying guest accommodation)." },
  { item: "Smoke and heat alarm replacement", monthsKey: "cert.smokeAlarm.replaceMonths", anchor: "smoke-co-alarms", basis: "Typically around 10 years, or as the manufacturer says (date on the alarm)." },
  { item: "Carbon monoxide alarm replacement", monthsKey: null, anchor: "smoke-co-alarms", basis: "As the manufacturer says: enter the replace-by date on the alarm." },
  { item: "Boiler service", monthsKey: "cert.boiler.months", anchor: "gas-safety", basis: "As the manufacturer advises. We suggest yearly." },
  { item: "Chimney sweep", monthsKey: "cert.chimney.months", anchor: null, basis: "Good practice: at least once a year if you have an open fire or stove." },
  { item: "Holiday let insurance", monthsKey: "cert.insurance.months", anchor: "insurance", basis: "Your policy renewal date (enter it as the due date if it differs)." },
  { item: "Scotland short-term let licence", monthsKey: null, anchor: "scotland-licence", basis: "Use the expiry date on your licence. Renew before it expires." },
  { item: "Wales visitor accommodation registration", monthsKey: null, anchor: "wales-register", basis: "Register by the deadline, then record your registration date and any review date." },
  { item: "Tourism NI certificate", monthsKey: null, anchor: "ni-certificate", basis: "Use the date on your certificate or Tourism NI's letter." },
  { item: "Energy Performance Certificate (EPC)", monthsKey: "cert.epc.months", anchor: "epc", basis: "If you need one: valid for 10 years." },
  { item: "TV licence", monthsKey: "cert.tvLicence.months", anchor: "tv-licence", basis: "If you need one: renew yearly." },
  { item: "Business rates or council tax check", monthsKey: "cert.businessRates.checkMonths", anchor: "business-rates-england", basis: "Our suggestion: check yearly that your property still meets the rules it's assessed under." },
  { item: "Mortgage or lease consent", monthsKey: null, anchor: "mortgage-consent", basis: "Use any review or expiry date in the consent." },
  { item: "Other", monthsKey: null, anchor: null, basis: "Enter your own interval or due date." },
];

/** Every stored figure the interval table reads. */
export const intervalKeys = logItems.map((i) => i.monthsKey).filter((k): k is string => k !== null);

export type IntervalRow = { item: string; months: number | null; interval: string; basis: string; anchor: string | null; source: { title: string; url: string | null; lastChecked: string | null } | null };

/** The table rows, with each interval read from the stored figures (missing or invalid figure → no interval shown). */
export function intervalRows(figures: Figures): IntervalRow[] {
  return logItems.map((i) => {
    const f = i.monthsKey ? figures[i.monthsKey] : undefined;
    const months = f && typeof f.value === "number" && Number.isInteger(f.value) && f.value > 0 ? f.value : null;
    return {
      item: i.item,
      months,
      interval: months ? monthsText(months) : NO_INTERVAL,
      basis: i.basis,
      anchor: i.anchor,
      source: f ? { title: f.sourceTitle, url: f.sourceUrl, lastChecked: f.lastChecked ?? null } : null,
    };
  });
}

function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** A fingerprint of the stored intervals (the workbook was built from these). */
export const intervalHash = (values: Record<string, unknown>) => fnv(JSON.stringify(intervalKeys.map((k) => [k, values[k] ?? null])));

export const INTERVALS_KEY = "cert.intervals";
export const INTERVALS_LABEL = "Usual intervals (shared with the Certificate reminders tool)";
export const INTERVAL_NOTICE = "An interval used in the workbook has changed. Upload a new version of the workbook.";
