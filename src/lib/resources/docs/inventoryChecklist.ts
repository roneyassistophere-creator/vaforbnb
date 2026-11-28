/**
 * Resource 3, the Airbnb inventory checklist: a set-up list and a condition
 * record in one. Every item row: tick box · Item · Qty set · Qty found ·
 * Condition · Photo · Notes. No suggested quantities: the host fills in
 * "Qty set" from their maximum guests (linen and stock: the Linen and
 * supplies calculator). 4 pages, A4 portrait.
 */
import QRCode from "qrcode";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { BOTTOM, C, M, Sheet, T, W, type Task } from "../print/template";

export const slug = "inventory-checklist";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const violet: [number, number, number] = [91, 63, 160];

export const title = "Airbnb inventory checklist";
export const subtitle = "Room-by-room inventory and condition record for UK holiday lets";
export const fields = ["Property", "Max guests", "Inventory date", "Done by"];
export const typeLabel = "Type (tick one):";
export const types = ["Set-up", "Full inventory", "Turnover check"];
export const conditionKey: [string, string][] = [
  ["N", "new"],
  ["G", "good"],
  ["F", "fair (worn but usable)"],
  ["P", "poor (replace)"],
  ["M", "missing"],
];
export const iconKey: { icon: "star" | "camera" | "shield"; label: string }[] = [
  { icon: "star", label: "check at every turnover" },
  { icon: "camera", label: "photograph it" },
  { icon: "shield", label: "safety item" },
];
export const photoRule = "Photo rule: take dated photos of every room, and close-ups of anything marked with a camera. Save them with the inventory date, for example 2026-03-01 Kitchen.";
export const columns = ["Qty set", "Qty found", "Condition", "Photo", "Notes"];

export type Sec = { title: string; room: string; note?: string; items: Task[]; after?: string };
const t = (text: string, icon?: Task["icon"]): Task => ({ text, ...(icon ? { icon } : {}) });

export const sections: Sec[] = [
  {
    title: "Kitchen: cooking",
    room: "Kitchen",
    items: [
      t("Saucepans (small, medium, large)"),
      t("Frying pan"),
      t("Baking tray and roasting tin"),
      t("Casserole or ovenproof dish"),
      t("Colander and sieve"),
      t("Chopping boards"),
      t("Sharp knives set"),
      t("Wooden spoon, spatula, ladle, slotted spoon"),
      t("Tin opener, bottle opener and corkscrew"),
      t("Grater, peeler, whisk"),
      t("Measuring jug and mixing bowl"),
      t("Scissors"),
      t("Oven gloves"),
      t("Tea towels", "star"),
    ],
  },
  {
    title: "Kitchen: dining",
    room: "Kitchen",
    items: [t("Dinner plates", "star"), t("Side plates", "star"), t("Bowls", "star"), t("Mugs", "star"), t("Wine glasses", "star"), t("Tumblers", "star"), t("Knives, forks, spoons and teaspoons", "star"), t("Serving bowls and dishes"), t("Teapot or cafetière")],
  },
  {
    title: "Kitchen: appliances and basics",
    room: "Kitchen",
    items: [t("Kettle", "camera"), t("Toaster", "camera"), t("Microwave", "camera"), t("Coffee machine (if provided)", "camera"), t("Dishwasher (if provided)", "camera"), t("Fridge and freezer", "camera"), t("Washing-up bowl, brush and drying rack"), t("Bins (general and recycling)"), t("Ice cube tray")],
  },
  {
    title: "Bedrooms",
    room: "Bedroom",
    note: "Repeat for each bedroom",
    items: [
      t("Bed frame and mattress (note the size)", "camera"),
      t("Mattress protector", "star"),
      t("Duvet and duvet cover", "star"),
      t("Pillows and pillow protectors", "star"),
      t("Pillowcases", "star"),
      t("Sheets", "star"),
      t("Spare blanket or throw"),
      t("Bedside tables and lamps"),
      t("Wardrobe or clothes rail, with hangers", "star"),
      t("Chest of drawers"),
      t("Mirror"),
      t("Curtains or blinds"),
      t("Hairdryer", "star"),
      t("Luggage rack (if provided)"),
    ],
  },
  {
    title: "Bathrooms",
    room: "Bathroom",
    note: "Repeat for each bathroom",
    items: [t("Bath towels", "star"), t("Hand towels", "star"), t("Bath mat", "star"), t("Shower curtain or screen"), t("Toilet brush and holder"), t("Bin with lid"), t("Mirror and shelf or cabinet"), t("Soap dispenser"), t("Toilet roll holder"), t("Toiletries (soap, shampoo, shower gel)", "star")],
  },
  {
    title: "Living and dining",
    room: "Living and dining",
    items: [
      t("Sofa and chairs (check fire safety labels)", "camera"),
      t("Cushions and throws", "star"),
      t("Coffee table"),
      t("Dining table and chairs"),
      t("TV (record the serial number)", "camera"),
      t("TV and other remote controls", "star"),
      t("Speaker or streaming device (if provided)", "camera"),
      t("Lamps"),
      t("Rugs"),
      t("Board games, books and the welcome guide", "star"),
    ],
  },
  {
    title: "Hallway, utility and laundry",
    room: "Hallway, utility and laundry",
    items: [t("Keys, fobs or key cards (count them)", "star"), t("Washing machine (if provided)", "camera"), t("Tumble dryer (if provided)", "camera"), t("Clothes airer"), t("Iron and ironing board"), t("Vacuum cleaner", "camera"), t("Mop, bucket, dustpan and brush"), t("Coat hooks and shoe rack"), t("Umbrella")],
  },
  {
    title: "Outside",
    room: "Outside",
    items: [t("Garden table and chairs"), t("BBQ and tools (if provided)"), t("Parasol"), t("Outdoor bins"), t("Bike store or lock (if provided)"), t("Outdoor lights and torches")],
  },
  {
    title: "Safety equipment",
    room: "Safety",
    note: "Check presence and condition only",
    items: [t("Smoke alarms", "shield"), t("Heat alarm", "shield"), t("Carbon monoxide alarm(s)", "shield"), t("Fire blanket", "shield"), t("Fire extinguisher(s)", "shield"), t("First aid kit", "shield"), t("Torch for emergencies", "shield")],
    after: "This records that equipment is present. It doesn’t replace your fire risk assessment or safety checks. See our UK safety checklist.",
  },
  {
    title: "Guest extras",
    room: "Guest extras",
    note: "If provided",
    items: [t("Travel cot and mattress", "camera"), t("High chair"), t("Stair gate"), t("Dog bowls, bed and towels (if pets allowed)"), t("Beach towels, games or sports kit"), t("Adaptors and phone chargers")],
  },
];
export const OTHER = "Other: ______";

export const stockTitle = "Spare stock store";
export const stockIntro = "Set ‘Keep at least’ from your maximum guests and how often you turn over. Our Linen and supplies calculator can work this out.";
export const stockColumns = ["Item", "Keep at least", "In stock", "Order? (Y/N)"];
export const stockRows = ["Bed linen sets", "Bath towels", "Hand towels", "Bath mats", "Tea towels", "Toilet roll", "Kitchen roll", "Hand soap", "Shower gel and shampoo", "Washing-up liquid", "Dishwasher tablets", "Laundry detergent", "Bin bags", "Tea, coffee and sugar", "Light bulbs", "Batteries (remotes, alarms)", OTHER, OTHER];

export const reportTitle = "Missing and damaged items report";
export const reportColumns = ["Date found", "Room", "Item", "Missing or damaged?", "Photo taken? (Y/N)", "Booking or guest reference", "Reported to host (date)", "Replaced (date)", "Cost £"];
export const reportRowsCount = 8;
export const reportTip = "Report damage straight away. Booking platforms usually expect damage to be reported soon after checkout, with photos and costs. Check their current rules.";

export const signOffTitle = "Sign-off";
export const signOffFields = ["Inventory completed by", "Signature", "Date", "Number of photos taken", "Where photos are saved", "Next full inventory due"];

export const linenUrl = `https://www.${site}/free-tools/linen-and-supplies-calculator`;
export const makeItYours = { title: "Make it yours", text: `Work out your linen, towels and stock for your exact beds and guests: ${site}/free-tools/linen-and-supplies-calculator` };
export const disclaimer = "A general inventory checklist. Adapt it to your property. Check your booking platform’s and your insurer’s current rules on damage claims and evidence.";

export const allItems = () => sections.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title, room: s.room })));

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/* ---- Layout ----------------------------------------------------------------------- */

/** 5 mm tick box (14.2 pt) and compact rows. */
const BOX = 14.2;
const ROW = 14.8;
const ITEM_W = 262;
const COLS = [44, 48, 52, 38];
const colX = (x: number) => {
  const xs = [x + ITEM_W];
  for (const w of COLS) xs.push(xs[xs.length - 1] + w);
  return xs; // start of Qty set, Qty found, Condition, Photo, Notes
};

/** The 4 pages. Throws if anything overflows; sections carry on under "(continued)" when a page fills. */
export function layout(measure: Measure, o: { lenient?: boolean } = {}): Doc {
  const s = new Sheet(measure, { title, job: "Save time", accent: violet, version, site });
  const x = M.x;
  const xs = colX(x);

  const head = (y: number, sec: Sec, continued = false) => {
    s.add({ k: "rect", x, y: y + 2, w: 3.5, h: 12, fill: violet, r: 1 });
    const label = continued ? `${sec.title} (continued)` : sec.title;
    s.add({ k: "text", x: x + 9, y: y + 12.5, text: label, font: "helvetica", style: "bold", size: T.h, color: C.ink });
    if (sec.note && !continued) s.add({ k: "text", x: x + 9 + measure.width(label, "helvetica", "bold", T.h) + 8, y: y + 12, text: sec.note, font: "helvetica", style: "bold", size: T.small - 0.5, color: C.muted });
    columns.forEach((c, i) => s.add({ k: "text", x: i < 4 ? xs[i] + COLS[i] / 2 : xs[4] + 4, y: y + 12, text: c, font: "helvetica", style: "bold", size: T.tiny, color: C.muted, align: i < 4 ? "center" : "left" }));
    return y + 16.5;
  };
  const row = (y: number, it: Task | null) => {
    const text = it ? it.text : OTHER;
    const lines = measure.lines(text, "helvetica", "normal", T.body, ITEM_W - 40);
    const h = Math.max(ROW, lines.length * 11.6 + 3.8);
    s.box(x, y + (h - BOX) / 2, BOX);
    if (it?.icon) s.icon(it.icon, x + 18, y + (h - 11) / 2, 11);
    lines.forEach((l, i) => s.add({ k: "text", x: x + 33, y: y + (h - lines.length * 11.6) / 2 + 9 + i * 11.6, text: l, font: "helvetica", style: "normal", size: T.body, color: it ? C.ink : C.muted }));
    // Write-in cells: light dividers and a bottom line across the columns.
    for (const cx of xs) s.add({ k: "line", x1: cx, y1: y + 2, x2: cx, y2: y + h - 1, color: C.hair, width: 0.6 });
    s.add({ k: "line", x1: x + 33, y1: y + h, x2: x + W, y2: y + h, color: C.hair, width: 0.5 });
    return y + h;
  };

  /* Page 1: title, fields, keys, photo rule, then the item sections flow over pages 1–3 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title - 1, text: title, font: "helvetica", style: "bold", size: T.title - 1, color: C.ink });
  y += T.title + 4;
  s.add({ k: "text", x, y: y + T.sub - 1, text: subtitle, font: "helvetica", style: "normal", size: T.sub - 1, color: C.body });
  y += T.sub + 6;
  const fw = [0.27, 0.11, 0.15, 0.17].map((f) => f * W);
  let fx = x;
  fields.forEach((f, k) => {
    s.field(fx, y, fw[k], f, 1, 12);
    fx += fw[k] + 8;
  });
  s.add({ k: "text", x: fx, y: y + 8, text: typeLabel, font: "helvetica", style: "bold", size: T.small, color: C.muted });
  let ty = y + 13;
  for (const label of types) {
    s.box(fx, ty, 8.5);
    s.add({ k: "text", x: fx + 12, y: ty + 7.3, text: label, font: "helvetica", style: "normal", size: T.small, color: C.ink });
    ty += 10.5;
  }
  y += 46;
  // Key box: condition (left), icons (right).
  const pl = measure.lines(photoRule, "helvetica", "normal", T.small, W - 20);
  const kh = 41 + pl.length * 10.5 + 4;
  s.add({ k: "rect", x, y, w: W, h: kh, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 13, text: "Condition", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  conditionKey.forEach(([k, v], i) => {
    const cx = x + 10 + (i % 3) * 102;
    const cy = y + 24 + Math.floor(i / 3) * 11.5;
    s.add({ k: "text", x: cx, y: cy, text: k, font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
    s.add({ k: "text", x: cx + 10, y: cy, text: `= ${v}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
  });
  s.add({ k: "line", x1: x + 10, y1: y + 41, x2: x + W - 10, y2: y + 41, color: C.hair, width: 0.6 });
  pl.forEach((l, i) => s.add({ k: "text", x: x + 10, y: y + 52 + i * 10.5, text: l, font: "helvetica", style: i === 0 ? "normal" : "normal", size: T.small, color: C.ink }));
  const ix = x + W - 170;
  s.add({ k: "text", x: ix, y: y + 13, text: "Icons", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  iconKey.forEach((k, i) => {
    s.icon(k.icon, ix + (i === 0 ? 34 : 0), i === 0 ? y + 5 : y + 17 + (i - 1) * 12, 10);
    if (i === 0) s.add({ k: "text", x: ix + 47, y: y + 13, text: `= ${k.label}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
    else s.add({ k: "text", x: ix + 13, y: y + 25 + (i - 1) * 12, text: `= ${k.label}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
  });
  y += kh + 6;

  for (const sec of sections) {
    const rowsH = (n: number) => n * ROW;
    if (y + 16.5 + rowsH(2) > BOTTOM) y = s.newPage();
    y = head(y, sec);
    for (const it of [...sec.items, null, null]) {
      if (y + ROW > BOTTOM) {
        y = s.newPage();
        y = head(y, sec, true);
      }
      y = row(y, it);
    }
    if (sec.after) y = s.text(x + 33, y + 2, W - 33, sec.after, { size: T.small, color: C.body });
    y += 4;
  }
  if (s.pages.length !== 3 && !o.lenient) throw new Error(`The item sections need ${s.pages.length} pages (the last ends at y=${Math.round(y)} of ${Math.round(BOTTOM)}); they must fit on pages 1 to 3.`);

  /* Page 4 */
  y = s.newPage();
  y = s.heading(x, y, W, { title: stockTitle });
  y = s.text(x, y - 3, W, stockIntro, { size: T.small + 0.5, color: C.body }) + 4;
  // Two side-by-side tables of 9 rows each.
  const hw = (W - 16) / 2;
  const half = Math.ceil(stockRows.length / 2);
  const sl = s.table(x, y, [hw - 126, 42, 42, 42], stockColumns, stockRows.slice(0, half).map((r) => [r, "", "", ""]), { writeIn: [1, 2, 3], size: T.body - 0.5, minRow: 15 });
  const sr = s.table(x + hw + 16, y, [hw - 126, 42, 42, 42], stockColumns, stockRows.slice(half).map((r) => [r, "", "", ""]), { writeIn: [1, 2, 3], size: T.body - 0.5, minRow: 15 });
  y = Math.max(sl, sr);
  y = s.heading(x, y - 2, W, { title: reportTitle });
  y = s.table(x, y, [50, 52, 82, 60, 48, 72, 56, 48, 55], reportColumns, Array.from({ length: reportRowsCount }, () => ["", "", "", "", "", "", "", "", ""]), { writeIn: [0, 1, 2, 3, 4, 5, 6, 7, 8], size: T.small, minRow: 15 });
  const tl = measure.lines(reportTip, "helvetica", "normal", T.small + 0.5, W - 20);
  const th = tl.length * 11 + 8;
  s.add({ k: "rect", x, y: y - 4, w: W, h: th, fill: [240, 236, 248], r: 5 });
  s.text(x + 10, y - 2, W - 20, reportTip, { size: T.small + 0.5 });
  y += th + 4;
  y = s.heading(x, y, W, { title: signOffTitle });
  const sw = (W - 20) / 3;
  for (let k = 0; k < signOffFields.length; k += 3) {
    let yy = y;
    for (let j = 0; j < 3; j++) yy = Math.max(yy, s.field(x + j * (sw + 10), y - 4, sw, signOffFields[k + j], 1, 12));
    y = yy;
  }
  y += 4;
  const ph2 = 50;
  s.add({ k: "rect", x, y, w: W, h: ph2, fill: [240, 236, 248], r: 8 });
  s.add({ k: "rect", x: x + 6, y: y + 4, w: 42, h: 42, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 8, y: y + 6, size: 38, modules: qrModules(linenUrl), color: C.ink });
  s.add({ k: "text", x: x + 58, y: y + 16, text: makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: violet });
  s.text(x + 58, y + 19, W - 66, makeItYours.text, { size: T.small + 0.5 });
  y += ph2 + 6;
  y = s.text(x, y, W, disclaimer, { size: T.tiny + 0.5, color: C.muted });
  if (!o.lenient) s.check(y, "Page 4");
  return s.finish();
}
