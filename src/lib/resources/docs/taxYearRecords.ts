/**
 * The Tax year records checklist: what to record every month, which records
 * to keep, what to check before 5 April and what to do after it, with the
 * tax rules to check from the UK Rules Hub. Shared text, one source: the
 * money steps are the UK host guidebook's, the to-dos are the Rules Hub
 * cards' own, and every tool and resource is named from the catalogue and
 * the resource list. Dates are GOV.UK's (see `sources`). No tax figures are
 * typed here: the cards hold them. 2 A4 pages, plus Word and Excel.
 */
import { brand } from "@/config/brand";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { C, M, Overflow, Sheet, T, W, type Section, type Task } from "../print/template";
import { findCard } from "../rulesLink";
import { green, greenTint } from "./financeSheetFiles";
import { resource, tool } from "./newListingLaunch";
import { moneySteps } from "./ukHostGuidebook";

export const slug = "tax-year-records-checklist";
export const version = "1.0";
export const site = brand.domain;
export const title = "Tax year records checklist";
export const subtitle = "What to record, keep and check for each UK tax year (6 April to 5 April)";
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-${slug}-v${v}.pdf`, docx: `vaforbnb-${slug}-v${v}.docx`, xlsx: `vaforbnb-${slug}-v${v}.xlsx` };
export const fields = ["Property or properties", "Tax year", "Accountant"];
export const how = `Use it all year: the monthly habits, the records to keep, then the checks before and after 5 April. Where a free tool or resource helps, it's named after the step: find them at ${site}/free-resources and ${site}/free-tools.`;

/** The Rules Hub cards it lists (the guidebook's money chapter, in the same order). */
export const cards = ["fhl-abolished", "property-income-tax", "making-tax-digital", "vat", "business-rates-england", "business-rates-scotland", "business-rates-wales"];
const card = (a: string) => findCard(a)!;
export const rulesUrl = (anchor: string) => `https://www.${site}/uk-short-let-rules#${anchor}`;

const uses = (text: string, ...names: string[]) => `${text} Use: ${names.join(", ")}.`;
const t = (text: string, icon?: Task["icon"]): Task => ({ text, ...(icon ? { icon } : {}) });

export const everyMonth: Section = {
  title: "Every month",
  tasks: [
    t(uses(moneySteps[0], resource("short-let-finance-sheet"))),
    t("For each booking, note the dates, what the guest paid, the cleaning fee and the platform fees."),
    t("Download each platform's earnings or payout report, and check it against your bank statement."),
    t("Keep business and personal spending apart: a separate bank account makes this easier."),
    t(uses("Log the nights the property was available to book and the nights it was let: it's your evidence for business rates.", tool("holiday-let-business-rates-checker")), "calendar"),
    t(`VAT: ${card("vat").todo[0]} ${card("vat").todo[1]}`),
  ],
};

export const keep: Section = {
  title: "Keep these records",
  tasks: [
    t(uses(moneySteps[1], resource("certificate-and-renewal-log"))),
    t("Platform earnings reports, booking confirmations and any refunds."),
    t("Bank statements for the account your payouts go into."),
    t("Mortgage or loan interest statements for the property."),
    t("Bills: utilities, insurance, council tax or business rates, cleaning, laundry, software and accountancy."),
    t("Receipts for furniture, appliances, repairs and improvements, with a note of what each was for."),
    t("Your adverts and calendar, showing when the property was available."),
    t("Store everything digitally and backed up, so you can find any record quickly."),
  ],
};

export const beforeEnd: Section = {
  title: "Before the tax year ends on 5 April",
  tasks: [
    t("Check the year's records are complete: every booking, payout, refund and cost."),
    t(uses(moneySteps[2], tool("holiday-let-business-rates-checker"))),
    t(`${moneySteps[3]} ${card("making-tax-digital").todo[0]}`),
    t(card("making-tax-digital").todo[1]),
    t(uses(card("fhl-abolished").todo[0], tool("short-let-profit-calculator"))),
    t("Property income has its own tax rates from 6 April 2027: check what that means for you."),
    t(moneySteps[4]),
  ],
};

export const afterEnd: Section = {
  title: "After 5 April",
  tasks: [
    t(uses("Total your income and costs for the year, and send them with your records to your accountant.", resource("short-let-finance-sheet"))),
    t("New to Self Assessment? Tell HMRC by 5 October after the tax year ends.", "calendar"),
    t("File your online tax return, and pay the tax you owe, by 31 January after the tax year ends.", "calendar"),
    t("If you make payments on account, the second one is due by 31 July.", "calendar"),
    t("Keep the year's records safe. Landlords must keep them longer than other taxpayers: GOV.UK says at least 5 years after the 31 January deadline for business records."),
    t("Start a new record for the new tax year."),
  ],
};

export const sections: Section[] = [everyMonth, keep, beforeEnd, afterEnd];

export const legend: { icon: "calendar"; label: string }[] = [{ icon: "calendar", label: "Date or deadline" }];

export const rulesTitle = "The tax rules to check, from our UK Rules Hub";
export const rulesLead = `The current position, with figures and sources, is on each card at ${site}/uk-short-let-rules. In the PDF, tap a line to open it.`;
/** One line per card: its status and its question. */
export const rulesLines = () => cards.map((a) => ({ anchor: a, status: card(a).status, q: card(a).q }));

export const sources = [
  { title: "GOV.UK, Self Assessment tax returns: deadlines", url: "https://www.gov.uk/self-assessment-tax-returns/deadlines" },
  { title: "GOV.UK, Register for Self Assessment", url: "https://www.gov.uk/register-for-self-assessment" },
  { title: "GOV.UK, Keeping your pay and tax records: how long to keep your records", url: "https://www.gov.uk/keeping-your-pay-tax-records/how-long-to-keep-your-records" },
  { title: "GOV.UK, Business records if you're self-employed: how long to keep your records", url: "https://www.gov.uk/self-employed-records/how-long-to-keep-your-records" },
  { title: "GOV.UK, Keeping your pay and tax records: rental income", url: "https://www.gov.uk/keeping-your-pay-tax-records/rental-income" },
];

export const disclaimer = "A record-keeping checklist, not tax or financial advice. Your tax depends on your whole income and situation, and the rules change: check the current rules on GOV.UK and our UK Rules Hub, and speak to an accountant.";

/** Every task, in order, with its section (the Word and Excel versions use this). */
export const allTasks = () => sections.flatMap((s) => s.tasks.map((x) => ({ area: s.title, text: x.text, icon: x.icon })));

/** The 2 pages. Throws (Overflow) if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Know my numbers", accent: green, version, site });
  const x = M.x;
  const small = T.small + 0.5;

  /* Page 1: the fields, the key, every month, the records to keep */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  s.add({ k: "text", x, y: y + T.sub, text: subtitle, font: "helvetica", style: "normal", size: T.sub, color: C.body });
  y += T.sub + 14;
  const fw = (W - 2 * 10) / 3;
  fields.forEach((f, i) => s.field(x + i * (fw + 10), y, fw, f, 1, 14));
  y += 38;
  const howLines = measure.lines(how, "helvetica", "normal", small, W - 24).length;
  const boxH = howLines * small * 1.32 + 36;
  s.add({ k: "rect", x, y, w: W, h: boxH, fill: C.cream, r: 5 });
  const after = s.text(x + 12, y + 7, W - 24, how, { size: small, color: C.body });
  let lx = x + 12;
  s.add({ k: "text", x: lx, y: after + 13, text: "Key:", font: "helvetica", style: "bold", size: small, color: C.ink });
  lx += 30;
  for (const l of legend) {
    s.icon(l.icon, lx, after + 4, 11);
    const label = `= ${l.label.toLowerCase()}`;
    s.add({ k: "text", x: lx + 15, y: after + 13, text: label, font: "helvetica", style: "normal", size: small, color: C.ink });
    lx += 15 + measure.width(label, "helvetica", "normal", small) + 24;
  }
  y += boxH + 16;
  for (const sec of [everyMonth, keep]) y = s.section(x, y, W, sec);
  s.check(y - 9, "Page 1");

  /* Page 2: before and after 5 April, the Rules Hub cards */
  y = s.newPage();
  for (const sec of [beforeEnd, afterEnd]) y = s.section(x, y, W, sec);
  const lines = rulesLines();
  const qw = W - 24 - 150;
  const rowH = (q: string) => Math.max(1, measure.lines(q, "helvetica", "bold", small, qw).length) * small * 1.32 + 6;
  const leadH = measure.lines(rulesLead, "helvetica", "normal", small, W - 24).length * small * 1.32;
  const ph = 30 + leadH + 8 + lines.reduce((n, l) => n + rowH(l.q), 0) + 6;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: greenTint, r: 8 });
  s.add({ k: "text", x: x + 12, y: y + 19, text: rulesTitle, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  let ry = s.text(x + 12, y + 26, W - 24, rulesLead, { size: small, color: C.body }) + 8;
  for (const l of lines) {
    const h = rowH(l.q);
    s.text(x + 12, ry, qw, l.q, { size: small, bold: true, color: C.ink });
    s.text(x + 12 + qw + 10, ry, 140, l.status, { size: small, color: green });
    s.add({ k: "link", x: x + 12, y: ry - 2, w: W - 24, h, url: rulesUrl(l.anchor) });
    ry += h;
  }
  y += ph + 10;
  y = s.text(x, y, W, `Dates: GOV.UK, ${sources.slice(0, 4).map((r) => r.title.replace("GOV.UK, ", "")).join("; ")}.`, { size: T.small, color: C.muted }) + 4;
  y = s.text(x, y, W, disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Page 2");
  const doc = s.finish();
  if (doc.pages.length !== 2) throw new Overflow(`The checklist must be 2 pages (it's ${doc.pages.length}).`);
  return doc;
}
