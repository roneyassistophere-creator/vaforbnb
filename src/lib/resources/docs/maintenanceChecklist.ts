/**
 * Resource 4, the holiday let maintenance checklist, organised by how often.
 * Each task row: tick box · Task · Who · Done (date) · Notes. Who badges:
 * HOST, CLEANER, PRO (outline). LAW (navy fill) on exactly 3 tasks: the gas
 * safety check, the fire risk assessment review and the legionella risk
 * assessment review. No temperatures, costs or extra frequency claims.
 */
import QRCode from "qrcode";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { BOTTOM, C, M, Sheet, T, W, type IconKey } from "../print/template";

export const slug = "maintenance-checklist";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const violet: [number, number, number] = [91, 63, 160];

export const title = "Holiday let maintenance checklist";
export const subtitle = "What to check and when, for UK holiday lets and short lets";
export const fields = ["Property", "Year", "Owner or manager", "Main contact for repairs"];
export const tip = "Ask your cleaner to report any issue with a photo, the room and the date. Small problems found early are quicker and cheaper to fix.";

export type Who = "host" | "cleaner" | "pro";
export const whoText: Record<Who, string> = { host: "HOST", cleaner: "CLEANER", pro: "PRO" };
export type MTask = { text: string; who: Who[]; icons: IconKey[]; law?: true };
export type MSec = { title: string; frequency: string; tasks: MTask[] };

const k = (text: string, who: Who[], icons: IconKey[] = [], law?: true): MTask => ({ text, who, icons, ...(law ? { law } : {}) });
const C_ = ["cleaner"] as Who[];
const H = ["host"] as Who[];
const P = ["pro"] as Who[];

export const sections: MSec[] = [
  {
    title: "Every turnover",
    frequency: "Every turnover",
    tasks: [
      k("Check every light works; replace blown bulbs", C_),
      k("Check smoke and carbon monoxide alarms are in place and not covered", C_, ["shield"]),
      k("Run taps and showers; check for leaks, drips and slow drains", C_),
      k("Flush toilets; check they fill and stop properly", C_),
      k("Check the heating and hot water are working", C_),
      k("Check appliances work: kettle, toaster, microwave, oven, hob, fridge", C_),
      k("Check the TV, Wi-Fi and remotes work", C_),
      k("Check doors, windows and locks open, close and lock properly", C_),
      k("Check the key safe, keypad or smart lock works", C_),
      k("Look for damage: marks on walls, broken furniture, stains, chips", C_, ["camera"]),
      k("Look for signs of damp, mould or pests", C_, ["camera"]),
      k("Report anything broken, worn or low (use the repairs log on page 3)", C_),
    ],
  },
  {
    title: "Monthly",
    frequency: "Monthly",
    tasks: [
      k("Press the test button on every smoke and carbon monoxide alarm", ["cleaner", "host"], ["shield"]),
      k("Check the boiler pressure and look for warning lights or leaks", H),
      k("Clean extractor fans and check they work", C_),
      k("Check sealant and grout around baths, showers and sinks", C_),
      k("Check under sinks for leaks", C_),
      k("Check the fire blanket, extinguisher and first aid kit are in place and in date", H, ["shield"]),
      k("Check outside: paths, steps, gates, fences and lights", H),
      k("Test the RCD (trip switch) using its test button, as the manufacturer advises", H),
      k("Walk round the whole property as a guest would", H),
    ],
  },
  {
    title: "Quarterly",
    frequency: "Quarterly",
    tasks: [
      k("Descale showerheads, taps and the kettle", C_),
      k("Clean the washing machine and dishwasher filters", C_),
      k("Clean the tumble dryer filter and check the vent hose", C_),
      k("Check mattresses and bed frames; rotate mattresses", C_),
      k("Tighten loose handles, hinges and furniture fixings", H),
      k("Check walls, doors and skirting for scuffs; touch up paint", H),
      k("Check window seals and condensation; look for damp", H),
      k("Clean or replace cooker hood filters", C_),
      k("Check outdoor furniture, BBQ and hot tub (if provided)", H),
    ],
  },
  {
    title: "Every six months",
    frequency: "Every six months",
    tasks: [
      k("Bleed radiators and check they heat evenly", H),
      k("Clear gutters and drains of leaves (before winter and after spring)", ["pro", "host"]),
      k("Check the roof, chimney and outside walls for damage, from the ground", H),
      k("Check the loft for leaks, pests and insulation", H),
      k("Deep clean and check carpets, upholstery and curtains", ["cleaner", "pro"]),
    ],
  },
  {
    title: "Every year",
    frequency: "Every year",
    tasks: [
      k("Gas safety check by a Gas Safe registered engineer (if you have gas)", P, ["calendar", "shield"], true),
      k("Boiler service, as the manufacturer advises", P, ["calendar"]),
      k("Review your fire risk assessment (and after any change)", H, ["calendar", "shield"], true),
      k("Review your legionella risk assessment", H, ["calendar", "shield"], true),
      k("Chimney sweep, if you have an open fire or log burner", P, ["calendar"]),
      k("Electrical checks: check the next due date on your EICR and appliance testing records", P, ["calendar"]),
      k("Fire extinguisher service", P, ["calendar", "shield"]),
      k("Replace alarms or their batteries when the manufacturer says", H, ["calendar"]),
      k("Review your inventory and replace worn items (see our Inventory checklist)", H),
      k("Review your insurance, including conditions for empty periods", H),
    ],
  },
  {
    title: "Before winter",
    frequency: "Before winter",
    tasks: [
      k("Service the boiler and check the heating works in every room", P),
      k("Insulate exposed pipes, in the loft, outbuildings and outside taps", ["host", "pro"]),
      k("Check you and your cleaner know where the stopcock is, and that it turns", H),
      k("Set a frost-protection or low heating setting for empty periods", H),
      k("Arrange checks of the property during cold spells when it’s empty", H),
      k("Clear gutters and drains; check outside lights, paths and steps for ice risk", H),
      k("Check the chimney has been swept before the first fire", H),
      k("Leave spare blankets, a torch and the heating instructions for guests", C_),
    ],
  },
  {
    title: "Before summer",
    frequency: "Before summer",
    tasks: [
      k("Check windows open and close, and window restrictors work where fitted", H),
      k("Service or clean fans and any air conditioning", ["host", "pro"]),
      k("Check garden furniture, parasols and the BBQ", H),
      k("Cut back plants from paths, windows and lights", H),
      k("Check the hot tub or pool is serviced and treated (if provided)", P),
      k("Check for wasps’ nests and other pests", H),
    ],
  },
];

export const logTitle = "Repairs and issues log";
export const logColumns = ["Date reported", "Reported by", "Room", "Issue", "Photo (Y/N)", "Urgent? (Y/N)", "Who’s fixing it", "Date fixed", "Cost £", "Guest caused it? (Y/N)"];
export const logRows = 10;
export const plannerTitle = "Yearly planner";
export const plannerColumns = ["Task", "Who", "Last done", "Next due", "Booked? (Y/N)"];
export const plannerRows: [string, string][] = [
  ["Gas safety check (if gas)", "PRO"],
  ["Boiler service", "PRO"],
  ["Fire risk assessment review", "HOST"],
  ["Legionella risk assessment review", "HOST"],
  ["EICR (next due date from your report)", "PRO"],
  ["Appliance testing", "PRO"],
  ["Fire extinguisher service", "PRO"],
  ["Chimney sweep", "PRO"],
  ["Gutter clearing", "PRO or HOST"],
  ["Insurance renewal", "HOST"],
  ["Other: ______", ""],
  ["Other: ______", ""],
];
export const contactsTitle = "Contractor and emergency contacts";
export const contactsColumns = ["Trade", "Name or company", "Phone", "Email", "Notes (for example emergency call-out, keys held)"];
export const contactsRows = ["Gas engineer", "Electrician", "Plumber", "Locksmith", "Handyperson", "Cleaner", "Window cleaner", "Gardener", "Pest control", "Insurer (policy number)", "Gas emergency line", "Water supplier", "Electricity supplier (power cut line)", "Other: ______"];
export const whereThings = ["Stopcock", "Fuse box", "Gas meter and shut-off", "Boiler", "Spare keys"];
export const signOffFields = ["Checked by", "Date", "Next full inspection due"];
export const remindersUrl = `https://www.${site}/free-tools/holiday-let-certificate-reminders`;
export const makeItYours = { title: "Make it yours", text: `Get reminders before every certificate is due: ${site}/free-tools/holiday-let-certificate-reminders` };
export const disclaimer = "A general maintenance checklist. Adapt it to your property and the manufacturers’ instructions. It doesn’t replace your fire risk assessment, gas safety checks or other legal duties. Use qualified tradespeople for gas and electrical work.";

export const whoLabel = (who: Who[]) => who.map((w) => whoText[w]).join(" or ");
export const allTasks = () => sections.flatMap((s) => s.tasks.map((t) => ({ ...t, section: s.title, frequency: s.frequency })));

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/* ---- Layout ------------------------------------------------------------------------- */

const SIZE = 9.2;
const LH = 10.6;
const BOX = 10;
const TEXT_X = 38; // after the box and up to two icons
const WHO_X = 318;
const DONE_X = 418;
const NOTES_X = 462;

/** One outline (or LAW filled) badge; returns its width. */
function pill(s: Sheet, measure: Measure, text: string, x: number, y: number, filled = false): number {
  const size = 6.2;
  const w = measure.width(text, "helvetica", "bold", size) + 7;
  if (filled) s.add({ k: "rect", x, y, w, h: size + 4.6, fill: C.ink, r: 2 });
  else s.add({ k: "rect", x, y, w, h: size + 4.6, stroke: C.ink, lineWidth: 0.7, r: 2 });
  s.add({ k: "text", x: x + 3.5, y: y + size + 1.5, text, font: "helvetica", style: "bold", size, color: filled ? C.white : C.ink });
  return w;
}

/** The 3 pages; throws if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Save time", accent: violet, version, site });
  const x = M.x;

  const head = (y: number, t: string) => {
    s.add({ k: "rect", x, y: y + 2, w: 3.5, h: 12, fill: violet, r: 1 });
    s.add({ k: "text", x: x + 9, y: y + 12.5, text: t, font: "helvetica", style: "bold", size: T.h, color: C.ink });
    for (const [label, cx] of [["Who", WHO_X], ["Done (date)", DONE_X], ["Notes", NOTES_X]] as const) s.add({ k: "text", x: x + cx, y: y + 12, text: label, font: "helvetica", style: "bold", size: T.tiny, color: C.muted });
    return y + 17;
  };
  const whoBadges = (t: MTask, bx: number, by: number) => {
    let px = bx;
    t.who.forEach((w, i) => {
      if (i > 0) {
        s.add({ k: "text", x: px + 1.5, y: by + 7.6, text: "or", font: "helvetica", style: "normal", size: T.tiny, color: C.muted });
        px += 11;
      }
      px += pill(s, measure, whoText[w], px, by) + 2;
    });
    if (t.law) pill(s, measure, "LAW", px + 3, by, true);
  };
  const row = (y: number, t: MTask) => {
    const lines = measure.lines(t.text, "helvetica", "normal", SIZE, WHO_X - TEXT_X - 6);
    const h = Math.max(14, lines.length * LH + 3.2);
    s.box(x, y + 2.4, BOX);
    t.icons.forEach((ic, i) => s.icon(ic, x + 13 + i * 12, y + 1.6, 10.5));
    lines.forEach((l, i) => s.add({ k: "text", x: x + TEXT_X, y: y + 10 + i * LH, text: l, font: "helvetica", style: "normal", size: SIZE, color: C.ink }));
    whoBadges(t, x + WHO_X, y + 2.2);
    s.add({ k: "line", x1: x + DONE_X, y1: y + h - 3.5, x2: x + NOTES_X - 6, y2: y + h - 3.5, color: C.line, width: 0.6 });
    s.add({ k: "line", x1: x + NOTES_X, y1: y + h - 3.5, x2: x + W, y2: y + h - 3.5, color: C.line, width: 0.6 });
    s.add({ k: "line", x1: x + TEXT_X, y1: y + h, x2: x + WHO_X - 6, y2: y + h, color: C.hair, width: 0.45 });
    return y + h;
  };
  const section = (y: number, sec: MSec) => {
    let yy = head(y, sec.title);
    for (const t of sec.tasks) yy = row(yy, t);
    return yy + 6;
  };

  /* Page 1 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title - 1, text: title, font: "helvetica", style: "bold", size: T.title - 1, color: C.ink });
  y += T.title + 4;
  s.add({ k: "text", x, y: y + T.sub - 1, text: subtitle, font: "helvetica", style: "normal", size: T.sub - 1, color: C.body });
  y += T.sub + 6;
  const fw = [0.32, 0.12, 0.26, 0.3].map((f) => f * (W - 3 * 10));
  let fx = x;
  fields.forEach((f, i) => {
    s.field(fx, y, fw[i], f, 1, 12);
    fx += fw[i] + 10;
  });
  y += 32;
  // Key box.
  const kh = 46;
  s.add({ k: "rect", x, y, w: W, h: kh, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 14, text: "Who:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  let px = x + 40;
  for (const [w, label] of [["HOST", "the host or manager"], ["CLEANER", "can be done at turnover"], ["PRO", "qualified tradesperson"]] as const) {
    px += pill(s, measure, w, px, y + 6) + 4;
    s.add({ k: "text", x: px, y: y + 14, text: `= ${label}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
    px += measure.width(`= ${label}`, "helvetica", "normal", T.small) + 14;
  }
  const lw = pill(s, measure, "LAW", x + 40, y + 19, true);
  s.add({ k: "text", x: x + 44 + lw, y: y + 27, text: "= legal duty (see our UK safety checklist for what’s required)", font: "helvetica", style: "normal", size: T.small, color: C.ink });
  s.add({ k: "text", x: x + 10, y: y + 40, text: "Icons:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  let ix = x + 40;
  for (const [ic, label] of [["shield", "safety item"], ["calendar", "has a due date (record it in the yearly planner on page 3)"], ["camera", "photograph the issue"]] as const) {
    s.icon(ic, ix, y + 32, 10);
    s.add({ k: "text", x: ix + 13, y: y + 40, text: `= ${label}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
    ix += 13 + measure.width(`= ${label}`, "helvetica", "normal", T.small) + 14;
  }
  y += kh + 6;
  const tl = measure.lines(tip, "helvetica", "normal", T.small + 0.5, W - 20);
  const th = tl.length * 11 + 8;
  s.add({ k: "rect", x, y, w: W, h: th, fill: [240, 236, 248], r: 5 });
  s.text(x + 10, y + 2, W - 20, tip, { size: T.small + 0.5 });
  y += th + 10;
  y = section(y, sections[0]);
  y = section(y, sections[1]);
  s.check(y - 6, "Page 1");

  /* Page 2 */
  y = s.newPage();
  for (const sec of sections.slice(2)) y = section(y, sec);
  s.check(y - 6, "Page 2");

  /* Page 3: the log, then the yearly planner beside "where things are" and the sign-off, then the contacts */
  y = s.newPage();
  const tbl = { size: 7.8, minRow: 12, pad: 2.6 };
  y = s.heading(x, y, W, { title: logTitle });
  y = s.table(x, y, [50, 50, 44, 98, 34, 46, 60, 44, 44, 53], logColumns, Array.from({ length: logRows }, () => logColumns.map(() => "")), { ...tbl, writeIn: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
  const lw2 = 318;
  const rx = x + lw2 + 16;
  const rw = W - lw2 - 16;
  const yBand = y - 4;
  let yl = s.heading(x, yBand, lw2, { title: plannerTitle });
  yl = s.table(x, yl, [lw2 - 196, 52, 48, 48, 48], plannerColumns, plannerRows.map(([t, w]) => [t, w, "", "", ""]), { ...tbl, writeIn: [2, 3, 4] });
  // Right of the planner: where things are, then the sign-off.
  let yr = s.heading(rx, yBand, rw, { title: "Where things are" });
  for (const w of whereThings) {
    s.add({ k: "text", x: rx, y: yr + 9, text: w, font: "helvetica", style: "normal", size: T.small, color: C.ink });
    const tw = measure.width(w, "helvetica", "normal", T.small) + 4;
    s.add({ k: "line", x1: rx + tw, y1: yr + 10, x2: rx + rw, y2: yr + 10, color: C.line, width: 0.6 });
    yr += 14.5;
  }
  yr = s.heading(rx, yr + 4, rw, { title: "Sign-off" });
  for (const f of signOffFields) yr = s.field(rx, yr - 6, rw, f, 1, 13);
  y = Math.max(yl, yr + 2);
  y = s.heading(x, y - 8, W, { title: contactsTitle });
  y = s.table(x, y, [128, 104, 74, 104, W - 410], contactsColumns, contactsRows.map((r) => [r, "", "", "", ""]), { ...tbl, writeIn: [1, 2, 3, 4] });
  const ph = 38;
  y -= 4;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [240, 236, 248], r: 8 });
  s.add({ k: "rect", x: x + 4, y: y + 3, w: 32, h: 32, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 5.5, y: y + 4.5, size: 29, modules: qrModules(remindersUrl), color: C.ink });
  s.add({ k: "text", x: x + 44, y: y + 15, text: makeItYours.title, font: "helvetica", style: "bold", size: T.h - 1, color: violet });
  s.text(x + 44, y + 17, W - 52, makeItYours.text, { size: T.small + 0.5 });
  y += ph + 4;
  y = s.text(x, y, W, disclaimer, { size: T.tiny + 0.4, color: C.muted });
  s.check(y, "Page 3");
  return s.finish();
}
