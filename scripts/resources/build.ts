/**
 * Build a free resource's files: the PDF, the editable versions and the
 * preview images, into resources/<slug>/. Then upload them to the draft
 * record with `npm run resources:apply -- <slug>`.
 *
 *   npm run resources:build -- cleaning-checklist
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsPDF } from "jspdf";
import { chromium } from "@playwright/test";
import { pdfMeasure, renderPdf, type Doc } from "../../src/lib/tools/print-layout";
import { pageSvg } from "../../src/lib/resources/print/svg";
import { pdfPages } from "../../src/lib/resources/fileInfo";
import * as cleaning from "../../src/lib/resources/docs/cleaningChecklist";
import { checklistDocx, checklistXlsx } from "../../src/lib/resources/docs/cleaningChecklistFiles";
import * as safety from "../../src/lib/resources/docs/ukSafetyChecklist";
import { safetyDocx, safetyXlsx } from "../../src/lib/resources/docs/ukSafetyChecklistFiles";
import * as inventory from "../../src/lib/resources/docs/inventoryChecklist";
import { inventoryDocx, inventoryWorkbook } from "../../src/lib/resources/docs/inventoryChecklistFiles";
import * as maintenance from "../../src/lib/resources/docs/maintenanceChecklist";
import { maintenanceDocx, maintenanceWorkbook } from "../../src/lib/resources/docs/maintenanceChecklistFiles";
import * as compliance from "../../src/lib/resources/docs/ukComplianceChecklist";
import { complianceDocx, complianceXlsx } from "../../src/lib/resources/docs/ukComplianceChecklistFiles";
import * as templates from "../../src/lib/resources/docs/guestMessageTemplates";
import { layout as templatesLayout, templatesDocx, templatesTxt } from "../../src/lib/resources/docs/guestMessageTemplatesFiles";
import * as houseRules from "../../src/lib/resources/docs/houseRulesTemplate";
import { houseRulesDocx, houseRulesTxt, layout as houseRulesLayout } from "../../src/lib/resources/docs/houseRulesTemplateFiles";
import * as welcomeBook from "../../src/lib/resources/docs/welcomeBookTemplate";
import { bookletDocx, bookletPreview, layout as welcomeBookLayout, welcomeBookTxt } from "../../src/lib/resources/docs/welcomeBookTemplateFiles";
import * as checkIn from "../../src/lib/resources/docs/checkInCheckOutGuide";
import { layout as checkInLayout, planDocx } from "../../src/lib/resources/docs/checkInCheckOutGuideFiles";
import * as guidebook from "../../src/lib/resources/docs/ukHostGuidebook";
import { launchPlanDocx, layoutWithPages as guidebookLayout } from "../../src/lib/resources/docs/ukHostGuidebookFiles";
import * as financeSheet from "../../src/lib/resources/docs/financeSheet";
import { layout as financeQuickStart } from "../../src/lib/resources/docs/financeSheetFiles";
import * as firePack from "../../src/lib/resources/docs/fireSafetyPack";
import { editables as fireEditables, layouts as fireLayouts, packZip as fireZip } from "../../src/lib/resources/docs/fireSafetyPackFiles";
import * as setupBudget from "../../src/lib/resources/docs/setupBudget";
import * as certificateLog from "../../src/lib/resources/docs/certificateLog";
import { quickStartLayout as certificateLogQuickStart } from "../../src/lib/resources/docs/certificateLogFiles";
import { budgetWorkbook, quickStartLayout as budgetQuickStart } from "../../src/lib/resources/docs/setupBudgetFiles";
import * as photoPrep from "../../src/lib/resources/docs/photoShootPrep";
import { prepDocx, prepXlsx } from "../../src/lib/resources/docs/photoShootPrepFiles";
import * as guestRegister from "../../src/lib/resources/docs/guestRegisterTemplate";
import { layout as guestRegisterLayout, registerDocx, registerXlsx } from "../../src/lib/resources/docs/guestRegisterTemplateFiles";
import * as damageReport from "../../src/lib/resources/docs/damageIncidentReport";
import { layout as damageLayout, logXlsx as damageXlsx, reportDocx as damageDocx } from "../../src/lib/resources/docs/damageIncidentReportFiles";
import * as cleanerPack from "../../src/lib/resources/docs/cleanerOnboardingPack";
import { editables as cleanerEditables, layouts as cleanerLayouts, packZip as cleanerZip } from "../../src/lib/resources/docs/cleanerOnboardingPackFiles";
import * as sopPack from "../../src/lib/resources/docs/sopStarterPack";
import { editables as sopEditables, layouts as sopLayouts, packZip as sopZip } from "../../src/lib/resources/docs/sopStarterPackFiles";
import * as listingAudit from "../../src/lib/resources/docs/listingAudit";
import { auditDocx, auditXlsx } from "../../src/lib/resources/docs/listingAuditFiles";
import * as launchList from "../../src/lib/resources/docs/newListingLaunch";
import { launchDocx, launchXlsx } from "../../src/lib/resources/docs/newListingLaunchFiles";
import * as taxYear from "../../src/lib/resources/docs/taxYearRecords";
import { taxYearDocx, taxYearXlsx } from "../../src/lib/resources/docs/taxYearRecordsFiles";
import * as seasonal from "../../src/lib/resources/docs/seasonalPricing";
import { plannerWorkbook, quickStartLayout as plannerQuickStart } from "../../src/lib/resources/docs/seasonalPricingFiles";
import postgres from "postgres";
import { formatDate, londonToday } from "../../src/lib/tools/figures";

/** Published resource slugs (the guidebook prints addresses only for live resources). */
async function publishedSlugs(): Promise<Set<string>> {
  try {
    process.loadEnvFile();
  } catch {
    // Environment already set.
  }
  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  const rows = await sql<{ slug: string }[]>`select slug from resources where status = 'published'`;
  await sql.end();
  return new Set(rows.map((r) => r.slug));
}

type Built = { slug: string; version: string; title: string; doc: Doc; pages: number; files: Record<string, Uint8Array>; previewPages: number[]; /** Extra preview images drawn from their own layout (e.g. an open booklet). */ extraPreviews?: { file: string; doc: Doc }[]; /** More documents to write review copies of (every page). */ reviewDocs?: { name: string; doc: Doc }[] };

function cleaningChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = cleaning.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: cleaning.title, subject: cleaning.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb cleaning checklist, turnover checklist, holiday let" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${cleaning.slug}-v${cleaning.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: cleaning.slug, version: cleaning.version, title: cleaning.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.pdf`]: bytes, [`${base}.docx`]: checklistDocx(), [`${base}.xlsx`]: checklistXlsx() }, previewPages: [0, 1] };
}

function ukSafetyChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = safety.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: safety.title, subject: safety.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb safety checklist UK, holiday let safety checklist, fire risk assessment" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${safety.slug}-v${safety.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: safety.slug, version: safety.version, title: safety.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.pdf`]: bytes, [`${base}.docx`]: safetyDocx(), [`${base}.xlsx`]: safetyXlsx() }, previewPages: [0, 2] };
}

function inventoryChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = inventory.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: inventory.title, subject: inventory.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb inventory checklist, holiday let inventory list, condition record" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${inventory.slug}-v${inventory.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: inventory.slug, version: inventory.version, title: inventory.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.pdf`]: bytes, [`${base}.docx`]: inventoryDocx(), [`${base}.xlsx`]: inventoryWorkbook() }, previewPages: [0, 3] };
}

function maintenanceChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = maintenance.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: maintenance.title, subject: maintenance.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "holiday let maintenance checklist, Airbnb maintenance schedule, repairs log" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${maintenance.slug}-v${maintenance.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: maintenance.slug, version: maintenance.version, title: maintenance.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.pdf`]: bytes, [`${base}.docx`]: maintenanceDocx(), [`${base}.xlsx`]: maintenanceWorkbook() }, previewPages: [0, 1] };
}

function ukComplianceChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = compliance.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: compliance.title, subject: compliance.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb compliance checklist UK, short-term let regulations UK, holiday let compliance" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${compliance.slug}-v${compliance.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: compliance.slug, version: compliance.version, title: compliance.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.pdf`]: bytes, [`${base}.docx`]: complianceDocx(), [`${base}.xlsx`]: complianceXlsx() }, previewPages: [0, 1] };
}

function guestMessageTemplates(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = templatesLayout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: templates.title, subject: templates.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb message templates, guest message templates, check-in message" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${templates.slug}-v${templates.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  // Previews: page 1 and the check-in instructions page (message 6).
  const m6 = doc.pages.findIndex((p) => p.items.some((i) => i.k === "text" && i.text === "MESSAGE 6 OF 10"));
  return { slug: templates.slug, version: templates.version, title: templates.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.docx`]: templatesDocx(), [`${base}.txt`]: templatesTxt(), [`${base}.pdf`]: bytes }, previewPages: [0, m6] };
}

function houseRulesTemplate(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = houseRulesLayout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: houseRules.title, subject: houseRules.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb house rules template, house rules sign, holiday let house rules" });
  pdf.setLanguage("en-GB");
  const base = `vaforbnb-${houseRules.slug}-v${houseRules.version.replace(".", "-")}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: houseRules.slug, version: houseRules.version, title: houseRules.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`${base}.docx`]: houseRulesDocx(), [`${base}.txt`]: houseRulesTxt(), [`${base}.pdf`]: bytes }, previewPages: [4, 1] };
}

function welcomeBookTemplate(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const measure = pdfMeasure(pdf);
  const doc = welcomeBookLayout(measure);
  renderPdf(pdf, doc);
  pdf.setProperties({ title: welcomeBook.title, subject: welcomeBook.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb welcome book template, holiday let welcome book, house manual" });
  pdf.setLanguage("en-GB");
  const v = welcomeBook.version.replace(".", "-");
  const base = `vaforbnb-${welcomeBook.slug}`;
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return {
    slug: welcomeBook.slug,
    version: welcomeBook.version,
    title: welcomeBook.title,
    doc,
    pages: pdfPages(bytes) ?? 0,
    files: { [`${base}-a5-v${v}.docx`]: bookletDocx("A5"), [`${base}-a4-v${v}.docx`]: bookletDocx("A4"), [`${base}-v${v}.txt`]: welcomeBookTxt(), [`${base}-v${v}.pdf`]: bytes },
    previewPages: [0, 5],
    extraPreviews: [{ file: "preview-booklet.png", doc: bookletPreview(measure) }],
  };
}

function checkInCheckOutGuide(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = checkInLayout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: checkIn.title, subject: checkIn.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb check-in instructions, Airbnb check-out instructions, self check-in" });
  pdf.setLanguage("en-GB");
  const v = checkIn.version.replace(".", "-");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: checkIn.slug, version: checkIn.version, title: checkIn.title, doc, pages: pdfPages(bytes) ?? 0, files: { [`vaforbnb-${checkIn.slug}-v${v}.pdf`]: bytes, [`vaforbnb-check-in-check-out-plan-v${v}.docx`]: planDocx() }, previewPages: [0, 1] };
}

async function ukHostGuidebook(): Promise<Built> {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const published = await publishedSlugs();
  const { doc } = guidebookLayout(pdfMeasure(pdf), { published, updated: formatDate(londonToday()) });
  renderPdf(pdf, doc);
  pdf.setProperties({ title: guidebook.title, subject: guidebook.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb host guide UK, how to start an Airbnb in the UK, holiday let guide" });
  pdf.setLanguage("en-GB");
  const v = guidebook.version.replace(".", "-");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  const ch4 = doc.pages.findIndex((p) => p.items.some((i) => i.k === "text" && i.text === "CHAPTER 4"));
  return { slug: guidebook.slug, version: guidebook.version, title: "UK host guidebook", doc, pages: pdfPages(bytes) ?? 0, files: { [`vaforbnb-${guidebook.slug}-v${v}.pdf`]: bytes, [`vaforbnb-uk-host-launch-plan-v${v}.docx`]: launchPlanDocx() }, previewPages: [0, 1, ch4] };
}

/** The workbook is the supplied file (published unchanged); only the PDF quick start is built. Tab screenshots: scripts/resources/sheet-shots/run.sh. */
function monthlyFinanceSheet(): Built {
  const dir = join("resources", financeSheet.slug);
  for (const f of [financeSheet.workbookFile, ...financeSheet.tabs.map((t) => t.image)]) if (!existsSync(join(dir, f))) throw new Error(`Missing ${join(dir, f)}: the workbook and its tab screenshots aren't built here.`);
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = financeQuickStart(pdfMeasure(pdf), formatDate(londonToday()));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: `${financeSheet.title}: quick start`, subject: "Track income, costs and profit for up to 5 UK short lets", author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb spreadsheet template, Airbnb income and expense tracker, holiday let accounts spreadsheet" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: financeSheet.slug, version: financeSheet.version, title: financeSheet.title, doc, pages: pdfPages(bytes) ?? 0, files: { [financeSheet.quickStartFile]: bytes }, previewPages: [0] };
}

/** The certificate log: the workbook is the supplied file (published unchanged); only the PDF quick start is built. Tab screenshots: scripts/resources/sheet-shots/run.sh. */
function certificateAndRenewalLog(): Built {
  const dir = join("resources", certificateLog.slug);
  for (const f of [certificateLog.workbookFile, ...certificateLog.tabs.map((t) => t.image)]) if (!existsSync(join(dir, f))) throw new Error(`Missing ${join(dir, f)}: the workbook and its tab screenshots aren't here.`);
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = certificateLogQuickStart(pdfMeasure(pdf), formatDate(londonToday()));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: `${certificateLog.title}: quick start`, subject: "Every check, certificate and renewal for up to 5 UK short lets", author: "VA for BnB", creator: "VA for BnB", keywords: "holiday let certificate tracker, certificate renewal log, holiday let safety certificates" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: certificateLog.slug, version: certificateLog.quickStartVersion, title: certificateLog.title, doc, pages: pdfPages(bytes) ?? 0, files: { [certificateLog.quickStartFile]: bytes }, previewPages: [0] };
}

/** The fire safety pack: six items (PDF + Word/Excel), Start here, README, and the "Download all" zip. */
function fireSafetyPack(): Built {
  const updated = formatDate(londonToday());
  const render = (doc: Doc, title: string) => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    pdf.setProperties({ title, author: "VA for BnB", creator: "VA for BnB", keywords: "holiday let fire risk assessment template, fire action notice, fire safety log book" });
    pdf.setLanguage("en-GB");
    return new Uint8Array(pdf.output("arraybuffer"));
  };
  const L = fireLayouts(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), updated);
  const startHere = render(L.startHere, `${firePack.title}: start here`);
  const pdfs = L.items.map((d, n) => render(d, firePack.items[n].title));
  const eds = fireEditables();
  const files: Record<string, Uint8Array> = { [firePack.zipFile]: fireZip({ startHere, pdfs, editables: eds }, updated) };
  firePack.items.forEach((it, n) => {
    files[firePack.fileName(it, "pdf")] = pdfs[n];
    files[firePack.fileName(it, it.editable)] = eds[n];
  });
  return {
    slug: firePack.slug,
    version: firePack.version,
    title: firePack.title,
    doc: L.startHere,
    pages: pdfPages(startHere) ?? 0,
    files,
    previewPages: [],
    extraPreviews: [
      { file: "preview-notice.png", doc: L.items[1] },
      { file: "preview-risk-assessment.png", doc: L.items[0] },
      { file: "preview-log-book.png", doc: L.items[3] },
    ],
    reviewDocs: L.items.map((doc, n) => ({ name: firePack.items[n].base, doc })),
  };
}

/** The set-up budget: the workbook and its 1-page quick start. Tab screenshots: scripts/resources/sheet-shots/run.sh (after this build). */
function setupAndFurnishingBudget(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = budgetQuickStart(pdfMeasure(pdf), formatDate(londonToday()));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: `${setupBudget.title}: quick start`, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb setup budget, Airbnb furnishing checklist, holiday let furnishing budget" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: setupBudget.slug, version: setupBudget.version, title: setupBudget.title, doc, pages: pdfPages(bytes) ?? 0, files: { [setupBudget.workbookFile]: budgetWorkbook(), [setupBudget.quickStartFile]: bytes }, previewPages: [0] };
}

function seasonalPricingPlanner(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = plannerQuickStart(pdfMeasure(pdf), formatDate(londonToday()));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: `${seasonal.title}: quick start`, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb seasonal pricing, Airbnb pricing calendar, holiday let pricing spreadsheet" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: seasonal.slug, version: seasonal.version, title: seasonal.title, doc, pages: pdfPages(bytes) ?? 0, files: { [seasonal.workbookFile]: plannerWorkbook(), [seasonal.quickStartFile]: bytes }, previewPages: [0] };
}

function photoShootPrepChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = photoPrep.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: photoPrep.title, subject: photoPrep.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb photo checklist, Airbnb photography tips, holiday let photos" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: photoPrep.slug, version: photoPrep.version, title: photoPrep.title, doc, pages: pdfPages(bytes) ?? 0, files: { [photoPrep.files.pdf]: bytes, [photoPrep.files.docx]: prepDocx(), [photoPrep.files.xlsx]: prepXlsx() }, previewPages: [0, 1] };
}

function listingAuditChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = listingAudit.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: listingAudit.title, subject: listingAudit.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb listing audit, Airbnb listing checklist, Airbnb AI search" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: listingAudit.slug, version: listingAudit.version, title: listingAudit.title, doc, pages: pdfPages(bytes) ?? 0, files: { [listingAudit.files.pdf]: bytes, [listingAudit.files.docx]: auditDocx(), [listingAudit.files.xlsx]: auditXlsx() }, previewPages: [0, 1, 2] };
}

function newListingLaunchChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = launchList.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: launchList.title, subject: launchList.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb launch checklist, new Airbnb listing checklist, holiday let launch" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: launchList.slug, version: launchList.version, title: launchList.title, doc, pages: pdfPages(bytes) ?? 0, files: { [launchList.files.pdf]: bytes, [launchList.files.docx]: launchDocx(), [launchList.files.xlsx]: launchXlsx() }, previewPages: [0, 1] };
}

function guestRegisterTemplate(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = guestRegisterLayout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: guestRegister.title, subject: guestRegister.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "guest register template, holiday let guest register, Immigration (Hotel Records) Order 1972" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: guestRegister.slug, version: guestRegister.version, title: guestRegister.title, doc, pages: pdfPages(bytes) ?? 0, files: { [guestRegister.files.pdf]: bytes, [guestRegister.files.docx]: registerDocx(), [guestRegister.files.xlsx]: registerXlsx() }, previewPages: [1, 2, 0] };
}

function damageIncidentReport(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = damageLayout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: damageReport.title, subject: damageReport.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb damage report form, holiday let incident report, short let damage claim" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: damageReport.slug, version: damageReport.version, title: damageReport.title, doc, pages: pdfPages(bytes) ?? 0, files: { [damageReport.files.pdf]: bytes, [damageReport.files.docx]: damageDocx(), [damageReport.files.xlsx]: damageXlsx() }, previewPages: [0, 1, 2] };
}

/** The cleaner onboarding pack: six items (PDF + Word/Excel), Start here, README, and the "Download all" zip. */
function cleanerOnboardingPack(): Built {
  const updated = formatDate(londonToday());
  const render = (doc: Doc, title: string) => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    pdf.setProperties({ title, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb cleaner onboarding, cleaner checklist, holiday let cleaner agreement" });
    pdf.setLanguage("en-GB");
    return new Uint8Array(pdf.output("arraybuffer"));
  };
  const L = cleanerLayouts(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), updated);
  const startHere = render(L.startHere, `${cleanerPack.title}: start here`);
  const pdfs = L.items.map((d, n) => render(d, cleanerPack.items[n].title));
  const eds = cleanerEditables();
  const files: Record<string, Uint8Array> = { [cleanerPack.zipFile]: cleanerZip({ startHere, pdfs, editables: eds }, updated) };
  cleanerPack.items.forEach((it, n) => {
    files[cleanerPack.fileName(it, "pdf")] = pdfs[n];
    files[cleanerPack.fileName(it, it.editable)] = eds[n];
  });
  return {
    slug: cleanerPack.slug,
    version: cleanerPack.version,
    title: cleanerPack.title,
    doc: L.startHere,
    pages: pdfPages(startHere) ?? 0,
    files,
    previewPages: [],
    extraPreviews: [
      { file: "preview-property-brief.png", doc: L.items[0] },
      { file: "preview-sign-off.png", doc: L.items[2] },
      { file: "preview-report-card.png", doc: L.items[4] },
      { file: "preview-start-here.png", doc: L.startHere },
    ],
    reviewDocs: L.items.map((doc, n) => ({ name: cleanerPack.items[n].base, doc })),
  };
}

/** The SOP starter pack: seven items (PDF + Word/Excel), Start here, README, and the "Download all" zip. */
function sopStarterPack(): Built {
  const updated = formatDate(londonToday());
  const render = (doc: Doc, title: string) => {
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    renderPdf(pdf, doc);
    pdf.setProperties({ title, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb SOP template, short let standard operating procedures, holiday let SOPs" });
    pdf.setLanguage("en-GB");
    return new Uint8Array(pdf.output("arraybuffer"));
  };
  const L = sopLayouts(pdfMeasure(new jsPDF({ unit: "pt", format: "a4" })), updated);
  const startHere = render(L.startHere, `${sopPack.title}: start here`);
  const pdfs = L.items.map((d, n) => render(d, sopPack.items[n].title));
  const eds = sopEditables();
  const files: Record<string, Uint8Array> = { [sopPack.zipFile]: sopZip({ startHere, pdfs, editables: eds }, updated) };
  sopPack.items.forEach((it, n) => {
    files[sopPack.fileName(it, "pdf")] = pdfs[n];
    files[sopPack.fileName(it, it.editable)] = eds[n];
  });
  return {
    slug: sopPack.slug,
    version: sopPack.version,
    title: sopPack.title,
    doc: L.startHere,
    pages: pdfPages(startHere) ?? 0,
    files,
    previewPages: [],
    extraPreviews: [
      { file: "preview-turnover-sop.png", doc: L.items[4] },
      { file: "preview-guest-issue-sop.png", doc: L.items[3] },
      { file: "preview-sop-template.png", doc: L.items[0] },
      { file: "preview-start-here.png", doc: L.startHere },
    ],
    reviewDocs: L.items.map((doc, n) => ({ name: sopPack.items[n].base, doc })),
  };
}

function taxYearRecordsChecklist(): Built {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const doc = taxYear.layout(pdfMeasure(pdf));
  renderPdf(pdf, doc);
  pdf.setProperties({ title: taxYear.title, subject: taxYear.subtitle, author: "VA for BnB", creator: "VA for BnB", keywords: "Airbnb tax records UK, holiday let tax checklist, Airbnb record keeping" });
  pdf.setLanguage("en-GB");
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return { slug: taxYear.slug, version: taxYear.version, title: taxYear.title, doc, pages: pdfPages(bytes) ?? 0, files: { [taxYear.files.pdf]: bytes, [taxYear.files.docx]: taxYearDocx(), [taxYear.files.xlsx]: taxYearXlsx() }, previewPages: [0, 1] };
}

const builders: Record<string, () => Built | Promise<Built>> = { "cleaning-checklist": cleaningChecklist, "uk-safety-checklist": ukSafetyChecklist, "inventory-checklist": inventoryChecklist, "maintenance-checklist": maintenanceChecklist, "uk-short-let-compliance-checklist": ukComplianceChecklist, "guest-message-templates": guestMessageTemplates, "house-rules-template": houseRulesTemplate, "welcome-book-template": welcomeBookTemplate, "check-in-check-out-guide": checkInCheckOutGuide, "uk-host-guidebook": ukHostGuidebook, "short-let-finance-sheet": monthlyFinanceSheet, "fire-safety-pack": fireSafetyPack, "setup-and-furnishing-budget": setupAndFurnishingBudget, "photo-shoot-prep-checklist": photoShootPrepChecklist, "certificate-and-renewal-log": certificateAndRenewalLog, "guest-register-template-printable": guestRegisterTemplate, "damage-incident-report": damageIncidentReport, "cleaner-onboarding-pack": cleanerOnboardingPack, "sop-starter-pack": sopStarterPack, "listing-audit-checklist": listingAuditChecklist, "new-listing-launch-checklist": newListingLaunchChecklist, "seasonal-pricing-planner": seasonalPricingPlanner, "tax-year-records-checklist": taxYearRecordsChecklist };

async function main() {
  const slug = process.argv[2];
  const build = builders[slug];
  if (!build) throw new Error(`Unknown resource “${slug}”. Known: ${Object.keys(builders).join(", ")}`);
  const b = await build();
  const dir = join("resources", slug);
  mkdirSync(dir, { recursive: true });
  for (const [name, data] of Object.entries(b.files)) writeFileSync(join(dir, name), data);
  // Previews: 1240 px wide (A4 at 150 dpi). The review copy of every page goes to review/ (not uploaded).
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
  mkdirSync(join(dir, "review"), { recursive: true });
  for (let i = 0; i < b.doc.pages.length; i++) {
    await page.setContent(`<html><body style="margin:0">${pageSvg(b.doc, i, 1240)}</body></html>`);
    const png = await page.locator("svg").screenshot({ type: "png" });
    writeFileSync(join(dir, "review", `page-${i + 1}.png`), png);
    if (b.previewPages.includes(i)) writeFileSync(join(dir, `preview-page-${i + 1}.png`), png);
  }
  for (const r of b.reviewDocs ?? []) {
    for (let i = 0; i < r.doc.pages.length; i++) {
      await page.setViewportSize({ width: 1240, height: Math.round((1240 * r.doc.size.h) / r.doc.size.w) });
      await page.setContent(`<html><body style="margin:0">${pageSvg(r.doc, i, 1240)}</body></html>`);
      writeFileSync(join(dir, "review", `${r.name}-${i + 1}.png`), await page.locator("svg").screenshot({ type: "png" }));
    }
  }
  for (const x of b.extraPreviews ?? []) {
    const wpx = 1240;
    await page.setViewportSize({ width: wpx, height: Math.round((wpx * x.doc.size.h) / x.doc.size.w) });
    await page.setContent(`<html><body style="margin:0">${pageSvg(x.doc, 0, wpx)}</body></html>`);
    writeFileSync(join(dir, x.file), await page.locator("svg").screenshot({ type: "png" }));
  }
  await browser.close();
  console.log(`Built ${b.title} v${b.version}: ${b.pages} PDF pages; ${Object.keys(b.files).join(", ")}; previews of pages ${b.previewPages.map((p) => p + 1).join(", ")} → ${dir}/`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
