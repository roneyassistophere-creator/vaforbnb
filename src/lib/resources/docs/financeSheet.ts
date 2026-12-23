/**
 * Resource 11, the Monthly finance sheet: the page blocks (tab tour, how to
 * use it, how the numbers work) and the PDF quick start text. The workbook
 * itself is the supplied file (v1.0, kept as supplied). v1.1 changes one
 * line only, at the user's request: the Start here address, from
 * vaforbnb.co.uk to vaforbnb.com/services/finance-check. v1.2, also at the
 * user's request, changes the 6 "Cleaning and laundry costs" formulas on This
 * month: two SUMIFS instead of one with a {list}, which Google Sheets only
 * counted the first item of. Excel's results are unchanged.
 */
import { brand } from "@/config/brand";
import type { SheetBlock, SheetTab } from "../types";

export const slug = "short-let-finance-sheet";
export const version = "1.2";
export const site = brand.domain;
export const title = "Monthly finance sheet";
export const workbookFile = "vaforbnb-short-let-finance-sheet-v1-2.xlsx";
/** The quick start's own version (it reached v1.1 before the workbook did). */
export const quickStartVersion = "1.2";
export const quickStartFile = "vaforbnb-short-let-finance-sheet-quick-start-v1-2.pdf";

export const takeaways = [
  "Enter bookings and costs; the sheet works out profit, occupancy and nightly rate for you.",
  "Regular costs like your mortgage and bills are entered once, then added to every month.",
  "Stays that cross two months are split by night, so every month is accurate.",
  "Each property gets its own column, plus shared costs and a total.",
  "A “Check” column catches mistakes like overlapping bookings or a check-out before check-in.",
];

/** The 8 workbook tabs, in workbook order, each with its screenshot. */
export const tabs: SheetTab[] = [
  { name: "Start here", job: "How to use the sheet, the colour key and how the numbers work.", kind: "read", image: "tab-start-here.png" },
  { name: "This month", job: "Your results for the month you choose: profit, income, costs, occupancy, nightly rate, plus breakdowns by property, channel and cost type.", kind: "auto", image: "tab-this-month.png" },
  { name: "12 months", job: "The 12 months up to your chosen month, with a chart, running total profit and a rough VAT check.", kind: "auto", image: "tab-12-months.png" },
  { name: "Settings", job: "Pick the month, name up to 5 properties and when each started taking bookings, and set your tax savings %.", kind: "fill", image: "tab-settings.png" },
  { name: "Bookings", job: "One row per booking: dates, what the guest paid, the cleaning fee and the fees. Nights, net payout and a mistake check fill in themselves.", kind: "fill", image: "tab-bookings.png" },
  { name: "Costs", job: "One-off costs as they happen: cleans, laundry, repairs, supplies.", kind: "fill", image: "tab-costs.png" },
  { name: "Regular costs", job: "Monthly costs entered once, with a start month (and an end month if they stop).", kind: "fill", image: "tab-regular-costs.png" },
  { name: "Blocked nights", job: "Owner stays, repairs or deep cleans, so occupancy only counts nights guests could book.", kind: "fill", image: "tab-blocked-nights.png" },
];

export const steps = [
  "Download the sheet and open it in your spreadsheet app. Delete the blue example rows when you’re ready.",
  "On Settings, choose the month and add your property names and start dates.",
  "Add your bookings, then your one-off costs. Enter regular monthly costs once on the Regular costs tab.",
  "Add any blocked nights, such as owner stays.",
  "Open “This month” for your results. Change the month on Settings to look back, and check “12 months” for the trend.",
];

export const numbers: [string, string, string][] = [
  ["Nights booked", "Nights inside the month. A stay that crosses months is split by night.", "30 Oct to 2 Nov: 2 nights in October, 1 in November"],
  ["Bookable nights", "Days in the month from the property’s start date, minus blocked nights", "November, 3 owner nights: 30 − 3 = 27"],
  ["Occupancy", "Nights booked ÷ bookable nights", "11 ÷ 27 = 40.7%"],
  ["Guest payments", "What guests paid, split by night for stays crossing months", "£1,650"],
  ["Net income", "Guest payments minus platform and payment fees", "£1,650 − £108.75 = £1,541.25"],
  ["Total costs", "One-off costs in the month plus regular costs that apply that month", "£145 + £65 = £210"],
  ["Profit", "Net income minus total costs", "£1,541.25 − £210 = £1,331.25"],
  ["Average nightly rate (ADR)", "Guest payments minus cleaning fees, ÷ nights booked", "(£1,650 − £144) ÷ 11 = £136.91"],
  ["RevPAR", "Guest payments minus cleaning fees, ÷ bookable nights", "£1,506 ÷ 27 = £55.78"],
  ["Cancelled (paid)", "Money counts in the month the stay would have started; no nights count", "—"],
  ["Cancelled (refunded)", "Ignored", "—"],
];

export const extrasTitle = "What it does that a basic sheet doesn’t";
export const extras = [
  "Splits stays across months by night",
  "Adds regular costs automatically every month",
  "Takes blocked nights out of occupancy",
  "Shows each property separately, plus shared costs",
  "Flags mistakes in your bookings",
  "Compares what you charge for cleaning with what cleaning costs you",
  "Shows income and fees by channel, and costs by category",
  "Shows a 12-month trend and a rough VAT check",
];

/**
 * Apps the workbook was opened and checked in (test 8 figures, drop-downs, Check messages, profit colours, chart).
 * Only apps that passed. Google Sheets passed from v1.2 (every result matches Excel).
 */
export const worksIn = ["Microsoft Excel", "Google Sheets"];

export const colourKey: { label: string; swatch: "yellow" | "white" | "blue" | "red" }[] = [
  { label: "Yellow cells: type here", swatch: "yellow" },
  { label: "White cells: work out for you", swatch: "white" },
  { label: "Blue text: examples to delete", swatch: "blue" },
  { label: "Red Check message: fix this row", swatch: "red" },
];

export const makeItYours = { title: "Make it yours", text: "Check a month in your browser first:", path: `/free-resources/${slug}` };

export const disclaimer = "A record-keeping template, not financial or tax advice. Check your figures, keep your receipts and speak to an accountant about tax. The VAT check is a rough guide only: see the current rules on GOV.UK.";

export const sheet: SheetBlock = {
  takeaways,
  worksIn,
  tabs,
  steps,
  numbers,
  extrasTitle,
  extras,
  heroImage: "tab-this-month.png",
  dataNote: "Free, no sign-up. Your data stays in your own copy.",
  quickCheck: true,
};
