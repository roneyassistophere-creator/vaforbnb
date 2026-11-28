/**
 * Resource 2, the UK safety checklist for holiday lets: the document's exact
 * content (PDF, Word, spreadsheet) and its 3-page A4 layout. Labels are exact:
 * LAW = a legal requirement; SCOTLAND LICENCE = a condition of Scotland's
 * short-term let licence; GOOD PRACTICE = recommended, not a legal requirement.
 * Never upgrade GOOD PRACTICE to LAW. Items marked `verify` are listed in the
 * record's VERIFY list, which blocks publishing until they're confirmed.
 */
import QRCode from "qrcode";
import type { Doc, Measure } from "@/lib/tools/print-layout";
import { BOTTOM, C, M, Sheet, T, W, type Badge, type Task } from "../print/template";

export const slug = "uk-safety-checklist";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const checkedOn = "28 November 2026";
export const navy: [number, number, number] = [20, 33, 43];

export const title = "UK safety checklist for holiday lets";
export const subtitle = "For Airbnb, short lets and serviced accommodation in England, Wales, Scotland and Northern Ireland";
export const fields = ["Property", "Address and postcode", "Nation", "Checked by", "Date"];
export const warning = "Start with every item marked LAW. If anything is missing, fix it before your next guest arrives.";

export type Item = Task & { badges: Badge[]; verify?: string };
export type Sec = { title: string; items: Item[] };

const law = (note?: string): Badge => ({ k: "law", ...(note ? { note } : {}) });
const scot = (note?: string): Badge => ({ k: "scot", ...(note ? { note } : {}) });
const good = (note?: string): Badge => ({ k: "good", ...(note ? { note } : {}) });
const i = (text: string, badges: Badge[], icon?: Task["icon"], verify?: string): Item => ({ text, badges, ...(icon ? { icon } : {}), ...(verify ? { verify } : {}) });

export const fire: Sec = {
  title: "Fire safety",
  items: [
    i("Written fire risk assessment in place, acted on, and reviewed (usually yearly and after any change)", [law()], "calendar"),
    i("Smoke alarms fitted in line with your fire risk assessment (for example on every floor and in escape routes)", [law("as required by your fire risk assessment")]),
    i("In Scotland: interlinked smoke and heat alarms as required by the licence", [scot()], undefined, "Scotland interlinked alarm wording"),
    i("Heat alarm in the kitchen", [good(), scot("in Scotland")]),
    i("Every alarm present, working and not covered or removed", [good()], "shield"),
    i("Fire blanket in the kitchen", [good("or as your fire risk assessment requires")], "shield"),
    i("Fire extinguisher where your fire risk assessment says, with the pressure gauge in the green", [good()], "shield"),
    i("Escape routes and exits clear of furniture, bikes and bins", [law("part of your fire risk assessment")], "shield"),
    i("Exit doors open from inside without a key (thumb-turn locks)", [good()]),
    i("Fire escape plan and “what to do in a fire” notice for guests", [good()]),
    i("Sofas, mattresses and upholstered furniture carry permanent fire safety labels", [law()]),
    i("No candles or open flames provided, or clear rules if you allow them", [good()]),
  ],
};

export const gas: Sec = {
  title: "Gas, heating and carbon monoxide",
  items: [
    i("Gas safety check by a Gas Safe registered engineer every 12 months; record kept", [law("if you have gas")], "calendar"),
    i("Carbon monoxide alarm in every room with a fuel-burning appliance (boiler, gas fire, log burner)", [good(), scot("in Scotland")], undefined, "CO alarm label outside Scotland, and the Scotland CO wording"),
    i("Boiler and appliance vents and flues not blocked", [good()], "shield"),
    i("Chimney swept at least once a year if you have an open fire or log burner", [good()], "calendar"),
    i("Boiler serviced in line with the manufacturer’s advice", [good()], "calendar"),
    i("Guests know where to turn off the gas, and what to do if they smell gas (in your welcome guide)", [good()]),
  ],
};

export const electrical: Sec = {
  title: "Electrical safety",
  items: [
    i("Electrical Installation Condition Report (EICR) by a qualified electrician; use the next inspection date on the report", [scot(), good("elsewhere")], "calendar"),
    i("Portable appliance testing (PAT) for appliances you provide", [scot(), good("elsewhere")], "calendar"),
    i("No damaged plugs, cables or sockets; nothing overloaded", [good()], "shield"),
    i("RCD (trip switch) tested using its test button, as the manufacturer advises", [good()], "calendar"),
    i("Electrical appliances have their instructions or a simple guide", [good()]),
  ],
};

export const water: Sec = {
  title: "Water safety",
  items: [
    i("Legionella risk assessment in place and reviewed", [law()], "calendar"),
    i("After the property has been empty, run taps and showers before guests arrive, as your legionella risk assessment sets out", [good()], "shield"),
    i("Hot water stored hot at the cylinder (around 60°C) and taps not dangerously hot at the outlet", [good()], undefined, "Hot water temperature figure (60°C) against HSE guidance"),
    i("Shower heads cleaned and descaled regularly", [good()]),
  ],
};

export const inside: Sec = {
  title: "Hazards inside",
  items: [
    i("Window blind cords tied up or fitted with safety devices", [good()]),
    i("Window restrictors on upper-floor windows where children could fall", [good()]),
    i("Stairs have secure handrails, and nothing to trip over", [good()], "shield"),
    i("Heavy furniture and TVs fixed or stable so they can’t tip", [good()]),
    i("Glass doors and low glass panels are safety glass or clearly marked", [good()]),
    i("Cots, high chairs and stair gates in good condition and meeting current safety standards", [good()]),
    i("First aid kit stocked and easy to find", [good()], "shield"),
    i("Cleaning chemicals stored out of reach of children", [good()]),
  ],
};

export const outside: Sec = {
  title: "Outside and extras",
  items: [
    i("Hot tub: secure, lockable cover; water tested and treated; chemicals locked away; safety rules shown", [good()], undefined, "Hot tub item against HSE hot tub guidance"),
    i("Pool or pond: fenced or covered where children could reach it", [good()]),
    i("BBQ and fire pit: stable, away from buildings, with safety instructions", [good()]),
    i("Paths, steps and the entrance are well lit and not slippery", [good()]),
    i("Balconies and decking secure, with railings in good repair", [good()]),
  ],
};

export const guestInfo: Sec = {
  title: "Guest safety information",
  items: [
    i("Full address and postcode, for emergency services", [good()]),
    i("Emergency numbers (999 or 112, NHS 111 or NHS 24 in Scotland, gas emergency line)", [good()]),
    i("Fire escape plan and where the fire blanket, extinguisher and first aid kit are", [good()]),
    i("How to turn off gas, water and electricity", [good()]),
    i("How to contact you about a problem", [good()]),
  ],
};
export const guestInfoNote = "for the welcome guide";
export const guestTip = "Our free Welcome guide builder adds an emergencies page automatically.";

export const logTitle = "Certificate and dates log";
export const logColumns = ["Check", "Label", "Last done", "Next due", "Certificate or record kept? (Y/N)"];
export const logRows: [string, string][] = [
  ["Fire risk assessment review", "LAW"],
  ["Gas safety check (12 months)", "LAW if gas"],
  ["EICR", "Scotland licence / good practice"],
  ["Portable appliance testing", "Scotland licence / good practice"],
  ["Legionella risk assessment review", "LAW"],
  ["Smoke and CO alarm test", "good practice"],
  ["Fire extinguisher service", "good practice"],
  ["Chimney sweep", "good practice"],
  ["Boiler service", "good practice"],
  ["Insurance renewal", "good practice"],
  ["Other: ______", ""],
];

export const actionsTitle = "Actions needed";
export const actionFields = ["What’s missing", "Who will fix it", "By when"];
export const signOffTitle = "Sign-off";
export const signOffFields = ["Checked by", "Signature", "Date", "Next full check due"];

export const checkerUrl = `https://www.${site}/free-tools/uk-short-let-compliance-checker`;
export const makeItYours = {
  title: "Make it yours",
  lines: [`Get reminders for every due date: ${site}/free-tools/holiday-let-certificate-reminders`, `Check which rules apply to your property: ${site}/free-tools/uk-short-let-compliance-checker`],
};
export const disclaimer = `A general safety checklist for UK short lets, not legal advice. It doesn’t replace your fire risk assessment or the advice of qualified engineers. Rules differ in England, Wales, Scotland and Northern Ireland, and your council may add conditions. Checked ${checkedOn}.`;
export const sourcesLine = `Checked against official guidance on ${checkedOn}. Full sources: ${site}/free-resources/uk-safety-checklist`;

export const sections = [fire, gas, electrical, water, inside, outside, guestInfo];
export const allItems = () => sections.flatMap((s) => s.items.map((x) => ({ ...x, section: s.title })));
/** VERIFY items carried in the document (the record adds the page-only ones). */
export const verifyItems = () => [...new Set(allItems().flatMap((x) => (x.verify ? [x.verify] : [])))];

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** The 3 pages; throws if anything doesn't fit, so headings always stay with their items. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Stay legal", accent: navy, version, site });
  const x = M.x;
  const section = (y: number, sec: Sec, note?: string) => {
    let yy = s.heading(x, y, W, { title: sec.title, note });
    for (const it of sec.items) yy = s.labelled(x, yy, W, it);
    return yy + 8;
  };

  /* Page 1 */
  let y = s.newPage();
  s.add({ k: "text", x, y: y + T.title, text: title, font: "helvetica", style: "bold", size: T.title, color: C.ink });
  y += T.title + 6;
  y = s.text(x, y, W, subtitle, { size: T.sub - 0.5, color: C.body });
  y += 8;
  const fw = [0.22, 0.32, 0.13, 0.18, 0.15].map((f) => f * (W - 4 * 10));
  let fx = x;
  fields.forEach((f, k) => {
    s.field(fx, y, fw[k], f, 1, 14);
    fx += fw[k] + 10;
  });
  y += 38;
  // Label legend: one row per label, then the icons.
  const legendH = 52;
  s.add({ k: "rect", x, y, w: W, h: legendH, fill: C.cream, r: 5 });
  s.add({ k: "text", x: x + 10, y: y + 15, text: "Labels:", font: "helvetica", style: "bold", size: T.small + 0.5, color: C.ink });
  const legendRows = [
    ["law", "a legal requirement"],
    ["scot", "a condition of Scotland’s short-term let licence"],
    ["good", "recommended, not a legal requirement"],
  ] as const;
  legendRows.forEach(([kind, label], k) => {
    const by = y + 6 + k * 14;
    s.badge(kind, x + 52, by);
    s.add({ k: "text", x: x + 52 + 96, y: by + 8.4, text: `= ${label}`, font: "helvetica", style: "normal", size: T.small, color: C.ink });
  });
  const ix = x + W - 190;
  s.icon("shield", ix, y + 7, 11);
  s.add({ k: "text", x: ix + 15, y: y + 15.5, text: "= check at every turnover", font: "helvetica", style: "normal", size: T.small, color: C.ink });
  s.icon("calendar", ix, y + 23, 11);
  s.add({ k: "text", x: ix + 15, y: y + 31.5, text: "= has a due date (record it on page 3)", font: "helvetica", style: "normal", size: T.small, color: C.ink });
  y += legendH + 8;
  // Warning box (coral outline).
  const wl = measure.lines(warning, "helvetica", "bold", T.body, W - 24);
  const wh = wl.length * 12.4 + 12;
  s.add({ k: "rect", x, y, w: W, h: wh, stroke: C.coral, lineWidth: 1.4, r: 5 });
  s.text(x + 12, y + 4, W - 24, warning, { bold: true });
  y += wh + 14;
  y = section(y, fire);
  s.check(y - 8, "Page 1");

  /* Page 2 */
  y = s.newPage();
  for (const sec of [gas, electrical, water, inside]) y = section(y, sec);
  s.check(y - 8, "Page 2");

  /* Page 3 */
  y = s.newPage();
  y = section(y, outside);
  y = section(y, guestInfo, guestInfoNote);
  y = s.text(x + 30, y - 6, W - 30, `Tip: ${guestTip}`, { size: T.small + 0.5, color: C.body }) + 8;
  y = s.heading(x, y, W, { title: logTitle });
  y = s.table(x, y, [W - 363, 118, 60, 60, 125], logColumns, logRows.map(([c, l]) => [c, l, "", "", ""]), { writeIn: [2, 3, 4], size: T.small + 0.5 });
  // Actions and sign-off side by side.
  const half = (W - 20) / 2;
  let ya = s.heading(x, y, half, { title: actionsTitle });
  for (const f of actionFields) ya = s.field(x, ya - 4, half, f, 1, 14);
  let ys = s.heading(x + half + 20, y, half, { title: signOffTitle });
  for (let k = 0; k < signOffFields.length; k += 2) ys = Math.max(s.field(x + half + 20, ys - 4, (half - 10) / 2, signOffFields[k], 1, 14), s.field(x + half + 20 + (half + 10) / 2, ys - 4, (half - 10) / 2, signOffFields[k + 1], 1, 14));
  y = Math.max(ya, ys) + 6;
  // Make it yours, with a QR code to the compliance checker.
  const ph = 54;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [232, 238, 243], r: 8 });
  s.add({ k: "rect", x: x + 7, y: y + 5, w: 44, h: 44, fill: C.white, r: 3 });
  s.add({ k: "qr", x: x + 9, y: y + 7, size: 40, modules: qrModules(checkerUrl), color: C.ink });
  s.add({ k: "text", x: x + 62, y: y + 16, text: makeItYours.title, font: "helvetica", style: "bold", size: T.h, color: C.ink });
  let my = y + 19;
  for (const l of makeItYours.lines) my = s.text(x + 62, my, W - 72, l, { size: T.small + 0.5 });
  y += ph + 8;
  y = s.text(x, y, W, disclaimer, { size: T.tiny + 0.5, color: C.muted });
  y = s.text(x, y + 1, W, sourcesLine, { size: T.tiny + 0.5, color: C.muted });
  s.check(y, "Page 3");
  if (y > BOTTOM) throw new Error("Page 3 overflow");
  return s.finish();
}
