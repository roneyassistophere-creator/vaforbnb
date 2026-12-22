/**
 * Resource 13, the Certificate and renewal log: the page blocks (compare,
 * tab tour, usual intervals, how to use it, how the numbers work) and the PDF
 * quick start text. The workbook itself is the supplied file (v1.0, kept as
 * supplied). v1.1 changes one line only, at the user's request: the Start
 * here address, from vaforbnb.co.uk to vaforbnb.com/services/laundry-and-maintenance.
 * The usual intervals table reads the stored figures (src/lib/tools/certificates/intervals.ts),
 * shared with the Certificate reminders tool.
 */
import { brand } from "@/config/brand";
import type { RGB } from "@/lib/tools/print-layout";
import type { SheetBlock, SheetTab } from "../types";

export const slug = "certificate-and-renewal-log";
/** The workbook's version. */
export const version = "1.1";
/** The quick start's own version (unchanged when the workbook moved to v1.1). */
export const quickStartVersion = "1.0";
export const site = brand.domain;
export const title = "Certificate and renewal log";
const tag = (x: string) => x.replace(".", "-");
export const workbookFile = `vaforbnb-certificate-and-renewal-log-v${tag(version)}.xlsx`;
export const quickStartFile = `vaforbnb-certificate-and-renewal-log-quick-start-v${tag(quickStartVersion)}.pdf`;
export const toolPath = "/free-tools/holiday-let-certificate-reminders";

export const takeaways = [
  "Every check, certificate, licence and renewal for up to 5 properties, in one place.",
  "Enter the last date: the next due date and status work themselves out.",
  "If a certificate or licence shows its own due date, enter it and it always wins.",
  "The Dashboard shows what's overdue, due soon, the next 10 dates and the next 12 months.",
  "Turn your log into phone or calendar reminders with our free Certificate reminders tool.",
];

export const compare = {
  title: "Log or reminders? Use both",
  columns: ["Option", "Best for", "What you get"],
  rows: [
    ["Certificate and renewal log (this sheet)", "Keeping a full record for one or more properties", "Due dates, statuses, history, where each certificate is saved"],
    ["Certificate reminders tool", "Getting alerts on your phone or calendar", "A calendar file with a reminder before each due date"],
  ],
  note: "Keep your log in the sheet, then import it into the reminders tool to get calendar alerts.",
};

/** The 6 workbook tabs, in workbook order, each with its screenshot. */
export const tabs: SheetTab[] = [
  { name: "Start here", job: "How to use it, the colour key and what each status means.", kind: "read", image: "tab-start-here.png" },
  { name: "Dashboard", job: "Overdue, due soon, OK and missing dates at a glance; the next 10 due; counts by property; and what's due in each of the next 12 months.", kind: "auto", image: "tab-dashboard.png" },
  { name: "Settings", job: "Your properties and their nation, and how many days' warning you want.", kind: "fill", image: "tab-settings.png" },
  { name: "Certificates", job: "One row per check or renewal: the last date, any due date on the document, and where the certificate is saved.", kind: "fill", image: "tab-certificates.png" },
  { name: "History", job: "A record of past checks: date, result, contractor, cost and reference.", kind: "fill", image: "tab-history.png" },
  { name: "Lists", job: "The 20 items and their usual intervals, with the reason for each. You can change them.", kind: "edit", image: "tab-lists.png" },
];

export const steps = [
  "Download the sheet. On Settings, add your properties and their nation, and choose your warning window (30 days to start with).",
  "On Certificates, add one row per check. Choose the item and enter the date it was last done or issued.",
  "If the certificate, report or licence shows a next due or expiry date, enter it in “Due date on document”.",
  "Check the Dashboard. Book anything overdue or due soon.",
  "When you renew, copy the old details to History, then update the date on Certificates.",
];

export const numbers: [string, string, string][] = [
  ["Interval used", "Your own interval if you enter one, otherwise the usual interval for that item", "Boiler service: 12 months"],
  ["Next due", "The due date on the document if entered; otherwise last done + interval", "Gas safety: 20 Dec 2025 + 12 months = 20 Dec 2026"],
  ["Days left", "Next due − today", "16 days"],
  ["Status", "Overdue (before today), Due soon (within your warning days), OK, or “Add dates” if it can't work it out", "Due soon"],
];
export const numbersNote = "Example figures from the template as at 4 December 2026.";

/** The workbook's status colours (its conditional formats), for the quick start key. */
export const statusKey: { label: string; meaning: string; fill: RGB | null; text: RGB; italic?: boolean }[] = [
  { label: "Overdue", meaning: "The due date has passed. Book it now.", fill: [255, 199, 206], text: [156, 0, 6] },
  { label: "Due soon", meaning: "Due within your warning days (30 to start with).", fill: [255, 235, 156], text: [156, 87, 0] },
  { label: "OK", meaning: "Not due yet.", fill: [227, 241, 232], text: [31, 107, 69] },
  { label: "Add dates", meaning: "The row needs a date before it can work out when it's due.", fill: null, text: [156, 87, 0], italic: true },
];

export const makeItYours = { title: "Make it yours", text: "Get calendar reminders: import your log into our free Certificate reminders tool.", path: toolPath };

export const disclaimer = "A record-keeping template, not legal advice. The intervals are a starting point: always follow the date on your certificate, your professional's advice and the rules for your nation. It doesn't replace your fire risk assessment.";

/**
 * Apps the workbook was opened and checked in (Dashboard figures as at 4 December 2026, statuses and colours,
 * Next 10 list, drop-downs, no formula errors). Only apps that passed. Google Sheets passed on 22 December 2026:
 * every result matched Excel, before and after changing a due date, a nation, today's date and the warning window.
 */
export const worksIn = ["Microsoft Excel", "Google Sheets"];

export const sheet: SheetBlock = {
  takeaways,
  worksIn,
  tabs,
  steps,
  numbers,
  numbersNote,
  extrasTitle: "",
  extras: [],
  heroImage: "tab-dashboard.png",
  dataNote: "Free, no sign-up. Your dates stay in your own copy.",
  quickCheck: false,
  compare,
  intervals: true,
};
