import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import { makeHandoff } from "../handoff";
import type { Figures } from "../figures";
import { formatTime } from "../format";
import { buildMessage, buildPlan, checkMessage, fillTemplate, importProfile, pickTemplate, readContent, removeSpans, situationById, smsParts, validateTemplate, type Content, type Library, type Selection } from ".";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const content = readContent(figures);
const sel = (situation: string, over: Partial<Selection> = {}): Selection => ({ situation, channel: "airbnb", tone: "friendly", length: "standard", ...over });
const profile = { propertyName: "Canal View Flat", hostName: "Kazi", checkInTime: "15:00", checkOutTime: "11:00", accessMethod: "keypad", accessCode: "4821", wifiName: "CanalView", wifiPassword: "sunny-river-42" };
const ctx = (situation: string, channel: Selection["channel"] = "airbnb", extra = {}) => ({ channel, situation: situationById(content, situation), secrets: ["4821", "sunny-river-42"], ...extra });
const types = (text: string, c: Parameters<typeof checkMessage>[1]) => checkMessage(text, c, content).issues.map((i) => `${i.type}:${i.severity}`);

describe("seed texts are exact", () => {
  it("booking confirmation, check-in day and review request", () => {
    const body = (id: string) => pickTemplate(sel(id), content)!.template.body;
    expect(body("booking-confirmation")).toBe("Hi {guestName}, thank you for booking {propertyName}! We're looking forward to hosting you from {checkInDate}. Check-in is from {checkInTime} and check-out is by {checkOutTime}. We'll send arrival details closer to the day. If you have any questions before then, just message us here. {hostName}");
    expect(body("check-in-day")).toBe("Hi {guestName}, welcome day! You can check in from {checkInTime}. [[Parking: {parking}. ]]Access: {accessMethod}, code {accessCode}. Wi-Fi: {wifiName}, password {wifiPassword}. The welcome guide in the property has everything else you need. Message us here if anything isn't right and we'll sort it. Enjoy your stay! {hostName}");
    expect(body("review-request")).toBe("Hi {guestName}, thank you for staying at {propertyName}. We hope you enjoyed it! If you have a moment, we'd really appreciate a review. It helps future guests and helps us keep improving. Safe travels! {hostName}");
  });
});

describe("1–2. filling templates", () => {
  it("1. booking confirmation for Sam at Canal View Flat", () => {
    const t = pickTemplate(sel("booking-confirmation"), content)!.template;
    const f = fillTemplate(t, { guestName: "Sam", propertyName: "Canal View Flat", checkInDate: "2027-03-14", checkInTime: "15:00", checkOutTime: "11:00", hostName: "Kazi" }, {}, content);
    expect(f.text).toBe("Hi Sam, thank you for booking Canal View Flat! We're looking forward to hosting you from Sunday 14 March. Check-in is from 3pm and check-out is by 11am. We'll send arrival details closer to the day. If you have any questions before then, just message us here. Kazi");
    expect(f.empty).toEqual([]);
  });
  it("2. check-in day with no parking leaves the optional part out cleanly", () => {
    const m = buildMessage(sel("check-in-day"), { guestName: "Sam" }, profile, content)!;
    expect(m.text).toBe("Hi Sam, welcome day! You can check in from 3pm. Access: keypad, code 4821. Wi-Fi: CanalView, password sunny-river-42. The welcome guide in the property has everything else you need. Message us here if anything isn't right and we'll sort it. Enjoy your stay! Kazi");
    expect(m.text).not.toMatch(/ {2}|\s[.,]|\.\./);
    expect(buildMessage(sel("check-in-day"), { guestName: "Sam" }, { ...profile, parking: "Free on-street parking" }, content)!.text).toContain("3pm. Parking: Free on-street parking. Access:");
  });
});

describe("3–6, 12–13. checker", () => {
  it("3. a code is fine on check-in day, but blocks in an enquiry reply", () => {
    const m = buildMessage(sel("check-in-day"), { guestName: "Sam" }, profile, content)!;
    expect(checkMessage(m.text, ctx("check-in-day"), content).blocking).toBe(false);
    const r = checkMessage("Hi Sam, the dates are free. The door is 4821.", ctx("enquiry-available"), content);
    expect(r.blocking).toBe(true);
    expect(r.issues[0]).toMatchObject({ type: "earlyCodes", severity: "blocking", message: "Don't send codes before the booking is confirmed." });
  });
  it("4. contact details block on Airbnb, not on direct email", () => {
    const c = ctx("mid-stay");
    expect(types("Call me on 07700 900123", c)).toContain("phone:blocking");
    expect(types("Email me at sam@site.com", c)).toContain("email:blocking");
    expect(types("See www.myflat.co.uk", c)).toContain("web:blocking");
    expect(types("Message me on WhatsApp", c)).toContain("offPlatform:blocking");
    expect(types("Ring +44 (0)20 7946 0000", c)).toContain("phone:blocking");
    for (const t of ["Call me on 07700 900123", "Email me at sam@site.com", "See www.myflat.co.uk", "Message me on WhatsApp"]) {
      expect(checkMessage(t, ctx("mid-stay", "direct-email"), content).blocking).toBe(false);
    }
  });
  it("4b. Remove fixes the phone number", () => {
    const text = "Hi Sam, any problems call me on 07700 900123. Kazi";
    const r = checkMessage(text, ctx("mid-stay"), content);
    const fixed = removeSpans(text, r.issues.flatMap((i) => i.spans));
    expect(checkMessage(fixed, ctx("mid-stay"), content).blocking).toBe(false);
    expect(fixed).not.toMatch(/ {2}|\s\./);
  });
  it("5. review gating and incentives warn", () => {
    expect(types("Hi Sam, please leave us 5 stars!", ctx("review-request"))).toContain("gating:warning");
    expect(types("If you leave a review we'll give 10% off", ctx("review-request"))).toContain("incentive:warning");
    const plain = buildMessage(sel("review-request"), { guestName: "Sam" }, profile, content)!.text;
    expect(checkMessage(plain, ctx("review-request"), content).issues).toEqual([]);
  });
  it("6. public replies: argumentative words and the surname", () => {
    const c = ctx("review-reply-negative", "public-reply", { guestName: "Sam Jones" });
    expect(types("Thank you. Sadly the guest is lying about the shower.", c)).toContain("argumentative:warning");
    expect(types("Thank you, Sam Jones, for staying.", c)).toContain("personal:warning");
    // The reply uses the first name only.
    const m = buildMessage(sel("review-reply-positive"), { guestName: "Sam Jones", reviewPoint: "the canal views" }, profile, content)!;
    expect(m.text).toBe("Thank you, Sam! We're so glad you enjoyed your stay at Canal View Flat and especially the canal views. You'd be very welcome back. Kazi");
    expect(m.channel).toBe("public-reply");
    expect(checkMessage(m.text, c, content).issues).toEqual([]);
  });
  it("12. a 24/7 support line warns", () => {
    expect(types("We're here 24/7 if you need us.", ctx("mid-stay"))).toContain("twentyFourSeven:warning");
  });
  it("13. a discrimination word in an edited message blocks, but not a guest's name", () => {
    expect(types("Sorry, we don't host foreigners.", ctx("enquiry-available"))).toContain("discrimination:blocking");
    expect(checkMessage("Hi Christian, see you soon.", ctx("mid-stay", "airbnb", { guestName: "Christian" }), content).blocking).toBe(false);
  });
});

describe("7. empty fields", () => {
  it("show as [Label], warn, and count", () => {
    const m = buildMessage(sel("booking-confirmation"), {}, { propertyName: "Canal View Flat" }, content)!;
    expect(m.text).toContain("Hi [Guest name], thank you");
    expect(m.empty).toEqual(["guestName", "checkInDate", "checkInTime", "checkOutTime", "hostName"]);
    const r = checkMessage(m.text, ctx("booking-confirmation"), content);
    expect(r.issues.find((i) => i.type === "empty")).toMatchObject({ severity: "warning", message: "5 details are still empty." });
    expect(r.blocking).toBe(false);
  });
});

describe("8. time formatting", () => {
  it("12 noon, 10.30am, midnight", () => {
    expect([formatTime("12:00"), formatTime("10:30"), formatTime("00:00"), formatTime("15:00")]).toEqual(["12 noon", "10.30am", "midnight", "3pm"]);
  });
});

describe("9. SMS parts", () => {
  it("160 GSM = 1 part, 161 = 2, emoji = 70/67", () => {
    expect(smsParts("a".repeat(160))).toMatchObject({ encoding: "GSM", parts: 1 });
    expect(smsParts("a".repeat(161))).toMatchObject({ parts: 2, perPart: 153 });
    expect(smsParts("a".repeat(306)).parts).toBe(2);
    expect(smsParts("a".repeat(307)).parts).toBe(3);
    expect(smsParts("Hi 👋" + "a".repeat(60))).toMatchObject({ encoding: "Unicode", length: 65, parts: 1 });
    expect(smsParts("👋" + "a".repeat(69))).toMatchObject({ encoding: "Unicode", parts: 2, perPart: 67 });
    expect(smsParts("€".repeat(80)).parts).toBe(1);
    expect(smsParts("€".repeat(81)).parts).toBe(2);
  });
});

describe("10. fallback", () => {
  it("a missing tone uses Friendly, a missing channel uses any", () => {
    const p = pickTemplate(sel("mid-stay", { tone: "professional" }), content)!;
    expect(p.template.tone ?? "friendly").toBe("friendly");
    expect(p.fellBack).toContain("tone");
    const b = pickTemplate(sel("booking-confirmation", { channel: "booking" }), content)!;
    expect(b.template.channel ?? "any").toBe("any");
    expect(b.fellBack).toContain("channel");
    expect(pickTemplate(sel("thank-you", { channel: "direct-email" }), content)!.template.channel).toBe("direct-email");
  });
});

describe("11. message plan", () => {
  const base = { guestRegister: false, channel: "airbnb" as const, tone: "friendly" as const, length: "standard" as const, guestName: "Sam" };
  it("3 nights from 14 March 2027", () => {
    const p = buildPlan(profile, { ...base, checkIn: "2027-03-14", checkOut: "2027-03-17" }, content);
    const at = Object.fromEntries(p.map((x) => [x.situation.id, x.at]));
    expect(at["pre-arrival"]).toBe("Fri 12 Mar, 10am");
    expect(at["check-in-day"]).toBe("Sun 14 Mar, 10am");
    expect(at["mid-stay"]).toBe("Mon 15 Mar, 6pm");
    expect(at["check-out-reminder"]).toBe("Tue 16 Mar, 6pm");
    expect(at["review-request"]).toBe("Thu 18 Mar, 11am");
    expect(at["booking-confirmation"]).toBe("Straight after booking");
    expect(p.map((x) => x.step)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(p.find((x) => x.situation.id === "guest-details")).toBeUndefined();
  });
  it("2 nights: no mid-stay; guest register adds the details request", () => {
    const p = buildPlan(profile, { ...base, checkIn: "2027-03-14", checkOut: "2027-03-16", guestRegister: true }, content);
    expect(p.map((x) => x.situation.id)).toEqual(["booking-confirmation", "guest-details", "pre-arrival", "check-in-day", "check-out-reminder", "review-request"]);
    expect(p.every((x) => !x.check.blocking)).toBe(true);
  });
});

describe("14. admin template validation", () => {
  const t = pickTemplate(sel("mid-stay"), content)!.template;
  it("the seed library is valid", () => {
    const bad = content.templates.map((x) => [x.situation, x.variant, x.channel, validateTemplate(x, content)]).filter((x) => (x[3] as string[]).length);
    expect(bad).toEqual([]);
  });
  it("a body placeholder missing from fields, and a URL in a platform template, are errors", () => {
    expect(validateTemplate({ ...t, body: t.body + " {wifiName}" }, content)).toContain("{wifiName} is used in the message but missing from the fields.");
    expect(validateTemplate({ ...t, body: t.body.replace("message us here", "see www.myflat.co.uk") }, content)).toContain("Platform templates can't contain contact details, links or off-platform invitations.");
    expect(validateTemplate({ ...t, channel: "direct-email", body: t.body.replace("message us here", "see www.myflat.co.uk") }, content)).toEqual([]);
  });
});

describe("15. stored content drives the output", () => {
  it("a changed template and word list", () => {
    const lib = (figures["guestMessages.library"].value as { json: Library }).json;
    const changed: Figures = {
      ...figures,
      "guestMessages.library": {
        ...figures["guestMessages.library"],
        value: { json: { ...lib, templates: lib.templates.map((x) => (x.situation === "mid-stay" ? { ...x, body: "Hello {guestName}, all good? {hostName}" } : x)), rules: { ...lib.rules, argumentative: [...lib.rules.argumentative, "silly"] } } },
      },
    };
    const c2: Content = readContent(changed);
    expect(buildMessage(sel("mid-stay"), { guestName: "Sam" }, profile, c2)!.text).toBe("Hello Sam, all good? Kazi");
    expect(checkMessage("A silly review.", { channel: "public-reply" }, c2).issues.map((i) => i.type)).toContain("argumentative");
    expect(checkMessage("A silly review.", { channel: "public-reply" }, content).issues.map((i) => i.type)).not.toContain("argumentative");
  });
});

describe("16. My property import", () => {
  it("from the Welcome guide builder's shared format, without overwriting", () => {
    const h = makeHandoff("welcome-guide", "welcome-guide-builder", { profile: { checkInTime: "16:00", checkOutTime: "10:00", wifiName: "Canal5G", wifiPassword: "boats-99", parking: "Space 4", unknown: "x" } });
    const r = importProfile({ checkInTime: "15:00", propertyName: "Canal View Flat" }, [h], content);
    expect(r.profile).toEqual({ checkInTime: "15:00", propertyName: "Canal View Flat", checkOutTime: "10:00", wifiName: "Canal5G", wifiPassword: "boats-99", parking: "Space 4" });
    expect(r.fields).toEqual(["checkOutTime", "wifiName", "wifiPassword", "parking"]);
  });
});

describe("channels", () => {
  it("direct email adds a sign-off and contact details; the subject is filled", () => {
    const m = buildMessage(sel("booking-confirmation", { channel: "direct-email" }), { guestName: "Sam", checkInDate: "2027-03-14" }, { ...profile, contactDetails: "07700 900123" }, content)!;
    expect(m.text.endsWith("\n\nBest wishes,\nKazi\n07700 900123")).toBe(true);
    expect(m.subject).toBe("Your booking at Canal View Flat");
  });
  it("platform thank-you has no off-platform line; direct SMS can", () => {
    const p = { ...profile, bookingLink: "www.canalview.co.uk" };
    expect(buildMessage(sel("thank-you"), { guestName: "Sam" }, p, content)!.text).not.toContain("canalview.co.uk");
    expect(buildMessage(sel("thank-you", { channel: "direct-sms" }), { guestName: "Sam" }, p, content)!.text).toContain("Book direct: www.canalview.co.uk");
  });
});

describe("saved versions keep working placeholders", () => {
  it("values become placeholders again and fill for the next guest", async () => {
    const { toTemplateText, fillSaved } = await import(".");
    const m = buildMessage(sel("check-out-reminder"), { guestName: "Sam" }, profile, content)!;
    const edited = m.text.replace("Safe travels!", "Safe travels, and thanks!");
    const tpl = toTemplateText(edited, { guestName: "Sam" }, profile, content);
    expect(tpl).toBe("Hi {guestName}, we hope you've had a great stay! A reminder that check-out is by {checkOutTime} tomorrow. Please make sure the door is locked when you leave. Safe travels, and thanks! {hostName}");
    expect(fillSaved({ id: "x", name: "n", situation: "check-out-reminder", channel: "airbnb", tone: "friendly", text: tpl, createdAt: "" }, { guestName: "Alex" }, { ...profile, checkOutTime: "10:00" }, content)).toBe("Hi Alex, we hope you've had a great stay! A reminder that check-out is by 10am tomorrow. Please make sure the door is locked when you leave. Safe travels, and thanks! Kazi");
  });
});
