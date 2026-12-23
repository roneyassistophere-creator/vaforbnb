/**
 * The Photo shoot prep checklist: getting a short let ready for listing
 * photos, from a week before to after the shoot. The whole-home and
 * room-by-room lists and the camera settings are the Photo shot list
 * planner's own stored text (one source, used in both); the "shots to get"
 * lines are the UK host guidebook's (chapter 4). 2 A4 pages, plus Word and Excel.
 */
import QRCode from "qrcode";
import { brand } from "@/config/brand";
import { rules as shotList } from "@/data/photoShotList";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { C, M, Overflow, Sheet, T, W, type Section, type Task } from "../print/template";

export const slug = "photo-shoot-prep-checklist";
export const version = "1.1";
export const site = brand.domain;
export const title = "Photo shoot prep checklist";
export const subtitle = "Get your short let ready for listing photos";
export const coral: RGB = C.coral;
export const toolPath = "/free-tools/airbnb-photo-shot-list";
export const toolUrl = `https://www.${site}${toolPath}`;
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-${slug}-v${v}.pdf`, docx: `vaforbnb-${slug}-v${v}.docx`, xlsx: `vaforbnb-${slug}-v${v}.xlsx` };
export const fields = ["Property", "Shoot date", "Photographer"];

const t = (text: string, icon?: Task["icon"]): Task => ({ text, ...(icon ? { icon } : {}) });
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const weekBefore: Section = {
  title: "A week before",
  tasks: [
    t(`Plan your shots with the free Photo shot list planner: ${site}${toolPath}`),
    t("Book a photographer, or plan to shoot it yourself: a recent phone is enough", "calendar"),
    t("Fix anything broken or worn: blown bulbs, loose handles, chipped paint, marks on walls"),
    t("Make sure every bulb is warm white"),
    t("Deep clean, including the windows"),
    t("Check bed linen and towels match, and buy anything missing"),
    t("Tidy the outside: cut the grass, sweep paths and move the bins"),
  ],
};

export const dayBefore: Section = {
  title: "The day before",
  tasks: [
    t("Wash and iron the bed linen, and make every bed"),
    t("Put away personal items, family photos and paperwork"),
    t("Charge your phone or camera, and clean the lens"),
    t("Check the weather, and plan to shoot in daylight"),
  ],
};

/** The planner's whole-home list (shared text). */
export const onTheDay: Section = { title: "On the day: the whole home", tasks: shotList.prep.wholeHome.map((x) => t(x, "star")) };

/** Room by room: the planner's own lists for each kind of room (shared text). */
export const rooms: { title: string; kind: string }[] = [
  { title: "Living room", kind: "livingSpace" },
  { title: "Kitchen", kind: "kitchen" },
  { title: "Dining area", kind: "dining" },
  { title: "Bedrooms", kind: "bedroom" },
  { title: "Bathrooms", kind: "bathroom" },
  { title: "Work space", kind: "workspace" },
  { title: "Outside space", kind: "outdoor" },
  { title: "Entrance and parking", kind: "entrance" },
];
export const roomSections: Section[] = rooms.map((r) => ({ title: r.title, tasks: [...shotList.prep.byKind[r.kind], ...(r.kind === "entrance" ? shotList.prep.byKind.parking : [])].map((x) => t(sentence(x))) }));

/** Camera settings (the planner's, shared text). */
export const camera: Section = { title: "Phone or camera settings", tasks: shotList.settings.map((x) => t(x, "camera")) };

/** The guidebook's photo advice (chapter 4). */
export const shotsToGet: Section = {
  title: "Shots to get",
  tasks: [
    t("Lead with your strongest photo, then follow the guest's path through the property."),
    t("Shoot in daylight, with lights on and the property tidy."),
    t("Show every bedroom and bathroom, the kitchen, the outside space and the view."),
    t("Add captions saying what each photo shows."),
  ],
};

export const after: Section = {
  title: "After the shoot",
  tasks: [
    t("Choose your photos and put them in order: your strongest first, then the guest's path"),
    t("Check every photo shows the property as it is now, with no heavy filters or misleading angles"),
    t("Write a caption for every photo"),
    t("Upload them, and check your description matches what the photos show"),
    t("Keep the original files somewhere safe"),
  ],
};

export const legend: { icon: "camera" | "star" | "calendar"; label: string }[] = [
  { icon: "star", label: "Shows in every photo" },
  { icon: "camera", label: "Camera setting" },
  { icon: "calendar", label: "Book it" },
];

export const disclaimer = "General guidance for listing photos. Each booking platform has its own photo rules: check them before you upload. Keep your photos accurate, so guests get what they booked.";

/** Every task, in order, with its section (the Word and Excel versions use this). */
export function allTasks(): { area: string; text: string; icon?: Task["icon"] }[] {
  return [weekBefore, dayBefore, onTheDay, ...roomSections, camera, shotsToGet, after].flatMap((s) => s.tasks.map((x) => ({ area: s.title, text: x.text, icon: x.icon })));
}

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** The 2 pages. Throws (Overflow) if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Get more bookings", accent: coral, version, site });
  const x = M.x;
  const gap = 20;
  const cw = (W - gap) / 2;

  /* Page 1: before the shoot and the whole home */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  s.add({ k: "text", x, y: y + T.sub, text: subtitle, font: "helvetica", style: "normal", size: T.sub, color: C.body });
  y += T.sub + 14;
  const fw = (W - 2 * 10) / 3;
  fields.forEach((f, i) => s.field(x + i * (fw + 10), y, fw, f, 1, 14));
  y += 38;
  s.add({ k: "rect", x, y, w: W, h: 24, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 15.5, text: "Key:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  let lx = x + 42;
  for (const l of legend) {
    s.icon(l.icon, lx, y + 6.5, 11);
    s.add({ k: "text", x: lx + 15, y: y + 15.5, text: `= ${l.label.toLowerCase()}`, font: "helvetica", style: "normal", size: T.small + 0.5, color: C.ink });
    lx += 15 + measure.width(`= ${l.label.toLowerCase()}`, "helvetica", "normal", T.small + 0.5) + 26;
  }
  y += 24 + 16;
  for (const sec of [weekBefore, dayBefore, onTheDay]) y = s.section(x, y, W, sec);
  s.check(y - 9, "Page 1");

  /* Page 2: room by room (two columns), camera, shots, after */
  let yl = s.newPage();
  let yr = yl;
  roomSections.forEach((sec, i) => {
    if (i % 2 === 0) yl = s.section(x, yl, cw, sec);
    else yr = s.section(x + cw + gap, yr, cw, sec);
  });
  yl = s.section(x, yl, cw, camera);
  yr = s.section(x + cw + gap, yr, cw, shotsToGet);
  let y2 = Math.max(yl, yr);
  y2 = s.section(x, y2, W, after);
  // The planner, with a QR code.
  const ph = 56;
  s.add({ k: "rect", x, y: y2, w: W, h: ph, fill: [253, 236, 236], r: 8 });
  s.add({ k: "qr", x: x + W - 50, y: y2 + 6, size: 44, modules: qrModules(toolUrl), color: C.ink });
  s.add({ k: "link", x: x + W - 52, y: y2 + 4, w: 48, h: 48, url: toolUrl });
  s.add({ k: "text", x: x + 12, y: y2 + 19, text: "Make it yours", font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 12, y2 + 24, W - 80, `Build a shot list for your exact rooms, with captions and a brief for your photographer: ${site}${toolPath}`, { size: T.small + 0.5, color: C.body });
  s.add({ k: "link", x: x + 12, y: y2 + 24, w: W - 80, h: 24, url: toolUrl });
  y2 += ph + 10;
  y2 = s.text(x, y2, W, disclaimer, { size: T.small, color: C.muted });
  s.check(y2, "Page 2");
  const doc = s.finish();
  if (doc.pages.length !== 2) throw new Overflow(`The checklist must be 2 pages (it's ${doc.pages.length}).`);
  return doc;
}
