import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { formatTime } from "../format";
import { makeHandoff } from "../handoff";
import { defaultAnswers } from "../house-rules/answers";
import { buildRules, readContent as hrContent, rulesHandoff } from "../house-rules";
import {
  buildGuide,
  codeIssues,
  checkContent,
  defaultData,
  defaultSettings,
  duplicateGuide,
  emergencyNumbers,
  ensureContrast,
  exportReady,
  findCodes,
  fixAllCodes,
  fixCodes,
  guideIssues,
  guideStrength,
  guideText,
  importShared,
  moveSection,
  parseProject,
  projectFile,
  questionsAnswered,
  quickFacts,
  readContent,
  setSectionOn,
  sortPlaces,
  wifiQrString,
  type Content,
  type GuideData,
  type GuideRec,
} from ".";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const c = readContent(figures);
const settings = defaultSettings(c);

/** A guide with everything the strength meter weighs. */
function complete(): GuideData {
  const d = defaultData(c);
  return {
    ...d,
    nation: "england",
    cover: { ...d.cover, propertyName: "Canal View Flat", hostName: "Kazi" },
    arrival: { ...d.arrival, accessMethod: "keypad", parking: "Free on-street parking" },
    wifi: { ...d.wifi, name: "CanalView", password: "Sunny2026" },
    heating: { ...d.heating, howTo: "Press the boost button on the thermostat.", hotWater: "Hot water is on a timer, 6–9am and 5–10pm.", stopcock: "Under the kitchen sink", fuseBox: "In the hall cupboard" },
    kitchen: { ...d.kitchen, appliances: { oven: { on: true, note: "Turn the dial to the temperature." } } },
    bins: { ...d.bins, days: "Tuesday", location: "In the courtyard" },
    rules: { ...d.rules, maxGuests: "4" },
    safety: { ...d.safety, address: "Flat 2, 10 Lock Lane, Manchester", postcode: "M4 6DE", fireEscapeConfirmed: true, firstAid: "Kitchen drawer" },
    local: {
      places: [
        { id: "1", name: "Tesco Express", category: "supermarket", minutes: 4, mode: "walk", note: "" },
        { id: "2", name: "Piccadilly station", category: "transport", minutes: 10, mode: "walk", note: "" },
        { id: "3", name: "Canal Café", category: "coffee", minutes: 2, mode: "walk", note: "Great flat whites" },
      ],
    },
    contact: { ...d.contact, method: "platform", hours: "8am to 8pm" },
  };
}
const flat = (d: GuideData, s = settings, mode: "print" | "phone" = "print") => guideText(buildGuide(d, s, c, mode));

describe("1. required to export", () => {
  it("postcode, fire escape confirmation and a contact method are required, and listed", () => {
    expect(exportReady(complete()).ready).toBe(true);
    const ids = (d: GuideData) => exportReady(d).missing.map((m) => m.id);
    expect(ids({ ...complete(), safety: { ...complete().safety, postcode: "" } })).toEqual(["postcode"]);
    expect(ids({ ...complete(), safety: { ...complete().safety, postcode: "M46" } })).toEqual(["postcode"]);
    expect(exportReady({ ...complete(), safety: { ...complete().safety, postcode: "M46" } }).missing[0].label).toContain("valid UK postcode");
    expect(ids({ ...complete(), safety: { ...complete().safety, fireEscapeConfirmed: false } })).toEqual(["fireEscape"]);
    expect(ids({ ...complete(), contact: { ...complete().contact, method: "" } })).toEqual(["contact"]);
    expect(ids({ ...complete(), contact: { ...complete().contact, method: "direct" } })).toEqual(["contact"]);
    expect(ids(defaultData(c))).toEqual(["propertyName", "nation", "address", "postcode", "fireEscape", "contact"]);
    expect(exportReady(defaultData(c)).missing.every((m) => m.section && m.field)).toBe(true);
  });
});

describe("2. Safety and emergencies is locked", () => {
  it("can't be turned off, and stays in the output when moved", () => {
    const off = setSectionOn(settings, "safety", false, c);
    expect(off.off).not.toContain("safety");
    const moved = moveSection(moveSection({ ...settings, off: ["safety"] }, "safety", -1, c), "safety", -1, c);
    const ids = buildGuide(complete(), moved, c).map((s) => s.id);
    expect(ids).toContain("safety");
    expect(ids.indexOf("safety")).toBe(settings.order.indexOf("safety") - 2);
    expect(buildGuide(complete(), moved, c, "phone").map((s) => s.id)).toContain("safety");
  });
});

describe("3. emergency numbers by nation", () => {
  const nums = (n: Parameters<typeof emergencyNumbers>[0]) => emergencyNumbers(n, c).map((r) => r.number);
  it("England, Scotland, Northern Ireland", () => {
    expect(nums("england")).toEqual(["999 (or 112)", "NHS 111", "101", "105", "0800 111 999"]);
    expect(nums("scotland")).toContain("NHS 24 on 111");
    expect(nums("ni")).toContain(c.emergency.nations.ni.gas.number);
    expect(nums("ni")).not.toContain("0800 111 999");
    // 105 covers Great Britain only: Northern Ireland gets NIE Networks.
    expect(nums("ni")).toContain("03457 643 643");
    expect(nums("ni")).not.toContain("105");
  });
});

describe("4. codes guard", () => {
  it("blocks codes near code words, allows Wi-Fi passwords and flat numbers", () => {
    expect(findCodes("Key safe code 4821 by the door", c.checks).map((s) => s.text)).toEqual(["4821"]);
    expect(fixCodes("Key safe code 4821 by the door", c.checks)).toBe("Key safe code See your arrival message by the door");
    expect(findCodes("Keypad: #1234", c.checks).map((s) => s.text)).toEqual(["#1234"]);
    expect(findCodes("Wi-Fi password: Sunny2026", c.checks)).toEqual([]);
    expect(findCodes("Flat 12, 3rd floor", c.checks)).toEqual([]);
  });
  it("in any guide field, and the fix clears them all", () => {
    const d = { ...complete(), arrival: { ...complete().arrival, steps: ["Use the key safe, code 4821, by the door."] } };
    expect(codeIssues(d, c).map((i) => i.path)).toEqual(["arrival.steps.0"]);
    expect(codeIssues(complete(), c)).toEqual([]);
    expect(codeIssues(fixAllCodes(d, c), c)).toEqual([]);
  });
});

describe("5. Wi-Fi QR string", () => {
  it("escapes and handles open networks", () => {
    expect(wifiQrString("Canal;View", "a:b,c", "WPA")).toBe("WIFI:T:WPA;S:Canal\\;View;P:a\\:b\\,c;H:false;;");
    expect(wifiQrString("Cafe", "", "nopass")).toBe("WIFI:T:nopass;S:Cafe;H:false;;");
  });
});

describe("6. guide strength", () => {
  it("100 when complete; missing bins day and heating how-to from the stored weights", () => {
    expect(guideStrength(complete(), c.weights).percent).toBe(100);
    const w = (id: string) => c.weights.find((x) => x.id === id)!.weight;
    const total = c.weights.reduce((a, x) => a + x.weight, 0);
    const d = { ...complete(), bins: { ...complete().bins, days: "" }, heating: { ...complete().heating, howTo: "" } };
    expect(guideStrength(d, c.weights).percent).toBe(Math.round(((total - w("binsDay") - w("heatingHowTo")) / total) * 100));
  });
});

describe("7. questions answered", () => {
  it("Wi-Fi, check-in, check-out, emergency and contact → 5 of 12, each unanswered one links to its field", () => {
    const d0 = defaultData(c);
    const d: GuideData = { ...d0, nation: "england", wifi: { ...d0.wifi, name: "CanalView" }, arrival: { ...d0.arrival, accessMethod: "keypad" }, safety: { ...d0.safety, address: "10 Lock Lane", postcode: "M4 6DE" }, contact: { ...d0.contact, method: "platform" } };
    const q = questionsAnswered(d, c.questions);
    expect([q.count, q.total]).toEqual([5, 12]);
    expect(q.answered.map((x) => x.id)).toEqual(["wifi", "getIn", "checkout", "emergency", "contact"]);
    expect(q.unanswered.every((x) => x.fix.section && x.fix.field)).toBe(true);
    expect(q.unanswered.find((x) => x.id === "park")!.fix).toEqual({ section: "arrival", field: "parking" });
  });
});

describe("8. house rules import", () => {
  it("rules in section 8, assistance dogs and no parties present, 5 tasks warn", () => {
    const hc = hrContent(figures);
    const r = buildRules({ ...defaultAnswers(), propertyName: "Canal View Flat", pets: "yes", maxPets: 1, checkoutTasks: ["Load the dishwasher", "Take out the rubbish", "Strip the beds", "Close the windows", "Turn off the lights"] }, hc);
    const h = rulesHandoff(r, new Date("2026-11-27T10:00:00Z"));
    const got = importShared([{ kind: "house-rules", data: h.data }], complete(), c);
    expect(got.imported[0].tool).toBe("House rules generator");
    expect(got.data.rules.imported!.length).toBeGreaterThan(2);
    expect(got.data.checkout.tasks).toHaveLength(5);
    const rules = buildGuide(got.data, settings, c).find((s) => s.id === "rules")!;
    const text = guideText([rules]);
    expect(text).toMatch(/assistance dogs are always welcome/i);
    expect(text).toMatch(/part(y|ies)/i);
    expect(guideIssues(got.data, settings, c).map((i) => i.type)).toContain("tooManyTasks");
    // Short form also gets both lines.
    expect(guideText(buildGuide({ ...complete(), rules: { ...complete().rules, pets: "Pets welcome." } }, settings, c).filter((s) => s.id === "rules"))).toContain("Assistance dogs are always welcome.");
    expect(guideIssues({ ...complete(), rules: { ...complete().rules, pets: "Pets welcome." } }, settings, c).map((i) => i.type)).toContain("assistanceDogs");
  });
});

describe("9. content checks", () => {
  it("5 stars and 24/7 warn; discrimination blocks", () => {
    expect(checkContent("Please leave us 5 stars", c).map((i) => i.type)).toContain("gating");
    expect(checkContent("We're here 24/7", c).map((i) => `${i.type}:${i.severity}`)).toContain("twentyFourSeven:warning");
    expect(checkContent("Contact us any time", c).map((i) => i.type)).toContain("twentyFourSeven");
    expect(checkContent("No foreigners", c).map((i) => `${i.type}:${i.severity}`)).toContain("discrimination:blocking");
    expect(guideIssues(complete(), settings, c)).toEqual([]);
  });
});

describe("10. local guide", () => {
  it("sorted by category then minutes; featured supermarket and station on Quick facts", () => {
    const d = complete();
    d.local.places.push({ id: "4", name: "Aldi", category: "supermarket", minutes: 12, mode: "walk", note: "" }, { id: "5", name: "Co-op", category: "supermarket", minutes: 2, mode: "walk", note: "" });
    expect(sortPlaces(d.local.places, c).map((p) => p.name)).toEqual(["Canal Café", "Co-op", "Tesco Express", "Aldi", "Piccadilly station"]);
    const q = Object.fromEntries(quickFacts(d, c).map(([k, , v]) => [k, v]));
    expect(q.supermarket).toBe("Co-op (2 min walk)");
    expect(q.station).toBe("Piccadilly station (10 min walk)");
    d.local.places[0].featured = "supermarket";
    expect(Object.fromEntries(quickFacts(d, c).map(([k, , v]) => [k, v])).supermarket).toBe("Tesco Express (4 min walk)");
  });
});

describe("11. times", () => {
  it("UK format", () => {
    expect([formatTime("15:00"), formatTime("11:00"), formatTime("12:00")]).toEqual(["3pm", "11am", "12 noon"]);
    expect(flat(complete())).toContain("Check-in: from 3pm");
  });
});

describe("12. phone-friendly Leave out", () => {
  it("drops stopcock details, keeps the numbers and address", () => {
    const s = { ...settings, phoneLeaveOut: ["safety" as const, "heating" as const] };
    const text = flat(complete(), s, "phone");
    expect(text).not.toContain("Under the kitchen sink");
    expect(text).toContain("999 (or 112)");
    expect(text).toContain("Flat 2, 10 Lock Lane, Manchester, M4 6DE");
    expect(buildGuide(complete(), s, c, "phone")[0].id).toBe("quick");
    expect(flat(complete(), settings, "print")).toContain("Under the kitchen sink");
  });
});

describe("13. accent contrast", () => {
  it("a pale accent is darkened to AA, with a note; a good one is kept", () => {
    const r = ensureContrast("#F5C542");
    expect(r.adjusted).toBe(true);
    expect(r.note).toContain("darkened");
    const { contrast } = { contrast: (a: string) => ensureContrast(a).color };
    expect(contrast("#5B3FA0")).toBe("#5B3FA0");
  });
});

describe("14. duplicate guide", () => {
  it("is independent", () => {
    const g: GuideRec = { id: "a", name: "Flat 1", data: complete(), settings, photo: null };
    const copy = duplicateGuide(g);
    copy.data.wifi.name = "Other";
    copy.settings.order.reverse();
    expect(g.data.wifi.name).toBe("CanalView");
    expect(g.settings.order[0]).toBe("cover");
    expect(copy.id).not.toBe(g.id);
    expect(copy.name).toBe("Flat 1 (copy)");
  });
});

describe("15. stored content drives the output", () => {
  it("an emergency number, starter text, weights and questions", () => {
    const wg = (figures["welcomeGuide.content"].value as { json: Record<string, unknown> }).json as unknown as Content;
    const em = (figures["welcomeGuide.emergency"].value as { json: Content["emergency"] }).json;
    const changed: Figures = {
      ...figures,
      "welcomeGuide.emergency": { ...figures["welcomeGuide.emergency"], value: { json: { ...em, all: em.all.map((r) => (r.id === "police" ? { ...r, number: "101 (changed)" } : r)) } } },
      "welcomeGuide.content": {
        ...figures["welcomeGuide.content"],
        value: { json: { ...wg, starter: { ...wg.starter, alarms: "Alarms changed." }, weights: [{ id: "wifi", label: "Wi-Fi", weight: 1, fix: { section: "wifi", field: "wifiName" } }], questions: wg.questions.slice(0, 2) } },
      },
    };
    const c2 = readContent(changed);
    const text = guideText(buildGuide(complete(), settings, c2));
    expect(text).toContain("101 (changed)");
    expect(text).toContain("Alarms changed.");
    expect(guideStrength({ ...defaultData(c2), wifi: { ...defaultData(c2).wifi, name: "x" } }, c2.weights).percent).toBe(100);
    expect(questionsAnswered(complete(), c2.questions).total).toBe(2);
  });
});

describe("16. project file", () => {
  it("round trip restores every field and setting", () => {
    const guides: GuideRec[] = [
      { id: "a", name: "Flat 1", data: complete(), settings: { ...settings, pageSize: "A4", style: "warm", accent: "#1F6B45", phoneLeaveOut: ["heating"], off: ["around"] }, photo: "data:image/jpeg;base64,AAAA" },
      { id: "b", name: "Flat 2", data: defaultData(c), settings, photo: null },
    ];
    expect(parseProject(projectFile(guides), c)).toEqual(guides);
    expect(() => parseProject("{}", c)).toThrow("isn't a welcome guide project file");
  });
});

describe("other shared formats", () => {
  it("My property and the Description builder fill only empty fields", () => {
    const mp = makeHandoff("my-property", "guest-message-generator", { profile: { wifiName: "Canal5G", parking: "Space 4", checkInTime: "16:00" } });
    const d0 = { ...defaultData(c), wifi: { ...defaultData(c).wifi, name: "Mine" } };
    const r = importShared([mp], d0, c);
    expect(r.data.wifi.name).toBe("Mine");
    expect(r.data.arrival.parking).toBe("Space 4");
    expect(r.data.arrival.checkInTime).toBe("16:00");
    const lt = makeHandoff("listing-text", "airbnb-description-builder", { guide: { places: [{ name: "Tesco", minutes: 3, mode: "walk", category: "supermarket" }], amenities: ["dishwasher", "Washing machine"], floorLift: "2nd floor, lift" } });
    const r2 = importShared([lt], defaultData(c), c);
    expect(r2.data.local.places[0]).toMatchObject({ name: "Tesco", category: "supermarket", minutes: 3 });
    expect(Object.keys(r2.data.kitchen.appliances).sort()).toEqual(["dishwasher", "washer"]);
    expect(r2.data.arrival.floorLift).toBe("2nd floor, lift");
    expect(r2.imported[0].tool).toBe("Description builder");
  });
});
