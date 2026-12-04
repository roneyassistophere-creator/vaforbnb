/**
 * Resource 1, the Airbnb cleaning checklist: the document's exact content
 * (PDF, Word and spreadsheet) and its 3-page A4 layout. The resource PAGE
 * copy is in ./cleaningChecklist.record.ts and goes into the admin record.
 */
import QRCode from "qrcode";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { BOTTOM, C, M, Sheet, T, W, type Section, type Task } from "../print/template";

export const slug = "cleaning-checklist";
export const version = "1.2";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const generatorUrl = `https://www.${site}/free-tools/cleaning-checklist-generator`;
export const generatorLabel = `${site}/free-tools/cleaning-checklist-generator`;
export const violet: [number, number, number] = [91, 63, 160];

export const title = "Airbnb cleaning checklist";
export const subtitle = "Turnover checklist for UK holiday lets and short lets";
export const fields = ["Property", "Date", "Cleaner", "Start time", "Finish time"];
export const legend: { icon: "camera" | "shield" | "star"; label: string }[] = [
  { icon: "camera", label: "Take a photo" },
  { icon: "shield", label: "Safety check" },
  { icon: "star", label: "Guests notice this" },
];

const t = (text: string, icon?: Task["icon"]): Task => ({ text, ...(icon ? { icon } : {}) });

export const page1: Section[] = [
  {
    title: "Before you start",
    tasks: [
      t("Take before photos of every room as you find it", "camera"),
      t("Photograph any damage, stains or breakages", "camera"),
      t("Check for lost property; photograph it and bag it with the date"),
      t("Check for signs of extra guests, pets or smoking; note them in the report"),
      t("Open windows to air the property"),
      t("Strip all beds and gather used towels; start the first wash load"),
      t("Empty all bins"),
    ],
  },
  {
    title: "Kitchen",
    tasks: [
      t("Empty the fridge and freezer of guest food; wipe shelves and door seals"),
      t("Run, empty and wipe the dishwasher; put everything away"),
      t("Wash, dry and put away any dishes left out"),
      t("Clean the hob, oven door, extractor and splashback", "star"),
      t("Clean the microwave inside and out"),
      t("Descale and wipe the kettle; empty and clean the toaster crumb tray"),
      t("Wipe the worktops, cupboard fronts, handles and light switches"),
      t("Clean the sink and taps until they shine", "star"),
      t("Check crockery, glasses and cutlery are complete and clean"),
      t("Replace bin liners; check the recycling is sorted"),
      t("Mop the floor"),
    ],
  },
  {
    title: "Bedrooms",
    note: "Repeat for each bedroom",
    tasks: [
      t("Make each bed with fresh linen, tight corners and plumped pillows", "star"),
      t("Photograph each made bed", "camera"),
      t("Check the mattress protector and mattress seams for stains or bed bugs"),
      t("Check under beds, in drawers and wardrobes for left items"),
      t("Dust surfaces, headboards, lamps and skirting"),
      t("Check there are enough hangers and spare bedding"),
      t("Vacuum carpets or mop floors, including under the bed"),
      t("Check the curtains or blinds work and are clean"),
    ],
  },
];

export const page2Left: Section[] = [
  {
    title: "Bathrooms",
    note: "Repeat for each bathroom",
    tasks: [
      t("Clean the toilet inside and out, including the base and behind it", "star"),
      t("Clean the shower, screen, bath and tiles; remove limescale"),
      t("Remove all hair from drains, plugholes and the floor", "star"),
      t("Clean the sink, taps, mirror and any glass until streak-free"),
      t("Wipe the extractor fan cover and check it works"),
      t("Set out fresh towels and a bath mat; photograph them", "camera"),
      t("Restock toilet roll (at least 2 spare), hand soap and toiletries"),
      t("Empty the bin; replace the liner"),
      t("Mop the floor"),
    ],
  },
  {
    title: "Living and dining areas",
    tasks: [
      t("Plump cushions and fold throws neatly"),
      t("Wipe the table, chairs and surfaces"),
      t("Dust the TV, shelves, lamps and picture frames"),
      t("Check the remotes work and the TV is on the right input"),
      t("Vacuum sofas and under cushions"),
      t("Vacuum or mop floors"),
      t("Put furniture back in its usual place"),
    ],
  },
  {
    title: "Hallway, stairs and outside",
    tasks: [
      t("Wipe door handles, light switches and the front door"),
      t("Vacuum or mop the hallway and stairs"),
      t("Sweep the entrance, balcony or patio; wipe outdoor furniture"),
      t("Check the bins outside are emptied, closed and not overflowing"),
      t("Check the key safe, keypad or smart lock area is clean and working"),
    ],
  },
];

/** Safety lines shared with the Fire safety pack's changeover card (one stored text, used in both). */
export const safetyText = {
  alarmTest: "Press the test button on every smoke and heat alarm",
  alarms: "Smoke and carbon monoxide alarms are in place and not covered or removed",
  fireKit: "Fire blanket and torch in place (if provided)",
  escape: "Escape routes and doors are clear",
} as const;

export const safety: Section = {
  title: "Safety checks",
  tasks: [
    t(safetyText.alarmTest, "shield"),
    t(safetyText.alarms, "shield"),
    t(safetyText.fireKit, "shield"),
    // Cleaning checklist only (the fire pack's changeover card doesn't include it).
    t("Fire extinguisher in place (if provided)", "shield"),
    t(safetyText.escape, "shield"),
    t("First aid kit is in place and stocked", "shield"),
    t("No trip hazards, such as loose cables or rugs", "shield"),
    t("If the property has been empty for a while, run all taps and showers before guests arrive (follow your legionella risk assessment)", "shield"),
  ],
};

export const restockTitle = "Restock";
export const restockColumns = ["Item", "Topped up", "Low"];
export const restock = ["Toilet roll", "Kitchen roll", "Hand soap", "Shower gel / shampoo", "Washing-up liquid", "Dishwasher tablets", "Bin bags", "Tea, coffee, sugar", "Spare light bulbs", "Other: ______"];

export const finalWalk: Section = {
  title: "Final walkthrough",
  tasks: [
    t("Take after photos of every finished room", "camera"),
    t("Check every light works; replace any blown bulbs"),
    t("Set the heating to the guest setting"),
    t("Close and lock windows and doors"),
    t("Leave keys or the access device in the right place"),
    t("Check the welcome guide and Wi-Fi card are in place"),
    t("Take the laundry for washing (or leave it ready for collection)"),
  ],
};

export const deepTitle = "Deep clean list";
export const deepIntro = "Add these to a turnover when they're due.";
export const deepColumns = ["Task", "How often", "Done (date)", "Initials"];
export const deepMonthly = [
  "Inside the oven and grill",
  "Inside the fridge and freezer (defrost if needed)",
  "Wash the shower curtain or descale the shower head",
  "Wipe skirting boards and door frames",
  "Vacuum under and behind furniture",
  "Clean the washing machine drawer and seal",
  "Clean the inside of windows",
];
export const deepQuarterly = [
  "Wash pillows, duvets and mattress protectors (or send them to the laundry)",
  "Clean the outside of windows (or book a window cleaner)",
  "Clean the extractor fan filters",
  "Turn or rotate mattresses",
  "Steam-clean or shampoo upholstery and carpets",
  "Check grout and sealant; note any repairs",
  "Declutter and check the inventory (see our Inventory checklist)",
];

export const reportTitle = "Damage, issues and low stock report";
export const reportFields = ["Damage found (what, where; photo taken? Yes / No)", "Missing items", "Low stock", "Maintenance needed", "Lost property found (item, where, where stored)", "Notes for the host"];

export const signOffTitle = "Sign-off";
export const makeItYours = {
  title: "Make it yours",
  text: `Build a checklist for your exact rooms, beds and appliances, with a phone version your cleaner can tick off on site: ${generatorLabel}`,
};
export const disclaimer = "A general turnover checklist. Adapt it to your property. Safety checks don't replace your fire risk assessment, gas safety checks or other legal duties.";

/** Every task, in order, with its area (the spreadsheet and the checks use this). */
export function allTasks(): { area: string; text: string; icon?: Task["icon"] }[] {
  const out: { area: string; text: string; icon?: Task["icon"] }[] = [];
  for (const s of [...page1, ...page2Left, safety, finalWalk]) for (const x of s.tasks) out.push({ area: s.title, text: x.text, icon: x.icon });
  for (const r of restock.filter((r) => !r.startsWith("Other"))) out.push({ area: "Restock", text: r });
  for (const d of deepMonthly) out.push({ area: "Deep clean (monthly)", text: d });
  for (const d of deepQuarterly) out.push({ area: "Deep clean (quarterly)", text: d });
  return out;
}

export const qrModules = (text = generatorUrl) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** The 3 pages. Throws (Overflow) if anything doesn't fit, so section headings always stay with their items. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Save time", accent: violet, version, site });
  const x = M.x;

  /* Page 1 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  s.add({ k: "text", x, y: y + T.sub, text: subtitle, font: "helvetica", style: "normal", size: T.sub, color: C.body });
  y += T.sub + 14;
  const fw = [0.32, 0.15, 0.23, 0.15, 0.15].map((f) => f * (W - 4 * 10));
  let fx = x;
  fields.forEach((f, i) => {
    s.field(fx, y, fw[i], f, 1, 14);
    fx += fw[i] + 10;
  });
  y += 38;
  s.add({ k: "rect", x, y, w: W, h: 24, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 15.5, text: "Key:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  let lx = x + 42;
  for (const l of legend) {
    s.icon(l.icon, lx, y + 6.5, 11);
    s.add({ k: "text", x: lx + 15, y: y + 15.5, text: `= ${l.label.toLowerCase()}`, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.ink });
    lx += 15 + measure.width(`= ${l.label.toLowerCase()}`, "helvetica", "normal", T.small + 0.5) + 26;
  }
  s.add({ k: "text", x: x + W - 10, y: y + 15.5, text: "Tick each task when done", font: "helvetica", style: "normal", size: T.small, color: C.muted, align: "right" });
  y += 24 + 16;
  for (const sec of page1) y = s.section(x, y, W, sec);
  s.check(y - 9, "Page 1");

  /* Page 2: two columns */
  const gap = 20;
  const cw = (W - gap) / 2;
  let yl = s.newPage();
  for (const sec of page2Left) yl = s.section(x, yl, cw, sec);
  s.check(yl - 9, "Page 2, left column");
  const rx = x + cw + gap;
  let yr = s.section(rx, M.top, cw, safety);
  yr = s.heading(rx, yr, cw, { title: restockTitle });
  yr = s.table(rx, yr, [cw - 120, 60, 60], restockColumns, restock.map((r) => [r, "", ""]), { ticks: [1, 2], size: T.body - 0.5 });
  yr = s.section(rx, yr, cw, finalWalk);
  s.check(yr - 9, "Page 2, right column");

  /* Page 3 */
  y = s.newPage();
  y = s.heading(x, y, W, { title: deepTitle });
  s.add({ k: "text", x, y: y + 8, text: deepIntro, font: "helvetica", style: "normal", size: T.body, color: C.body });
  y += 16;
  const rows = [...deepMonthly.map((d) => [d, "Monthly", "", ""]), ...deepQuarterly.map((d) => [d, "Quarterly", "", ""])];
  y = s.table(x, y, [W - 250, 80, 100, 70], deepColumns, rows, { writeIn: [2, 3], size: T.body - 0.5 });

  y = s.heading(x, y + 2, W, { title: reportTitle });
  const half = (W - gap) / 2;
  for (let i = 0; i < reportFields.length; i += 2) {
    const a = s.field(x, y, half, reportFields[i], 2, 15);
    const b = s.field(x + half + gap, y, half, reportFields[i + 1], 2, 15);
    y = Math.max(a, b) + 2;
  }
  y += 4;
  y = s.heading(x, y, W, { title: signOffTitle });
  s.box(x, y + 6);
  s.add({ k: "text", x: x + 15, y: y + 14, text: "Clean completed to standard", font: "helvetica", style: "bold", size: T.body, color: C.ink });
  const sigX = x + 165;
  s.field(sigX, y - 2, 150, "Cleaner signature", 1, 16);
  s.field(sigX + 165, y - 2, 90, "Date", 1, 16);
  s.field(sigX + 270, y - 2, W - 270 - 165, "Time finished", 1, 16);
  y += 40;
  s.add({ k: "text", x, y: y + 9, text: "Photos sent to host", font: "helvetica", style: "bold", size: T.body, color: C.ink });
  let px = x + measure.width("Photos sent to host", "helvetica", "bold", T.body) + 12;
  for (const v of ["Yes", "No"]) {
    s.box(px, y + 1);
    s.add({ k: "text", x: px + 14, y: y + 9, text: v, font: "helvetica", style: "normal", size: T.body, color: C.ink });
    px += 44;
  }
  s.add({ k: "text", x: px + 16, y: y + 9, text: "Number of photos", font: "helvetica", style: "bold", size: T.body, color: C.ink });
  const nx = px + 16 + measure.width("Number of photos", "helvetica", "bold", T.body) + 8;
  s.add({ k: "line", x1: nx, y1: y + 11, x2: nx + 50, y2: y + 11, color: C.line, width: 0.7 });
  y += 24;

  // "Make it yours" panel with the QR code.
  const ph = 74;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [240, 236, 248], r: 8 });
  const qr = qrModules();
  s.add({ k: "rect", x: x + 10, y: y + 8, w: 58, h: 58, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 13, y: y + 11, size: 52, modules: qr, color: C.ink });
  s.add({ k: "text", x: x + 82, y: y + 22, text: makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: violet });
  s.text(x + 82, y + 27, W - 96, makeItYours.text, { size: T.body, color: C.ink });
  y += ph + 10;
  y = s.text(x, y, W, disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Page 3");
  if (y > BOTTOM) throw new Error("Page 3 overflow");
  return s.finish();
}
