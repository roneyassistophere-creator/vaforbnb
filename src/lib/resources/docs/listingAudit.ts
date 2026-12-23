/**
 * The Listing audit checklist (AI-ready): check a short-let listing against
 * what guests and AI search need, mark each check Yes or To fix, then pick
 * the top 3 fixes. Shared text, one source: the title, description, photo and
 * amenity advice is the UK host guidebook's listing chapter; the fix actions,
 * vague words and guest types are the AI-readiness scorer's stored model; the
 * title rules are the Airbnb title checker's; the photo accuracy line is the
 * Photo shoot prep checklist's. Platform character limits aren't printed
 * (they're unconfirmed): the title checker and scorer apply them.
 * 3 A4 pages, plus Word and Excel.
 */
import QRCode from "qrcode";
import { brand } from "@/config/brand";
import { model as ai } from "@/data/aiReadiness";
import { rules as titleRules } from "@/data/titleChecker";
import { joinList } from "@/lib/tools/format";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { C, M, Overflow, Sheet, T, W } from "../print/template";
import { after as photoAfter } from "./photoShootPrep";
import { listingAdvice as G } from "./ukHostGuidebook";

export const slug = "listing-audit-checklist";
export const version = "1.1";
export const site = brand.domain;
export const title = "Listing audit checklist";
export const subtitle = "Check your listing is ready for guests and AI search";
export const coral: RGB = C.coral;
export const toolPath = "/free-tools/airbnb-ai-readiness-score";
export const toolUrl = `https://www.${site}${toolPath}`;
export const titleToolPath = "/free-tools/airbnb-title-checker";
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-${slug}-v${v}.pdf`, docx: `vaforbnb-${slug}-v${v}.docx`, xlsx: `vaforbnb-${slug}-v${v}.xlsx` };
export const fields = ["Property", "Audit date", "Score now (out of 100)", "Next audit"];
export const resultFields = ["Score after your fixes (out of 100)", "Re-scored on"];
export const how = "Mark each check Yes or To fix. Then pick your top 3 fixes on page 3, make them, and score your listing again.";
export const fixIntro = "Pick the 3 ‘To fix’ checks that matter most to the guests who stay with you. Make the changes, then score your listing again.";
export const resultHead = ["Check", "Yes", "To fix"];

const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) && !s.startsWith("Wi-Fi") ? s[0].toLowerCase() + s.slice(1) : s);
const stop = (s: string) => s.replace(/[.\s]+$/, "") + ".";

/** In page order: title, description, price (page 1); photos, amenities, keep it fresh (page 2). */
export type Area = { title: string; note?: string; checks: string[] };

/** The title checker's "fix" rules (length aside: the checker counts it). */
export const titleFixes = titleRules.checks.filter((c) => c.kind === "fix" && c.id !== "length").map((c) => lowerFirst(c.name));
export const vagueWords = ai.vague.map((x) => x.term);
const keyAmenities = [...ai.points.F.amenities.map((id) => lowerFirst(ai.amenities.find((a) => a.id === id)!.label)), "parking situation"];

export const areas: Area[] = [
  {
    title: "Your title",
    checks: [
      ai.fixes.A.type.action,
      ...G.title.slice(0, 3),
      `${stop(G.title[3]).slice(0, -1)}: check it with the free Airbnb title checker.`,
      stop(`It follows the title checker's rules: ${titleFixes.join("; ")}`),
    ],
  },
  {
    title: "Your description",
    checks: [
      ...G.description,
      ai.fixes.B.action,
      ai.fixes.C.phrases.action,
      `${ai.fixes.E.action.slice(0, -1)}, such as ${joinList(vagueWords.map((w) => `‘${w}’`), "or")}.`,
      ai.fixes.H.honest.action,
      ai.fixes.H.shouting.action,
    ],
  },
  {
    title: "Price and facts that match",
    checks: [
      "Your price shows the full cost from the start, including cleaning and any other compulsory fees.",
      "Check-in time, maximum guests and house rules are the same in your listing, house rules and messages.",
      "The same facts appear on every platform you list on, and on your own website if you have one.",
    ],
  },
  {
    title: "Your photos and rooms",
    checks: [...G.photos, ai.fixes.G.beds.action, stop(photoAfter.tasks[1].text)],
  },
  {
    title: "Your amenities",
    note: G.amenities[1],
    checks: [G.amenities[0], ai.fixes.F.action.replace("{amenities}", joinList(keyAmenities)), "Every amenity you tick is mentioned in your text, and every one you mention is ticked."],
  },
  {
    title: "Keep it fresh",
    checks: [
      "Update the Wi-Fi speed and local times if anything changes.",
      "Retake photos after any change to the rooms, furniture or outside space.",
      "Score your listing again with the free AI-readiness scorer after every change.",
      "Audit your listing again each season, and after any big change.",
    ],
  },
];

/** Who stays, and what the listing should show them (the scorer's guest types and needs). */
export const whoHead = ["Who stays", "What they look for", "Mine", "Shown"];
export const whoRows: string[][] = ai.guestTypes.map((g) => [g.label, g.needs.map((id) => ai.needs.find((n) => n.id === id)!.label).join(", "), "", ""]);
export const whoIntro = "Tick the guests who usually stay. Then check your listing shows what each of them looks for.";

export const fixHead = ["What I'll change", "By when", "Done"];
export const search = G.search;
export const listingIntro = G.twoReaders;
export const disclaimer = "General guidance for short-let listings. Each booking platform has its own rules for titles, descriptions, photos and amenities: check them before you change your listing. Keep every detail accurate, so guests get what they booked.";

/** Every check, in order, with its area (the Word and Excel versions use this). */
export const allChecks = () => areas.flatMap((a) => a.checks.map((c) => ({ area: a.title, text: c })));

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** The 3 pages. Throws (Overflow) if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Get more bookings", accent: coral, version, site });
  const x = M.x;
  const size = T.body - 0.5;
  const tbl = { size, minRow: 16, pad: 5 };
  const lead = (y: number, text: string) => s.text(x, y - 4, W, text, { size: T.small + 0.5, color: C.body }) + 5;
  const area = (y: number, a: Area) => {
    let yy = s.heading(x, y, W, { title: a.title });
    if (a.note) yy = lead(yy, a.note);
    return s.table(x, yy, [W - 96, 48, 48], resultHead, a.checks.map((c) => [c, "", ""]), { ...tbl, ticks: [1, 2] }) + 2;
  };

  /* Page 1: the fields, how to use it, title, description, price */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 8;
  s.add({ k: "text", x, y: y + T.sub, text: subtitle, font: "helvetica", style: "normal", size: T.sub, color: C.body });
  y += T.sub + 12;
  const fws = [150, 84, W - 150 - 84 - 84 - 30, 84];
  let fx = x;
  fields.forEach((f, i) => {
    s.field(fx, y, fws[i], f, 1, 14);
    fx += fws[i] + 10;
  });
  y += 38;
  const lh = (T.small + 0.5) * 1.32;
  const nLines = (t: string, bold = false) => measure.lines(t, "helvetica", bold ? "bold" : "normal", T.small + 0.5, W - 24).length;
  const boxH = (nLines(G.twoReaders) + nLines(how, true)) * lh + 4 + 18;
  s.add({ k: "rect", x, y, w: W, h: boxH, fill: C.cream, r: 5 });
  const mid = s.text(x + 12, y + 8, W - 24, G.twoReaders, { size: T.small + 0.5, color: C.body });
  s.text(x + 12, mid + 4, W - 24, how, { size: T.small + 0.5, bold: true });
  y += boxH + 16;
  for (const a of areas.slice(0, 3)) y = area(y, a);
  s.check(y - 9, "Page 1");

  /* Page 2: who it's for, photos, amenities, keep it fresh */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "Who it's for" });
  y = lead(y, whoIntro);
  y = s.table(x, y, [128, W - 128 - 96, 48, 48], whoHead, whoRows, { ...tbl, ticks: [2, 3], left: true }) + 2;
  for (const a of areas.slice(3)) y = area(y, a);
  s.check(y - 9, "Page 2");

  /* Page 3: your results, notes, how search works, the scorer */
  y = s.newPage();
  y = s.heading(x, y, W, { title: "My top 3 fixes" });
  y = lead(y, fixIntro);
  y = s.table(x, y, [W - 150, 90, 60], fixHead, [["", "", ""], ["", "", ""], ["", "", ""]], { ...tbl, writeIn: [0, 1], ticks: [2], minRow: 40 }) + 2;
  const rw = (W - 20) / 2;
  resultFields.forEach((f, i) => s.field(x + i * (rw + 20), y, rw, f, 1, 14));
  y += 46;
  y = s.field(x, y, W, "Notes", 4, 22) + 14;
  // How search works, in Airbnb's words.
  const sh = measure.lines(search.text, "helvetica", "normal", T.small + 0.5, W - 24).length * (T.small + 0.5) * 1.32 + 44;
  s.add({ k: "rect", x, y, w: W, h: sh, fill: C.cream, r: 6 });
  s.add({ k: "text", x: x + 12, y: y + 18, text: "How search works", font: "helvetica", style: "bold", size: T.h, color: C.ink });
  const se = s.text(x + 12, y + 23, W - 24, search.text, { size: T.small + 0.5, color: C.body });
  s.add({ k: "text", x: x + 12, y: se + 11, text: `Source: ${search.label}`, font: "helvetica", style: "bold", size: T.small, color: C.muted });
  s.add({ k: "link", x: x + 12, y: se + 2, w: W - 24, h: 12, url: search.href });
  y += sh + 12;
  // The scorer, with a QR code.
  const ph = 58;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [253, 236, 236], r: 8 });
  s.add({ k: "qr", x: x + W - 50, y: y + 7, size: 44, modules: qrModules(toolUrl), color: C.ink });
  s.add({ k: "link", x: x + W - 52, y: y + 5, w: 48, h: 48, url: toolUrl });
  s.add({ k: "text", x: x + 12, y: y + 19, text: "Score your listing for free", font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 12, y + 24, W - 80, `Get a score out of 100 and your top 3 fixes, made on your device: ${site}${toolPath}`, { size: T.small + 0.5, color: C.body });
  s.add({ k: "link", x: x + 12, y: y + 24, w: W - 80, h: 24, url: toolUrl });
  y += ph + 10;
  y = s.text(x, y, W, disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Page 3");
  const doc = s.finish();
  if (doc.pages.length !== 3) throw new Overflow(`The checklist must be 3 pages (it's ${doc.pages.length}).`);
  return doc;
}
