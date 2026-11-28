/**
 * Resource 5, the UK compliance checklist for short lets. Every line matches a
 * UK Rules Hub card (its anchor is printed as the "Rules Hub code"), with the
 * Rules Hub's wording, status, dates and figures. Statuses use the compliance
 * checker's words: MUST DO, CHECK YOUR CONTRACT, COMING, IF IT APPLIES, ADVISED.
 * 4 pages, A4 portrait.
 */
import QRCode from "qrcode";
import { timeline } from "@/app/(pages)/uk-short-let-rules/content";
import { figuresSeed } from "@/data/figures.seed";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { formatDate } from "@/lib/tools/figures";
import { C, M, Sheet, T, W } from "../print/template";

export const slug = "uk-short-let-compliance-checklist";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const navy: RGB = [20, 33, 43];

/** The Rules Hub "last checked" date the files are built against (the apply script checks it matches the database). */
export const rulesCheckedISO = String(figuresSeed.find((f) => f.key === "rulesLastChecked")!.value);
export const rulesChecked = formatDate(rulesCheckedISO);

export const title = "UK compliance checklist for short lets";
export const subtitle = "Airbnb, holiday lets and serviced accommodation in England, Scotland, Wales and Northern Ireland";
export const fields = ["Property", "Postcode", "Council", "Checked by", "Date"];
export const nations = ["England", "London", "Scotland", "Wales", "Northern Ireland"];
export const codeNote = "Codes like #gas-safety match a card on vaforbnb.co.uk/uk-short-let-rules, with the official source.";
export const warning = "Rules change. If this sheet is more than 3 months old, download the latest version or check the Rules Hub.";

export type StatusKind = "must" | "contract" | "coming" | "applies" | "advised";
export const statusText: Record<StatusKind, string> = { must: "MUST DO", contract: "CHECK YOUR CONTRACT", coming: "COMING", applies: "IF IT APPLIES", advised: "ADVISED" };
export type Line = { text: string; status: StatusKind; note?: string; codes: string[] };
export type Sec = { title: string; nation: string; items: Line[]; tip?: string };

const l = (text: string, status: StatusKind, codes: string[], note?: string): Line => ({ text, status, codes, ...(note ? { note } : {}) });

export const everyHost: Sec = {
  title: "Every UK host",
  nation: "All UK",
  items: [
    l("Written fire risk assessment, acted on and reviewed", "must", ["fire-risk-assessment"]),
    l("Gas safety check by a Gas Safe registered engineer every 12 months", "applies", ["gas-safety"], "if you have gas"),
    l("Sofas, mattresses and upholstered furniture carry fire safety labels", "must", ["furniture-fire-safety"]),
    l("Legionella risk assessment in place", "must", ["legionella"]),
    // No #smoke-co-alarms card exists: alarms are covered on the fire risk assessment card.
    l("Smoke and carbon monoxide alarms as your fire risk assessment and nation require", "must", ["fire-risk-assessment"]),
    l("Electrical safety (EICR and appliance testing)", "advised", ["electrical-safety"], "MUST DO in Scotland"),
    // Rules Hub: a register for every guest aged 16 or over; passport details for non-British, Irish or Commonwealth guests.
    l("Guest register for every guest aged 16 or over, with passport details for guests who aren’t British, Irish or Commonwealth citizens", "must", ["guest-register"]),
    l("Assistance dogs welcomed, even if you don’t allow pets", "must", ["assistance-dogs"]),
    l("Prices shown with all compulsory fees included (no fees added later)", "must", ["all-in-pricing"]),
    l("Insurance that covers paying guests", "advised", ["insurance"], "MUST DO in Scotland"),
  ],
  tip: "Full safety detail: see our UK safety checklist.",
};

export const nationIntro = "Now work through the section for your nation.";

export const england: Sec = {
  title: "England",
  nation: "England",
  items: [
    l("Check with your council whether you need planning permission", "must", ["planning-permission"], "decided locally"),
    l("London only: no more than 90 nights in a calendar year for an entire home without planning permission, across all platforms and direct bookings", "must", ["london-90-nights"]),
    l("National short-let register", "coming", ["england-register"], "expected by March 2027"),
    l("Rent-to-rent: check what the Renters’ Rights Act means for your agreement", "applies", ["renters-rights-act"]),
    // #right-to-rent opens the landlord-consent card, which is about long stays becoming tenancies (no Right to Rent checks wording).
    l("Long stays: a guest using the property as their main home can create a tenancy in law", "applies", ["right-to-rent"]),
  ],
};

export const scotland: Sec = {
  title: "Scotland",
  nation: "Scotland",
  items: [
    l("Short-term let licence from your council before taking bookings", "must", ["scotland-licence"]),
    l("Licence number shown on every listing and advert", "must", ["scotland-licence-number"]),
    l("Control areas (for example all of Edinburgh): planning permission for a secondary letting", "must", ["scotland-control-areas"], "if in a control area"),
    l("Licence conditions met, including electrical checks and insurance", "must", ["scotland-licence"]),
  ],
};

export const wales: Sec = {
  title: "Wales",
  nation: "Wales",
  items: [
    l("Register with the Welsh Revenue Authority (free)", "must", ["wales-register"], "by 31 March 2027"),
    l("Check planning with your council (some councils use local controls)", "must", ["planning-permission"], "decided locally"),
    l("Visitor levy, where your council charges one", "coming", ["visitor-levy"], "Cardiff from 1 April 2027"),
  ],
};

export const ni: Sec = {
  title: "Northern Ireland",
  nation: "Northern Ireland",
  items: [l("Tourism NI certificate before you offer the property", "must", ["ni-certificate"]), l("Check planning with your council", "must", ["planning-permission"], "decided locally")],
};

export const contracts: Sec = {
  title: "Contracts and consents",
  nation: "All UK",
  items: [
    l("Mortgage lender’s written consent, or a holiday-let mortgage", "contract", ["mortgage-consent"]),
    l("Lease allows short lets (leasehold flats)", "contract", ["lease-covenants"]),
    l("Owner’s written consent (rent-to-rent or managed property)", "contract", ["landlord-consent"]),
    l("Insurer told about short-term letting", "contract", ["insurance"]),
  ],
};

export const running: Sec = {
  title: "Running the business",
  nation: "All UK",
  items: [
    // Rules Hub: the 14-day cooling-off period doesn't apply; the policy must be clear, fair and shown before the guest pays.
    l("Clear, fair cancellation policy shown before the guest pays (the 14-day cooling-off period doesn’t apply)", "must", ["cancellation-policy"]),
    // Rules Hub card: Airbnb rule (not law) plus data protection law for cameras that film beyond the property.
    l("Cameras: no indoor cameras (Airbnb rule); outdoor and doorbell cameras disclosed in your listing; data protection law applies if they film beyond your property", "applies", ["cameras"], "if you have cameras"),
    l("Commercial waste collection arranged (not household bins)", "must", ["commercial-waste"], "England and Wales"),
    l("TV licence for guest TVs", "applies", ["tv-licence"]),
    l("Food business registration, at least 28 days before you start", "applies", ["food-business"], "if you serve food"),
  ],
};

export const money: Sec = {
  title: "Money and tax",
  nation: "All UK",
  items: [
    l("Business rates or council tax: check whether your property qualifies", "must", ["business-rates-england", "business-rates-scotland", "business-rates-wales"]),
    l("Second-home council tax premium (if it doesn’t qualify for business rates)", "applies", ["second-homes-premium"]),
    l("Short-let income declared to HMRC (the furnished holiday lettings regime ended on 6 April 2025)", "must", ["fhl-abolished"]),
    l("Higher property income tax rates", "coming", ["property-income-tax"], "6 April 2027"),
    l("Making Tax Digital for Income Tax, if your qualifying income is over the threshold", "applies", ["making-tax-digital"]),
    l("VAT registration if your VAT-taxable turnover goes over the threshold", "applies", ["vat"]),
    l("Visitor levy collected and paid, where your area charges one", "applies", ["visitor-levy"]),
  ],
};

export const sections = [everyHost, england, scotland, wales, ni, contracts, running, money];
export const allLines = () => sections.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title, nation: s.nation })));
export const allCodes = () => [...new Set(allLines().flatMap((i) => i.codes))];

/** Rules Hub "What's changing" rows that are still in the future (dated rows only). */
export const futureTimeline = () => timeline.filter((t) => !t.live && !/to be confirmed/i.test(t.d));

export const actionColumns = ["What’s missing", "Code", "Who will do it", "By when", "Done (date)"];
export const keyDatesColumns = ["Item", "Last done or approved", "Next due or renewal", "Reference or number"];
export const keyDatesRows = ["Fire risk assessment review", "Gas safety check", "EICR", "Legionella risk assessment review", "Insurance renewal", "Scotland licence renewal", "Wales registration", "Tourism NI certificate", "Other: ______"];
export const signOffFields = ["Checked by", "Signature", "Date", "Next full review due"];
export const checkerUrl = `https://www.${site}/free-tools/uk-short-let-compliance-checker`;
export const makeItYours = { title: "Make it yours", text: `Get an answer for your exact property in 2 minutes: ${site}/free-tools/uk-short-let-compliance-checker` };
export const disclaimer = `General information for UK short-let hosts, not legal or tax advice. Rules change, and councils can add their own conditions. Check with your council, a solicitor or an accountant before making decisions. Rules last checked: ${rulesChecked}.`;
export const sourcesLine = `Rules last checked: ${rulesChecked}. Full sources: ${site}/uk-short-let-rules`;

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/* ---- Layout ------------------------------------------------------------------------- */

const SIZE = 9.2;
const LH = 10.8;
const TEXT_X = 16;
const STATUS_X = 262;
const CODE_X = 380;
const DONE_X = 470;
const GREY: RGB = [150, 158, 165];
const CORAL: RGB = [240, 89, 90];

/** A status badge; returns its width. MUST DO filled navy; CHECK YOUR CONTRACT navy outline; COMING coral outline; IF IT APPLIES grey outline; ADVISED grey outline, italic. */
export function statusBadge(s: Sheet, measure: Measure, kind: StatusKind, x: number, y: number): number {
  const size = 6.3;
  const text = statusText[kind];
  const style = kind === "advised" ? "bolditalic" : "bold";
  const w = measure.width(text, "helvetica", style, size) + 7;
  const h = size + 4.6;
  if (kind === "must") s.add({ k: "rect", x, y, w, h, fill: navy, r: 2 });
  else s.add({ k: "rect", x, y, w, h, stroke: kind === "contract" ? navy : kind === "coming" ? CORAL : GREY, lineWidth: kind === "coming" || kind === "contract" ? 1 : 0.7, r: 2 });
  s.add({ k: "text", x: x + 3.5, y: y + size + 1.5, text, font: "helvetica", style, size, color: kind === "must" ? C.white : kind === "applies" || kind === "advised" ? C.muted : navy });
  return w;
}

/** The 4 pages; throws if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Stay legal", accent: navy, version, site, footerNote: `Rules last checked: ${rulesChecked}` });
  const x = M.x;

  const head = (y: number, t: string, sub?: string) => {
    s.add({ k: "rect", x, y: y + 2, w: 3.5, h: 12, fill: navy, r: 1 });
    s.add({ k: "text", x: x + 9, y: y + 12.5, text: t, font: "helvetica", style: "bold", size: T.h, color: C.ink });
    if (sub) s.add({ k: "text", x: x + 9 + measure.width(t, "helvetica", "bold", T.h) + 8, y: y + 12, text: sub, font: "helvetica", style: "normal", size: T.small, color: C.muted });
    for (const [label, cx] of [["Status", STATUS_X], ["Rules Hub code", CODE_X], ["Done or date", DONE_X]] as const) s.add({ k: "text", x: x + cx, y: y + 12, text: label, font: "helvetica", style: "bold", size: T.tiny, color: C.muted });
    return y + 17;
  };
  const row = (y: number, it: Line) => {
    const lines = measure.lines(it.text, "helvetica", "normal", SIZE, STATUS_X - TEXT_X - 8);
    const noteLines = it.note ? measure.lines(it.note, "helvetica", it.status === "advised" ? "normal" : "normal", T.tiny, CODE_X - STATUS_X - 6) : [];
    const codeLines = it.codes.flatMap((c) => measure.lines(`#${c}`, "helvetica", "normal", T.tiny + 0.3, DONE_X - CODE_X - 6));
    const h = Math.max(15, lines.length * LH + 4, 13 + noteLines.length * 8.2 + 3, codeLines.length * 8.6 + 6);
    s.box(x, y + 2.2, 10);
    lines.forEach((t, i) => s.add({ k: "text", x: x + TEXT_X, y: y + 10 + i * LH, text: t, font: "helvetica", style: "normal", size: SIZE, color: C.ink }));
    statusBadge(s, measure, it.status, x + STATUS_X, y + 2);
    noteLines.forEach((t, i) => s.add({ k: "text", x: x + STATUS_X, y: y + 18.5 + i * 8.2, text: t, font: "helvetica", style: "normal", size: T.tiny, color: C.muted }));
    codeLines.forEach((t, i) => s.add({ k: "text", x: x + CODE_X, y: y + 9.5 + i * 8.6, text: t, font: "helvetica", style: "normal", size: T.tiny + 0.3, color: C.body }));
    s.add({ k: "line", x1: x + DONE_X, y1: y + h - 3.5, x2: x + W, y2: y + h - 3.5, color: C.line, width: 0.6 });
    s.add({ k: "line", x1: x + TEXT_X, y1: y + h, x2: x + DONE_X - 6, y2: y + h, color: C.hair, width: 0.45 });
    return y + h;
  };
  const section = (y: number, sec: Sec) => {
    let yy = head(y, sec.title);
    for (const it of sec.items) yy = row(yy, it);
    if (sec.tip) yy = s.text(x + TEXT_X, yy + 2, W - TEXT_X, sec.tip, { size: T.small, color: C.body });
    return yy + 8;
  };

  /* Page 1 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title - 1, text: title, font: "helvetica", style: "bold", size: T.title - 1, color: C.ink });
  y += T.title + 4;
  y = s.text(x, y, W, subtitle, { size: T.sub - 1, color: C.body });
  y += 6;
  const fw = [0.28, 0.14, 0.2, 0.2, 0.18].map((f) => f * (W - 4 * 10));
  let fx = x;
  fields.forEach((f, i) => {
    s.field(fx, y, fw[i], f, 1, 12);
    fx += fw[i] + 10;
  });
  y += 32;
  s.add({ k: "text", x, y: y + 9, text: "Nation (tick one):", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  let nx = x + measure.width("Nation (tick one):", "helvetica", "bold", T.small + 0.5) + 10;
  for (const n of nations) {
    s.box(nx, y + 0.5, 10);
    s.add({ k: "text", x: nx + 14, y: y + 9, text: n, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.ink });
    nx += 14 + measure.width(n, "helvetica", "normal", T.small + 0.5) + 16;
  }
  y += 20;
  // Key box: one status per row, then the codes note and the rules date.
  const kinds: StatusKind[] = ["must", "contract", "coming", "applies", "advised"];
  const meaning: Record<StatusKind, string> = { must: "law now", contract: "depends on your mortgage, lease or agreement", coming: "announced, not in force yet (with its date)", applies: "only for some properties, for example if you have gas or serve food", advised: "strongly recommended, not a legal requirement" };
  const kh = 8 + kinds.length * 12.5 + 26;
  s.add({ k: "rect", x, y, w: W, h: kh, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 14, text: "Status:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  kinds.forEach((k, i) => {
    const ky = y + 6 + i * 12.5;
    statusBadge(s, measure, k, x + 52, ky);
    s.add({ k: "text", x: x + 52 + 108, y: ky + 8, text: `= ${meaning[k]}`, font: "helvetica", style: "normal", size: T.tiny + 0.6, color: C.ink });
  });
  const ny = y + 8 + kinds.length * 12.5;
  s.add({ k: "text", x: x + 10, y: ny + 8, text: codeNote, font: "helvetica", style: "normal", size: T.tiny + 0.6, color: C.ink });
  s.add({ k: "text", x: x + 10, y: ny + 20, text: `Rules last checked: ${rulesChecked}`, font: "helvetica", style: "bold", size: T.small, color: C.ink });
  y += kh + 6;
  const wl = measure.lines(warning, "helvetica", "bold", T.small + 0.5, W - 20);
  const wh = wl.length * 11 + 8;
  s.add({ k: "rect", x, y, w: W, h: wh, stroke: CORAL, lineWidth: 1.4, r: 5 });
  s.text(x + 10, y + 2, W - 20, warning, { size: T.small + 0.5, bold: true });
  y += wh + 10;
  y = section(y, everyHost);
  s.check(y - 8, "Page 1");

  /* Page 2 */
  y = s.newPage();
  y = s.text(x, y - 4, W, nationIntro, { size: T.body, bold: true, color: C.body }) + 6;
  for (const sec of [england, scotland, wales, ni]) y = section(y, sec);
  s.check(y - 8, "Page 2");

  /* Page 3 */
  y = s.newPage();
  for (const sec of [contracts, running, money]) y = section(y, sec);
  s.check(y - 8, "Page 3");

  /* Page 4 */
  y = s.newPage();
  const tbl = { size: 7.8, minRow: 12, pad: 2.6 };
  y = s.heading(x, y, W, { title: "What’s changing" });
  y = s.table(x, y, [96, W - 96 - 110, 110], ["When", "What changes", "Where"], futureTimeline().map((t) => [t.d, t.t, t.w]), { ...tbl, size: 7.8 });
  y = s.text(x, y - 7, W, `Full, current timeline: ${site}/uk-short-let-rules`, { size: T.tiny + 0.5, color: C.body }) + 4;
  y = s.heading(x, y, W, { title: "Action plan" });
  y = s.table(x, y, [W - 330, 84, 96, 74, 76], actionColumns, Array.from({ length: 8 }, () => ["", "", "", "", ""]), { ...tbl, writeIn: [0, 1, 2, 3, 4] });
  y = s.heading(x, y - 4, W, { title: "Key dates" });
  y = s.table(x, y, [W - 330, 110, 110, 110], keyDatesColumns, keyDatesRows.map((r) => [r, "", "", ""]), { ...tbl, writeIn: [1, 2, 3] });
  y = s.heading(x, y - 4, W, { title: "Sign-off" });
  const sw = (W - 30) / 4;
  let ys = y - 6;
  signOffFields.forEach((f, i) => (ys = Math.max(ys, s.field(x + i * (sw + 10), y - 6, sw, f, 1, 12))));
  y = ys + 2;
  const ph = 40;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [232, 238, 243], r: 8 });
  s.add({ k: "rect", x: x + 4, y: y + 3, w: 34, h: 34, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 6, y: y + 5, size: 30, modules: qrModules(checkerUrl), color: C.ink });
  s.add({ k: "text", x: x + 46, y: y + 15, text: makeItYours.title, font: "helvetica", style: "bold", size: T.h - 1, color: C.ink });
  s.text(x + 46, y + 18, W - 54, makeItYours.text, { size: T.small + 0.5 });
  y += ph + 5;
  y = s.text(x, y, W, disclaimer, { size: T.tiny + 0.4, color: C.muted });
  y = s.text(x, y + 1, W, sourcesLine, { size: T.tiny + 0.4, color: C.muted });
  s.check(y, "Page 4");
  return s.finish();
}
