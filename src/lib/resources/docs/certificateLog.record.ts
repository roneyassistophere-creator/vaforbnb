/**
 * Certificate and renewal log page copy, applied to the admin record by
 * `npm run resources:apply -- certificate-and-renewal-log` (the record stays a draft).
 * The usual intervals table on the page reads the stored figures; the record
 * keeps a fingerprint of them (admin notice when one changes).
 */
import { figuresSeed } from "@/data/figures.seed";
import { intervalKeys, logItems } from "@/lib/tools/certificates/intervals";
import { findCard } from "../rulesLink";
import type { ResourceContent } from "../types";
import * as cl from "./certificateLog";

const cards = ["gas-safety", "electrical-safety", "fire-risk-assessment", "legionella", "smoke-co-alarms", "insurance", "scotland-licence", "wales-register", "ni-certificate", "epc", "tv-licence"];

/** The sources of the stored intervals (one line per source, with the items it covers). */
const intervalSources = (() => {
  const by = new Map<string, { url: string; items: string[] }>();
  for (const i of logItems) {
    const f = i.monthsKey ? figuresSeed.find((x) => x.key === i.monthsKey) : undefined;
    if (!f) continue;
    const e = by.get(f.sourceTitle) ?? { url: f.sourceUrl ?? "", items: [] };
    e.items.push(i.item.replace(/ \(.*\)$/, ""));
    by.set(f.sourceTitle, e);
  }
  return [...by].map(([title, e]) => ({ title: `${title} (usual interval: ${e.items.join(", ")})`, url: e.url }));
})();

export const record = {
  slug: cl.slug,
  title: cl.title,
  job: "legal" as const,
  format: "sheet" as const,
  menuColumn: "sheets" as const,
  menuOrder: 3,
  featured: false,
  /** Stay legal: build against the current Rules Hub date and fingerprint the linked cards. */
  trackRules: true,
  /** The workbook's intervals: fingerprint the stored figures (admin notice when one changes). */
  linkedIntervals: intervalKeys,
  files: [
    { file: cl.workbookFile, label: "Excel workbook", version: cl.version },
    { file: cl.quickStartFile, label: "PDF quick start", version: cl.quickStartVersion },
  ],
  previews: [
    { file: "tab-dashboard.png", alt: "Certificate and renewal log Dashboard preview" },
    { file: "tab-certificates.png", alt: "Certificate and renewal log Certificates tab preview" },
    { file: "preview-page-1.png", alt: "Certificate and renewal log quick start preview" },
    { file: "tab-start-here.png", alt: "Certificate and renewal log Start here tab, with how to use it and the colour key" },
    { file: "tab-settings.png", alt: "Certificate and renewal log Settings tab, with properties, nations and the warning window" },
    { file: "tab-history.png", alt: "Certificate and renewal log History tab, with a past gas safety check" },
    { file: "tab-lists.png", alt: "Certificate and renewal log Lists tab, with the 20 items and their usual intervals" },
  ],
  changelogNote: "The workbook’s Start here tab now links to vaforbnb.com/services/laundry-and-maintenance (it said vaforbnb.co.uk). Nothing else in the workbook changed.",
  content: {
    h1: "Holiday let certificate tracker and renewal log",
    shortAnswer:
      "This free certificate and renewal log keeps every UK holiday let check in one place: gas safety, EICR, fire and legionella risk assessment reviews, alarms, licences, insurance and more. Enter the last date, and it works out the next due date, warns you before it is due, and shows the next 12 months. No sign-up.",
    forLine: "Track every certificate, check and renewal date for up to 5 properties",
    keywords: [
      "holiday let certificate tracker",
      "certificate renewal log",
      "holiday let safety certificates",
      "gas safety certificate tracker",
      "landlord certificate tracker spreadsheet",
      "short let compliance tracker",
      "EICR renewal reminder",
      "property compliance spreadsheet",
      "holiday let renewal dates",
    ],
    inside: [],
    notes: [],
    howTo: [],
    whoFor: ["Holiday let owners", "Side-hustle hosts", "SA operators", "Property managers", "Co-hosts", "Multi-property hosts"],
    relatedTool: "holiday-let-certificate-reminders",
    alsoTools: ["uk-short-let-compliance-checker"],
    // Shown only once each is published.
    relatedResources: ["uk-safety-checklist", "fire-safety-pack", "maintenance-checklist", "uk-short-let-compliance-checklist"],
    relatedService: "laundry",
    serviceLine: "We track your certificate dates and book the visits",
    sources: [...cards.map((a) => ({ title: `${findCard(a)!.src} (UK Rules Hub: ${findCard(a)!.q})`, url: "" })), ...intervalSources],
    rulesAnchors: cards.map((a) => ({ label: findCard(a)!.q, anchor: a })),
    nationNotes: [],
    faq: [
      {
        q: "What certificates does a holiday let need to keep?",
        a: "It depends on your property and nation. Common records include your gas safety record (if you have gas), fire risk assessment, legionella risk assessment, electrical reports (required for Scotland's licence), insurance, and any licence, registration or certificate your nation requires. Our UK compliance checker shows what applies to your property, and this log keeps track of the dates.",
      },
      {
        q: "How do I keep track of holiday let certificate renewals?",
        a: "Keep one list of every check with the date it was last done and when it's next due, and look at it every month. This free log works out the next due dates, warns you before they're due, and shows the next 12 months. For phone or calendar alerts, import it into our Certificate reminders tool.",
      },
      {
        q: "What should I do if a safety check is overdue?",
        a: "Book it straight away with a qualified professional, and record the new date once it's done. Check whether it affects your insurance, licence or registration conditions, and your bookings. For gas, follow the Rules Hub card on gas safety. Your fire risk assessment should also be reviewed if anything has changed.",
      },
      {
        q: "How long should I keep certificates and records?",
        a: "Keep every certificate at least until the next one replaces it, plus your previous records as the Rules Hub cards and your insurer require. Keep each gas safety record for at least 2 years, record your fire risk assessment findings, and keep guest records for at least 12 months. Our History tab keeps past checks in one place.",
      },
      {
        q: "Can I track several properties in one log?",
        a: "Yes. The log handles up to 5 properties, each with its own nation. The Dashboard shows overdue, due soon and OK counts for each property, the next 10 dates across all of them, and what falls due in each of the next 12 months.",
      },
      {
        q: "Can I get reminders on my phone or calendar?",
        a: "Yes. Use our free Certificate reminders tool. You can enter your dates there, or import them from this log, and download a calendar file with a reminder before each due date. It works with the main calendar apps. Nothing you enter is sent to us.",
      },
    ],
    disclaimer: cl.disclaimer,
    changelog: [],
    /** The site adds "| VA for BnB" (the full title is the brief's: "Holiday Let Certificate Tracker & Renewal Log | VA for BnB"). */
    seoTitle: "Holiday Let Certificate Tracker & Renewal Log",
    seoDescription: "Free certificate and renewal log for UK holiday lets: gas safety, EICR, fire risk assessment, licences and insurance, with due dates. No sign-up.",
    countOverride: null,
    // FAQ 4's wording was confirmed by the owner on publishing (22 Dec 2026); the 2-year gas record rule is on the #gas-safety card.
    verify: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: true,
    templates: null,
    guide: null,
    sheet: cl.sheet,
    pack: null,
  } satisfies ResourceContent,
};
