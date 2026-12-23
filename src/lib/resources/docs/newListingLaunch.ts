/**
 * The New listing launch checklist: everything to check before a new short
 * let goes live, on launch day, through the first bookings and after the
 * first month. Step 12 of the New host starter pack. Shared text, one source:
 * the pricing steps and the review do's and don'ts are the UK host
 * guidebook's; every free tool and resource is named from the tools catalogue
 * and the resource list. 2 A4 pages, plus Word and Excel.
 */
import QRCode from "qrcode";
import { brand } from "@/config/brand";
import { toolBySlug } from "@/content/tools/catalog";
import { resourceSeed } from "@/data/resources.seed";
import type { Doc, Measure, RGB } from "@/lib/tools/print-layout";
import { C, M, Overflow, Sheet, T, W, type Section, type Task } from "../print/template";
import { pricingSteps, reviewAdvice } from "./ukHostGuidebook";

export const slug = "new-listing-launch-checklist";
export const version = "1.1";
export const site = brand.domain;
export const title = "New listing launch checklist";
export const subtitle = "Everything to check before, on and after launch day";
export const coral: RGB = C.coral;
export const packPath = "/free-resources/packs/new-host-pack";
export const packUrl = `https://www.${site}${packPath}`;
const v = version.replace(".", "-");
export const files = { pdf: `vaforbnb-${slug}-v${v}.pdf`, docx: `vaforbnb-${slug}-v${v}.docx`, xlsx: `vaforbnb-${slug}-v${v}.xlsx` };
export const fields = ["Property", "Launch date", "Platforms"];
export const how = `Work through it in order and tick each step. Where a free tool or resource helps, it's named after the step: find them all at ${site}/free-resources and ${site}/free-tools.`;

/** "the free Cleaning fee calculator" / "the free Cleaning checklist", from the catalogue and the resource list. */
export const tool = (s: string) => toolBySlug(s)!.name;
export const resource = (s: string) => resourceSeed.find((r) => r.slug === s)!.title;
const uses = (text: string, ...names: string[]) => `${text} Use: ${names.join(", ")}.`;
const t = (text: string, icon?: Task["icon"]): Task => ({ text, ...(icon ? { icon } : {}) });

export const property: Section = {
  title: "Before you publish: the property",
  tasks: [
    t(uses("Check which rules apply to your property and your nation, and do each one.", tool("uk-short-let-compliance-checker"), resource("uk-short-let-compliance-checklist")), "shield"),
    t(uses("Do the safety checks: fire, gas, electrical and water.", resource("uk-safety-checklist")), "shield"),
    t("Get insurance for paying guests, and check what it needs from you.", "shield"),
    t(uses("Set up your guest register before the first arrival.", tool("guest-register-template")), "shield"),
    t(uses("Book and brief your cleaner, with your checklist and the photos you want.", resource("cleaning-checklist"), resource("cleaner-onboarding-pack"))),
    t(uses("Stock linen, towels and supplies for the first few stays.", tool("linen-and-supplies-calculator"))),
    t(uses("Put the house rules and welcome book, with its safety page, in the property.", resource("house-rules-template"), resource("welcome-book-template"))),
    t(uses("Test check-in yourself: the lock or key safe works, and there's a backup.", resource("check-in-check-out-guide"))),
  ],
};

export const listing: Section = {
  title: "Before you publish: the listing",
  tasks: [
    t(uses("Audit your listing and make your top 3 fixes.", resource("listing-audit-checklist"), tool("airbnb-ai-readiness-score"))),
    t(uses("Take or book your photos, and caption every one.", resource("photo-shoot-prep-checklist"), tool("airbnb-photo-shot-list")), "camera"),
    t("Tick every amenity you really have, and nothing you don't."),
    t("Set check-in and check-out times, the maximum number of guests and your house rules."),
    t("Choose a cancellation policy you can stick to."),
    t(uses("Schedule your guest messages, from booking confirmation to the thank you.", resource("guest-message-templates"))),
  ],
};

/** The guidebook's pricing steps, less the monthly check (that's "After the first month"). */
export const pricing: Section = {
  title: "Before you publish: price and calendar",
  tasks: [
    ...pricingSteps.slice(0, 5).map((p, i) => t(i === 2 ? uses(p, tool("airbnb-cleaning-fee-calculator")) : i === 3 ? uses(p, tool("long-stay-discount-calculator")) : p)),
    t("Block the dates you can't host, and choose how far ahead guests can book.", "calendar"),
    t("If you list on more than one platform, connect the calendars and test them with a dummy block.", "calendar"),
  ],
};

export const launchDay: Section = {
  title: "Launch day",
  tasks: [
    t("Publish your listing."),
    t("Find it as a guest would, signed out, on a phone. Check the cover photo, title and price."),
    t("Check the total for a sample stay, including cleaning and any other compulsory fees."),
    t("Read your scheduled messages through once more: dates, times, codes and links."),
    t("Tell your cleaner and your backup contact you're live."),
    t("Turn on notifications, and reply to enquiries quickly during your hours."),
  ],
};

/** The guidebook's review do's (the listing one is covered above). */
export const firstBookings: Section = {
  title: "Your first bookings",
  tasks: [
    ...reviewAdvice.do.slice(1).map((d) => t(`${d}.`)),
    t(uses("Record every booking and cost from day one.", resource("short-let-finance-sheet"))),
  ],
};
export const never = `Never: ${reviewAdvice.dont.map((d, i) => (i === 0 ? d : d[0].toLowerCase() + d.slice(1))).join("; ")}.`;

export const firstMonth: Section = {
  title: "After the first month",
  tasks: [
    t(uses(pricingSteps[5], tool("occupancy-adr-revpar-calculator")), "calendar"),
    t("Audit your listing again, using what guests said and asked."),
    t(uses("Write down what went wrong, and turn the fixes into routines.", resource("sop-starter-pack"))),
  ],
};

export const sections: Section[] = [property, listing, pricing, launchDay, firstBookings, firstMonth];

export const legend: { icon: "shield" | "camera" | "calendar"; label: string }[] = [
  { icon: "shield", label: "Legal or safety" },
  { icon: "camera", label: "Photos" },
  { icon: "calendar", label: "Calendar" },
];

export const disclaimer = "General guidance for launching a short let in the UK. The rules depend on your nation, council, lease, mortgage and insurer: check what applies to you. Each booking platform has its own settings and rules.";

/** Every task, in order, with its section (the Word and Excel versions use this). */
export const allTasks = () => sections.flatMap((s) => s.tasks.map((x) => ({ area: s.title, text: x.text, icon: x.icon })));

const qrModules = (text: string) => {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => !!q.modules.get(r, c)));
};

/** The 2 pages. Throws (Overflow) if anything doesn't fit. */
export function layout(measure: Measure): Doc {
  const s = new Sheet(measure, { title, job: "Get more bookings", accent: coral, version, site });
  const x = M.x;
  const small = T.small + 0.5;

  /* Page 1: the fields, the key, the property, the listing, price and calendar */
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
  for (const sec of [property, listing, pricing]) y = s.section(x, y, W, sec);
  s.check(y - 9, "Page 1");

  /* Page 2: launch day, first bookings, the first month, the pack */
  y = s.newPage();
  for (const sec of [launchDay, firstBookings]) y = s.section(x, y, W, sec);
  y = s.text(x, y - 6, W, never, { size: small, bold: true, color: C.ink }) + 14;
  y = s.section(x, y, W, firstMonth);
  const ph = 58;
  s.add({ k: "rect", x, y, w: W, h: ph, fill: [253, 236, 236], r: 8 });
  s.add({ k: "qr", x: x + W - 50, y: y + 7, size: 44, modules: qrModules(packUrl), color: C.ink });
  s.add({ k: "link", x: x + W - 52, y: y + 5, w: 48, h: 48, url: packUrl });
  s.add({ k: "text", x: x + 12, y: y + 19, text: "Part of the New host starter pack", font: "helvetica", style: "bold", size: T.h, color: C.ink });
  s.text(x + 12, y + 24, W - 80, `A 4-week launch plan with every checklist, template and tool in order: ${site}${packPath}`, { size: small, color: C.body });
  s.add({ k: "link", x: x + 12, y: y + 24, w: W - 80, h: 24, url: packUrl });
  y += ph + 10;
  y = s.text(x, y, W, disclaimer, { size: T.small, color: C.muted });
  s.check(y, "Page 2");
  const doc = s.finish();
  if (doc.pages.length !== 2) throw new Overflow(`The checklist must be 2 pages (it's ${doc.pages.length}).`);
  return doc;
}
