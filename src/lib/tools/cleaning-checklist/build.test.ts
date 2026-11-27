import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { makeHandoff } from "../handoff";
import {
  approvedLanguages,
  buildChecklist,
  checklistHandoffData,
  checklistText,
  coverage,
  defaultSetup,
  duplicateProperty,
  emptyEdits,
  estimateMinutes,
  formatEstimate,
  importSetup,
  moveItem,
  photoName,
  readContent,
  removeItem,
  resetOrder,
  summaryText,
  validateItem,
  validateLibrary,
  type HostEdits,
  type Library,
  type LibraryItem,
  type PropertyRec,
  type Setup,
} from ".";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const seed = readContent(figures);

type Raw = Omit<LibraryItem, "translations"> & { translations?: Record<string, string> };
const it_ = (x: Raw) => x as LibraryItem;
/** Test fixture with known minutes (20 items, Polish translated for 16 of them). */
const items: LibraryItem[] = [
  it_({ id: "arr-before", area: "arrival", text: "Before photos of each room as you find it", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], photo: "before", safety: false, minutes: 5, translations: { pl: "Zdjęcia przed" } }),
  it_({ id: "kit-fridge", area: "kitchen", text: "Empty and wipe the fridge", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { room: "kitchen" }, photo: "none", safety: false, minutes: 10, translations: { pl: "Opróżnij lodówkę" } }),
  it_({ id: "kit-dishwasher", area: "kitchen", text: "Run and empty the dishwasher", order: 2, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { appliance: "dishwasher" }, photo: "none", safety: false, minutes: 8 }),
  it_({ id: "kit-oven-deep", area: "kitchen", text: "Deep clean the oven", order: 3, frequency: "monthly", cleanTypes: ["turnover"], photo: "none", safety: false, minutes: 30, translations: { pl: "Piekarnik" } }),
  it_({ id: "bed-strip", area: "bedroom", text: "Strip and remake the bed", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { perBedroom: true }, photo: "after", safety: false, minutes: 12, translations: { pl: "Pościel łóżko" } }),
  it_({ id: "bed-sofa", area: "bedroom", text: "Make up the sofa bed", order: 2, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { perBedroom: true, bedType: "sofa-bed" }, photo: "none", safety: false, minutes: 5, translations: { pl: "Sofa" } }),
  it_({ id: "bed-pet", area: "bedroom", text: "Remove pet hair from the bed", order: 3, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { perBedroom: true, pets: true }, photo: "none", safety: false, minutes: 4, translations: { pl: "Sierść" } }),
  it_({ id: "bed-rotate", area: "bedroom", text: "Rotate the mattress", order: 4, frequency: "quarterly", cleanTypes: ["turnover"], appliesWhen: { perBedroom: true }, photo: "none", safety: false, minutes: 15, translations: { pl: "Materac" } }),
  it_({ id: "bath-clean", area: "bathroom", text: "Clean the toilet, sink and shower", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 20, translations: { pl: "Łazienka" } }),
  it_({ id: "bath-towels", area: "bathroom", text: "Fresh towels set out", order: 2, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { perBathroom: true }, photo: "after", safety: false, minutes: 3 }),
  it_({ id: "bath-grout", area: "bathroom", text: "Scrub the grout", order: 3, frequency: "weekly", cleanTypes: ["turnover"], appliesWhen: { perBathroom: true }, photo: "none", safety: false, minutes: 10, translations: { pl: "Fugi" } }),
  it_({ id: "liv-pet", area: "living", text: "Remove pet hair from sofas", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { pets: true }, photo: "none", safety: false, minutes: 6, translations: { pl: "Sofy" } }),
  it_({ id: "out-pet", area: "outdoor", text: "Check the garden for pet mess", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { pets: true }, photo: "none", safety: false, minutes: 4, translations: { pl: "Ogród" } }),
  it_({ id: "tub-chem", area: "hottub", text: "Test and record the water chemistry", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { extra: "hot-tub" }, photo: "after", safety: true, minutes: 10, translations: { pl: "Woda" } }),
  it_({ id: "fire-ash", area: "fireplace", text: "Empty cold ash", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], appliesWhen: { extra: "fireplace" }, photo: "none", safety: true, minutes: 5, translations: { pl: "Popiół" } }),
  it_({ id: "saf-alarms", area: "safety", text: "Smoke and CO alarms present and not covered", order: 1, frequency: "every-clean", cleanTypes: ["turnover", "prearrival"], photo: "none", safety: true, minutes: 2, translations: { pl: "Czujniki" } }),
  it_({ id: "saf-flush", area: "safety", text: "Run all taps and showers, and flush toilets", order: 2, frequency: "every-clean", cleanTypes: ["prearrival"], appliesWhen: { emptyAtLeastThreshold: true }, photo: "none", safety: true, minutes: 10, translations: { pl: "Krany" } }),
  it_({ id: "pre-heating", area: "arrival", text: "Check heating and hot water work", order: 2, frequency: "every-clean", cleanTypes: ["prearrival"], photo: "none", safety: false, minutes: 3, translations: { pl: "Ogrzewanie" } }),
  it_({ id: "fin-after", area: "final", text: "After photos of each finished room", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], photo: "after", safety: false, minutes: 5 }),
  it_({ id: "rep-damage", area: "report", text: "Damage found", order: 1, frequency: "every-clean", cleanTypes: ["turnover"], photo: "none", safety: false, minutes: 1 }),
];
const lib: Library = {
  ...seed,
  items,
  languages: [
    { ...seed.languages[0], code: "pl", approved: true },
    { ...seed.languages[0], code: "de", label: "Deutsch", approved: false },
  ],
};

/** Test 1 setup: 2 bedrooms (king, twin singles), 1 bathroom, kitchen with a dishwasher, no extras. */
const t1 = (over: Partial<Setup> = {}): Setup => ({
  ...defaultSetup(lib),
  propertyName: "Canal View Flat",
  bedrooms: [
    { name: "", bed: "king", ensuite: false },
    { name: "", bed: "twin", ensuite: false },
  ],
  bathrooms: 1,
  rooms: ["kitchen", "living"],
  appliances: ["dishwasher"],
  extras: [],
  ...over,
});
const ids = (s: Setup, e?: HostEdits, l = lib) => buildChecklist(s, l, e).sections.flatMap((x) => x.items.map((i) => i.id));

describe("1–3. rooms, appliances and extras", () => {
  it("1. bedrooms twice with titles, bathroom once, dishwasher in, no extras", () => {
    const c = buildChecklist(t1(), lib);
    const beds = c.sections.filter((s) => s.area === "bedroom");
    expect(beds.map((s) => s.title)).toEqual(["Bedroom 1 (king)", "Bedroom 2 (twin singles)"]);
    expect(beds.every((s) => s.items.some((i) => i.id === "bed-strip"))).toBe(true);
    expect(c.sections.filter((s) => s.area === "bathroom").map((s) => s.title)).toEqual(["Bathroom"]);
    expect(ids(t1())).toContain("kit-dishwasher");
    expect(ids(t1()).filter((x) => ["tub-chem", "bed-pet", "liv-pet", "out-pet", "fire-ash"].includes(x))).toEqual([]);
  });
  it("2. hot tub and pets add their tasks where the library puts them", () => {
    const c = buildChecklist(t1({ extras: ["hot-tub"], pets: true }), lib);
    const area = (a: string) => c.sections.filter((s) => s.area === a).flatMap((s) => s.items.map((i) => i.id));
    expect(area("hottub")).toEqual(["tub-chem"]);
    expect(area("bedroom").filter((x) => x === "bed-pet")).toHaveLength(2);
    expect(area("living")).toContain("liv-pet");
    expect(area("outdoor")).toContain("out-pet");
  });
  it("3. no dishwasher, no dishwasher task", () => {
    expect(ids(t1({ appliances: [] }))).not.toContain("kit-dishwasher");
  });
});

describe("4–5. clean types", () => {
  it("4. deep clean adds the weekly, monthly and quarterly items (+4 here)", () => {
    expect(buildChecklist(t1({ cleanType: "deep" }), lib).counts.tasks - buildChecklist(t1(), lib).counts.tasks).toBe(4);
  });
  it("5. pre-arrival: run taps after 10 days empty (threshold 7), not after 3", () => {
    expect(lib.rules.prearrival.emptyDays).toBe(7);
    const c = buildChecklist(t1({ cleanType: "prearrival", emptyDays: 10 }), lib);
    expect(c.sections.find((s) => s.area === "safety")!.items.find((i) => i.id === "saf-flush")).toMatchObject({ safety: true });
    expect(ids(t1({ cleanType: "prearrival", emptyDays: 3 }))).not.toContain("saf-flush");
  });
});

describe("6. ordering", () => {
  it("area order, then item order; custom order persists; reset restores", () => {
    const c = buildChecklist(t1(), lib);
    const areaOrder = lib.areas.map((a) => a.id);
    const seen = c.sections.map((s) => areaOrder.indexOf(s.area));
    expect([...seen].sort((a, b) => a - b)).toEqual(seen);
    const kitchen = c.sections.find((s) => s.area === "kitchen")!;
    expect(kitchen.items.map((i) => i.id)).toEqual(["kit-fridge", "kit-dishwasher"]);
    const edits = moveItem(emptyEdits(), kitchen, "kit-dishwasher@kitchen", -1);
    const again = JSON.parse(JSON.stringify(edits)) as HostEdits; // saved on the device and read back
    expect(buildChecklist(t1(), lib, again).sections.find((s) => s.area === "kitchen")!.items.map((i) => i.id)).toEqual(["kit-dishwasher", "kit-fridge"]);
    expect(buildChecklist(t1(), lib, resetOrder(again)).sections.find((s) => s.area === "kitchen")!.items.map((i) => i.id)).toEqual(["kit-fridge", "kit-dishwasher"]);
  });
});

describe("7. photo points", () => {
  it("before photos off: before icons hidden, only after photos counted", () => {
    const on = buildChecklist(t1(), lib);
    expect([on.counts.before, on.counts.after]).toEqual([1, 4]);
    const off = buildChecklist(t1({ options: { ...t1().options, before: false } }), lib);
    expect(off.counts.photos).toBe(4);
    expect(off.counts.before).toBe(0);
    expect(off.sections.flatMap((s) => s.items).find((i) => i.id === "arr-before")!.photo).toBe("none");
  });
});

describe("8. removing a safety item", () => {
  it("is counted in Safety checks removed", () => {
    const e = removeItem(emptyEdits(), "saf-alarms@safety");
    const c = buildChecklist(t1(), lib, e);
    expect(c.removedSafety).toBe(1);
    expect(c.sections.find((s) => s.area === "safety")).toBeUndefined();
  });
});

describe("9. time estimate", () => {
  it("148 fixture minutes → about 2 h 30 m", () => {
    const c = buildChecklist(t1({ cleanType: "deep" }), lib);
    expect(c.minutes).toBe(148);
    expect(estimateMinutes(c.sections.flatMap((s) => s.items))).toBe(148);
    expect(c.estimate).toBe("about 2 h 30 m");
    expect([formatEstimate(43), formatEstimate(60), formatEstimate(122)]).toEqual(["about 45 m", "about 1 h", "about 2 h"]);
  });
});

describe("10. language", () => {
  it("Polish at 80%: translated items in Polish, the rest in English marked (EN); unapproved languages aren't offered", () => {
    expect(coverage(lib, "pl")).toBe(0.8);
    const c = buildChecklist(t1({ language: "pl" }), lib);
    const all = c.sections.flatMap((s) => s.items);
    expect(all.find((i) => i.id === "bed-strip")).toMatchObject({ text: "Pościel łóżko", en: false });
    expect(all.find((i) => i.id === "kit-dishwasher")).toMatchObject({ text: "Run and empty the dishwasher", en: true });
    expect(c.partial).toBe(true);
    expect(checklistText(c, t1({ language: "pl" }), emptyEdits(), lib)).toContain("[ ] Run and empty the dishwasher (EN)");
    expect(c.sections.find((s) => s.area === "kitchen")!.title).toBe("Kuchnia");
    expect(approvedLanguages(lib).map((l) => l.code)).toEqual(["pl"]);
    expect(buildChecklist(t1({ language: "de" }), lib).sections.flatMap((s) => s.items).every((i) => !i.en)).toBe(true);
  });
  it("the seed Polish draft isn't offered until approved", () => {
    expect(approvedLanguages(seed)).toEqual([]);
  });
});

describe("11. summary text", () => {
  it("matches the exact format", () => {
    expect(summaryText({ property: "Canal View Flat", cleanType: "turnover", date: "2027-03-14", start: "11:05", finish: "13:20", done: 42, total: 44, photoDone: 9, photoTotal: 9, issues: ["Broken mug (kitchen)"], lowStock: ["toilet roll"] }, seed)).toBe(
      "Turnover complete – Canal View Flat – Sun 14 Mar 2027, 11:05–13:20. Tasks: 42 of 44 done. After photos: 9 of 9. Issues: Broken mug (kitchen). Low stock: toilet roll.",
    );
    expect(summaryText({ property: "X", cleanType: "turnover", date: "2027-03-14", start: "09:00", finish: "10:00", done: 1, total: 1, photoDone: 0, photoTotal: 0, issues: [], lowStock: [] }, seed)).toContain("Issues: None. Low stock: None.");
    expect(photoName("2027-03-14", "Canal View Flat", "Kitchen", "after", seed)).toBe("2027-03-14_CanalViewFlat_Kitchen_after");
  });
});

describe("12–13. shared device format", () => {
  it("12. par levels from the Linen and supplies calculator fill the restock table", () => {
    const h = makeHandoff("linen-par", "linen-and-supplies-calculator", { items: [{ name: "Toilet roll", par: 6 }, { name: "Bath towels", par: 8 }] });
    const r = importSetup(t1(), [h], lib);
    expect(r.setup.restock).toEqual([{ name: "Toilet roll", par: 6 }, { name: "Bath towels", par: 8 }]);
    expect(r.imported[0].tool).toBe("Linen and supplies calculator");
    expect(checklistText(buildChecklist(r.setup, lib), r.setup, emptyEdits(), lib)).toContain("Bath towels: keep at least 8");
  });
  it("13. the time estimate goes out in hours", () => {
    const c = buildChecklist(t1({ cleanType: "deep" }), lib);
    const h = makeHandoff("cleaning-checklist", "cleaning-checklist-generator", checklistHandoffData(c, t1()));
    expect(h.data).toMatchObject({ minutes: 148, hours: 2.47 });
  });
  it("rooms from the Photo shot list planner fill an untouched setup only", () => {
    const h = makeHandoff("property-rooms", "airbnb-photo-shot-list", { bedrooms: 2, beds: ["king", "twin"], ensuites: [true, false], bathrooms: 1, rooms: ["kitchenDiner", "living"], appliances: ["dishwasher", "washer"], extras: ["hotTub"] });
    const r = importSetup(defaultSetup(lib), [h], lib);
    expect(r.setup.bedrooms).toEqual([{ name: "", bed: "king", ensuite: true }, { name: "", bed: "twin", ensuite: false }]);
    expect(r.setup.extras).toEqual(["hot-tub"]);
    expect(importSetup({ ...defaultSetup(lib), bathrooms: 3 }, [h], lib).setup.bathrooms).toBe(3);
  });
});

describe("14. admin validation", () => {
  it("unknown appliesWhen key, missing area, order or frequency", () => {
    const ok = seed.items[0];
    expect(validateItem(ok, seed)).toEqual([]);
    expect(validateItem({ ...ok, appliesWhen: { swimmingPool: true } }, seed)[0]).toContain("“swimmingPool” isn't a known setup key");
    expect(validateItem({ ...ok, area: "" }, seed).join(" ")).toContain("known area");
    expect(validateItem({ ...ok, order: undefined as unknown as number }, seed).join(" ")).toContain("order");
    expect(validateItem({ ...ok, frequency: undefined as unknown as "weekly" }, seed).join(" ")).toContain("frequency");
    expect(validateLibrary(seed)).toEqual([]);
  });
});

describe("15. stored content drives the output", () => {
  it("task text, minutes, frequency and translations", () => {
    const raw = (figures["cleaningChecklist.library"].value as { json: Library }).json;
    const changed: Figures = {
      ...figures,
      "cleaningChecklist.library": {
        ...figures["cleaningChecklist.library"],
        value: { json: { ...raw, items: raw.items.map((x) => (x.id === "kit-fridge" ? { ...x, text: "Fridge: changed", minutes: 99 } : x.id === "kit-oven-deep" ? { ...x, frequency: "every-clean" as const } : x)), languages: raw.languages.map((l) => ({ ...l, approved: true })) } },
      },
    };
    const c2 = readContent(changed);
    const s = { ...t1(), appliances: ["oven", "dishwasher"] };
    const list = buildChecklist(s, c2);
    const all = list.sections.flatMap((x) => x.items);
    expect(all.find((i) => i.id === "kit-fridge")!.text).toBe("Fridge: changed");
    expect(all.find((i) => i.id === "kit-oven-deep")).toBeTruthy();
    expect(list.minutes - buildChecklist(s, seed).minutes).toBe(99 - 5 + 30);
    expect(buildChecklist({ ...s, language: "pl" }, c2).sections.flatMap((x) => x.items).find((i) => i.id === "kit-fridge")!.text).toBe("Opróżnij i przetrzyj lodówkę; wyrzuć jedzenie gości");
  });
});

describe("16. duplicate checklist", () => {
  it("an independent copy with the host's edits", () => {
    const p: PropertyRec = { id: "a", name: "Flat 1", setup: t1(), edits: { ...emptyEdits(), texts: { "kit-fridge@kitchen": "Fridge, my way" }, quirks: "Dryer filter behind the panel" }, history: [] };
    const copy = duplicateProperty(p);
    expect(copy.edits.texts["kit-fridge@kitchen"]).toBe("Fridge, my way");
    copy.edits.quirks = "Changed";
    copy.setup.bedrooms.push({ name: "", bed: "single", ensuite: false });
    expect(p.edits.quirks).toBe("Dryer filter behind the panel");
    expect(p.setup.bedrooms).toHaveLength(2);
    expect(copy.name).toBe("Flat 1 (copy)");
  });
});

describe("the seed library", () => {
  it("has the brief's seed tasks, every area and extra covered", () => {
    const text = (id: string) => seed.items.find((i) => i.id === id)?.text;
    expect(text("arr-before")).toBe("Before photos of each room as you find it");
    expect(text("kit-dishwasher")).toBe("Run and empty the dishwasher; put dishes away");
    expect(text("bed-strip")).toBe("Strip and remake the bed with fresh linen");
    expect(text("saf-alarms")).toBe("Smoke and CO alarms present and not covered or removed");
    for (const a of seed.areas) expect(seed.items.some((i) => i.area === a.id)).toBe(true);
    for (const x of seed.extras) expect(seed.items.some((i) => i.appliesWhen?.extra === x.id)).toBe(true);
    for (const t of seed.cleanTypes) expect(buildChecklist({ ...defaultSetup(seed), cleanType: t.id, emptyDays: 10 }, seed).counts.tasks).toBeGreaterThan(3);
  });
});
