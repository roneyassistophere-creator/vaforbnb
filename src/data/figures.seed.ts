import type { Figure } from "@/lib/tools/figures";
import { countries, exemptNationalities } from "./countries";
import * as ai from "./aiReadiness";
import * as hr from "./houseRules";
import * as tc from "./titleChecker";
import * as ps from "./photoShotList";
import * as db from "./descriptionBuilder";
import * as ls from "./longStay";
import * as evd from "./events";
import * as pc from "./profitCalculator";
import * as dbk from "./directBooking";
import * as bp from "./bookingPerformance";
import * as svl from "./shortVsLong";
import * as cf from "./cleaningFee";
import * as ht from "./hostingTime";
import * as gm from "./guestMessages";
import * as wg from "./welcomeGuide";
import * as cc from "./cleaningChecklist";
import * as lin from "./linenSupplies";
import { defaultSettings as resourceSettings, settingsKey as resourceSettingsKey } from "./resources.seed";

/**
 * Seed values for figures and dates used by the tools. The live values are in
 * the `figures` database table (edit them there, e.g. with `npm run db:studio`).
 * Seeding never overwrites a row that already exists.
 *
 * `verify: true` = confirm the value and source before launch.
 * Dates are ISO (YYYY-MM-DD) and shown as "31 March 2027".
 */
const checked = "2026-11-17";

export const figuresSeed: Figure[] = [
  {
    key: "rulesLastChecked",
    value: "2026-11-17",
    label: "Date the UK rules were last checked",
    sourceTitle: "VA for BnB editorial check",
    sourceUrl: null,
    lastChecked: checked,
    verify: true,
  },
  {
    key: "england.register.by",
    value: "March 2027",
    label: "England short-let register: expected fully operational by",
    sourceTitle: "GOV.UK",
    sourceUrl: null,
    lastChecked: checked,
    verify: true,
  },
  {
    key: "wales.register.deadline",
    value: "2027-03-31",
    label: "Wales visitor accommodation register: deadline",
    sourceTitle: "Welsh Government",
    sourceUrl: "https://www.gov.wales",
    lastChecked: checked,
    verify: true,
  },
  {
    key: "tax.property.rates2027",
    value: "22%, 42% and 47%",
    label: "Property income tax rates from April 2027",
    sourceTitle: "GOV.UK",
    sourceUrl: null,
    lastChecked: checked,
    verify: true,
  },
  {
    key: "tax.property.from",
    value: "2027-04-06",
    label: "Property income tax rates change from",
    sourceTitle: "GOV.UK",
    sourceUrl: null,
    lastChecked: checked,
    verify: true,
  },
  {
    key: "levy.edinburgh",
    value: { rate: "5% of the accommodation cost, first 5 nights", start: "2026-07-24" },
    label: "Edinburgh visitor levy",
    sourceTitle: "City of Edinburgh Council",
    sourceUrl: "https://www.edinburgh.gov.uk",
    lastChecked: checked,
    verify: false,
  },
  {
    key: "levy.glasgow",
    value: { rate: "5% of the accommodation cost", start: "2027-01-01" },
    label: "Glasgow visitor levy",
    sourceTitle: "Glasgow City Council",
    sourceUrl: "https://www.glasgow.gov.uk",
    lastChecked: checked,
    verify: true,
  },
  {
    key: "levy.aberdeen",
    value: { rate: "7% of the accommodation cost", start: "2027-04-01" },
    label: "Aberdeen visitor levy",
    sourceTitle: "Aberdeen City Council",
    sourceUrl: "https://www.aberdeencity.gov.uk",
    lastChecked: checked,
    verify: true,
  },
  {
    key: "levy.stirling",
    value: { rate: "3% of the accommodation cost", start: "2027-06-01" },
    label: "Stirling visitor levy",
    sourceTitle: "Stirling Council",
    sourceUrl: "https://www.stirling.gov.uk",
    lastChecked: checked,
    verify: true,
  },
  {
    key: "levy.west-dunbartonshire",
    value: { rate: "5% of the accommodation cost", start: "2027-07-01" },
    label: "West Dunbartonshire visitor levy",
    sourceTitle: "West Dunbartonshire Council",
    sourceUrl: "https://www.west-dunbarton.gov.uk",
    lastChecked: checked,
    verify: true,
  },
  {
    key: "levy.cardiff",
    value: { rate: "£1.30 per person per night (75p at hostels and campsites)", start: "2027-04-01" },
    label: "Cardiff visitor levy",
    sourceTitle: "Cardiff Council",
    sourceUrl: "https://www.cardiff.gov.uk",
    lastChecked: checked,
    verify: true,
  },

  /* ---- Business rates qualifier ----------------------------------------- */
  ...businessRates(),

  /* ---- London 90-night counter ------------------------------------------- */
  ...londonNights(),
  ...certificates(),
  ...visitorLevy(),
  ...guestRegister(),
  ...houseRules(),
  ...aiReadiness(),
  ...titleChecker(),
  ...photoShotList(),
  ...descriptionBuilder(),
  ...longStay(),
  ...eventCalendar(),
  ...profitCalculator(),
  ...directBooking(),
  ...bookingPerformance(),
  ...shortVsLong(),
  ...cleaningFee(),
  ...hostingTime(),
  ...guestMessages(),
  ...welcomeGuide(),
  ...cleaningChecklist(),
  ...linenSupplies(),
  { key: resourceSettingsKey, value: { json: resourceSettings }, unit: null, label: "Free resources: section switch, menu new-tab setting, badge days, menu band, hub hero and FAQ (Admin › Resources › Settings)", sourceTitle: "VA for BnB editorial settings", sourceUrl: null, lastChecked: "2026-11-28", verify: false },
];

/** AI-readiness listing scorer: scoring model v2, listing limits and the background source (structured content). */
function aiReadiness(): Figure[] {
  const ours = { sourceTitle: "VA for BnB AI-readiness scoring model (editable)", sourceUrl: null };
  const airbnb = { sourceTitle: "Airbnb listing editor: title and description limits", sourceUrl: "https://www.airbnb.co.uk/help" };
  const row = (key: string, value: Figure["value"], label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean): Figure => ({
    key,
    value,
    unit: null,
    label,
    ...src,
    lastChecked: checked,
    verify,
  });
  return [
    row("aiReadiness.model", { json: ai.model }, `AI-readiness scorer: scoring model v${ai.model.version} (patterns, word lists, needs, guest types, triggers, points, bands, templates)`, ours, true),
    row("aiReadiness.limits", { json: ai.limits }, "AI-readiness scorer: title and description section character limits", airbnb, true),
    row("aiReadiness.source", { json: ai.source }, "AI-readiness scorer: Airbnb AI search announcement", { sourceTitle: ai.source.title, sourceUrl: ai.source.url }, true),
  ];
}

/** Airbnb title checker: limit, word lists, patterns, separators, templates and messages (structured content). */
function titleChecker(): Figure[] {
  const ours = { sourceTitle: "VA for BnB title checker rules (editable)", sourceUrl: null };
  const airbnb = { sourceTitle: tc.source.title, sourceUrl: tc.source.url };
  const row = (key: string, value: Figure["value"], unit: string | null, label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: "2026-11-25",
    verify,
  });
  // The limit and counting method are their own rows (each with a VERIFY flag), so they're left out of the rules.
  const { limit, counting, ...rest } = tc.rules;
  return [
    row("titleChecker.limit", limit, "characters", "Title checker: Airbnb's recommended maximum title length (fewer than this is advised; longer titles get cut off)", airbnb, true),
    row("titleChecker.counting", counting, null, "Title checker: how characters are counted (graphemes = as people see them, an emoji counts as 1)", airbnb, true),
    row("titleChecker.rules", { json: rest }, null, `Title checker: rules v${tc.rules.version} (word lists, patterns, separators, builder templates, messages)`, ours, false),
    row("titleChecker.source", { json: tc.source }, null, "Title checker: Airbnb's title guidance", airbnb, true),
    row("titleChecker.contactSource", { json: tc.contactSource }, null, "Title checker: source for the no-contact-details check", { sourceTitle: tc.contactSource.title, sourceUrl: tc.contactSource.url }, true),
  ];
}

/** Photo shot list planner: order rules, counts, shot/caption/light/season/prep content (structured), plus the VERIFY limits. */
function photoShotList(): Figure[] {
  const ours = { sourceTitle: "VA for BnB photo shot list rules (editable)", sourceUrl: null };
  const airbnb = { sourceTitle: ps.source.title, sourceUrl: ps.source.url };
  const row = (key: string, value: Figure["value"], unit: string | null, label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: "2026-11-25",
    verify,
  });
  // The caption limit and photo-count range are their own rows (each with a VERIFY flag), so they're left out of the rules.
  const { captionLimit, photoCount, ...rest } = ps.rules;
  return [
    row("photoShotList.rules", { json: rest }, null, `Photo shot list planner: rules v${ps.rules.version} (order lists, guest priorities, shots per item, shot, staging, caption, light, season and prep content)`, ours, false),
    row("photoShotList.captionLimit", captionLimit, "characters", "Photo shot list planner: caption length shown in the counter (Airbnb doesn't publish a limit)", airbnb, true),
    row("photoShotList.photoCount", { json: photoCount }, null, "Photo shot list planner: recommended photo range (warnings outside it), Airbnb's minimum, and the typical range in the FAQ", airbnb, true),
    row("photoShotList.source", { json: ps.source }, null, "Photo shot list planner: Airbnb's photo guidance", airbnb, true),
  ];
}

/** AI-ready description builder: sentence templates, short forms, tone swaps, compaction steps (structured). Limits are the scorer's aiReadiness.limits. */
function descriptionBuilder(): Figure[] {
  return [
    {
      key: "descriptionBuilder.templates",
      value: { json: db.templates },
      unit: null,
      label: `AI-ready description builder: templates v${db.templates.version} (sentences, hooks, short forms, tone swaps, Make it fit steps, honest notes)`,
      sourceTitle: "VA for BnB description templates (editable)",
      sourceUrl: null,
      lastChecked: "2026-11-25",
      verify: false,
    },
  ];
}

/** Long-stay discount calculator: platform thresholds, fee presets (VERIFY), highlight threshold (VERIFY) and editable assumptions. London's 90-night figure is shared (london.longStayMinNights). */
function longStay(): Figure[] {
  const airbnb = { sourceTitle: "Airbnb Help Centre: weekly and monthly discounts", sourceUrl: "https://www.airbnb.co.uk/help" };
  const fees = { sourceTitle: "Airbnb Help Centre: host-only service fee", sourceUrl: "https://www.airbnb.co.uk/help" };
  const ours = { sourceTitle: "VA for BnB assumption (editable)", sourceUrl: null };
  const d = "2026-11-25";
  return [
    { key: "platform.weeklyDiscountMinNights", value: 7, unit: "nights", label: "Airbnb: weekly discounts apply to stays of this many nights or more", ...airbnb, lastChecked: d, verify: false },
    { key: "platform.monthlyDiscountMinNights", value: 28, unit: "nights", label: "Airbnb: monthly discounts apply to stays of this many nights or more", ...airbnb, lastChecked: d, verify: false },
    { key: "platform.discountHighlightMinPercent", value: 10, unit: "%", label: "Airbnb: discounts of at least this much are highlighted to guests in search", ...airbnb, lastChecked: d, verify: true },
    { key: "fees.airbnbHostOnlyPercent", value: 15.5, unit: "%", label: "Airbnb host-only service fee (preset in the long-stay calculator)", ...fees, lastChecked: d, verify: true },
    { key: "fees.directCardPercent", value: 1.5, unit: "%", label: "Direct booking card processing fee, typical UK rate excluding any fixed fee per payment (preset)", ...ours, lastChecked: d, verify: true },
    { key: "longStay.settings", value: { json: ls.settings }, unit: null, label: `Long-stay calculator: defaults, sensitivity steps and note triggers v${ls.settings.version}`, ...ours, lastChecked: d, verify: false },
  ];
}

/** UK event calendar: settings (edited in Admin › Settings) and the "Events last reviewed" date. */
function eventCalendar(): Figure[] {
  const ours = { sourceTitle: "VA for BnB event calendar settings (editable in the admin area)", sourceUrl: null };
  return [
    { key: "events.settings", value: { json: evd.settings }, unit: null, label: `UK event calendar: settings v${evd.settings.version} (distances, date range, check intervals, launch rule, demand criteria)`, ...ours, lastChecked: "2026-11-26", verify: false },
    { key: "events.lastReviewed", value: "", unit: "date", label: "UK event calendar: events last reviewed (set by a bulk check covering most upcoming events, or manually)", ...ours, lastChecked: "2026-11-26", verify: false },
  ];
}

/** House rules generator: templates, checker lists, platform labels, limits (structured content). */
function houseRules(): Figure[] {
  const ours = { sourceTitle: "VA for BnB house rules library (editable)", sourceUrl: null };
  const airbnb = { sourceTitle: "Airbnb Help Centre: house rules and listing settings", sourceUrl: "https://www.airbnb.co.uk/help" };
  const row = (key: string, value: Figure["value"], label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean, unit: string | null = null): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: checked,
    verify,
  });
  return [
    row("houseRules.sections", { json: hr.sections }, "House rules: sections, in order", ours, false),
    row("houseRules.templates", { json: hr.templates }, "House rules: rule templates (friendly and short wording, locked rules, listing and sign flags)", ours, true),
    row(
      "houseRules.checker",
      { json: { ...hr.checker, limits: hr.checkerLimits } },
      "House rules: fair-rules checker word lists and messages",
      { sourceTitle: "Equality Act 2010; DMCC Act 2024; Airbnb camera and party policies", sourceUrl: "https://www.legislation.gov.uk/ukpga/2010/15" },
      true,
    ),
    row("houseRules.platformLabels", { json: hr.platformLabels }, "House rules: Airbnb and Booking.com setting labels", airbnb, true),
    row("houseRules.listingLimit", 1000, "House rules: character limit of the listing’s additional rules box", airbnb, true, "characters"),
  ];
}

/** Guest register builder: who to record, what to record and how long to keep it. */
function guestRegister(): Figure[] {
  const order = { sourceTitle: "Immigration (Hotel Records) Order 1972", sourceUrl: "https://www.legislation.gov.uk/uksi/1972/1689" };
  const row = (key: string, value: Figure["value"], unit: string | null, label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: checked,
    verify,
  });
  return [
    row("guestRegister.minAge", 16, "years", "Guest register: record every guest this age or older", order, false),
    row("guestRegister.retentionMonths", 12, "months", "Guest register: keep records for at least this many months", order, false),
    row(
      "guestRegister.exemptNationalities",
      exemptNationalities,
      null,
      "Guest register: nationalities that need only name, nationality and arrival date (British, Irish, Commonwealth). Code: name",
      { sourceTitle: "Immigration (Hotel Records) Order 1972, article 4; Commonwealth Secretariat member list", sourceUrl: "https://thecommonwealth.org/our-member-countries" },
      true,
    ),
    row(
      "guestRegister.extraFields",
      { idNumber: "required", placeOfIssue: "required", nextDestination: "required", nextAddress: "optional" },
      null,
      "Guest register: extra details for other guests (required or optional)",
      order,
      false,
    ),
    row("guestRegister.countries", countries, null, "Guest register: nationality choices. Code: name", { sourceTitle: "ISO 3166 country list, plus British nationality categories", sourceUrl: null }, false),
  ];
}

/**
 * Visitor levy calculator. One row per area: add a row to add an area (no code
 * change) as long as it's "percent" or "perPersonNight".
 * Fields (all text): name, nation (scotland | wales | england), order,
 * type (percent | perPersonNight), rate (percent, e.g. "5"; or £ per person
 * per night, e.g. "1.30"), lowerRate (£, hostels and campsites), nightCap
 * (nights, "" = none), start (YYYY-MM-DD), exemptBookedPaidBefore
 * (YYYY-MM-DD or ""), feesIncluded ("yes" | "no"), maxNightsCharged ("" = none),
 * url (official levy page).
 */
function visitorLevy(): Figure[] {
  const area = (key: string, value: Record<string, string>, sourceTitle: string, verify: boolean): Figure => ({
    key: `levy.calc.${key}`,
    value,
    unit: null,
    label: `Visitor levy calculator: ${value.name}`,
    sourceTitle,
    sourceUrl: value.url,
    lastChecked: checked,
    verify,
  });
  const pct = { type: "percent", lowerRate: "", feesIncluded: "no", maxNightsCharged: "", exemptBookedPaidBefore: "" };
  return [
    area(
      "edinburgh",
      { ...pct, name: "Edinburgh", nation: "scotland", order: "1", rate: "5", nightCap: "5", start: "2026-07-24", exemptBookedPaidBefore: "2025-10-01", url: "https://www.edinburgh.gov.uk/visitorlevy" },
      "City of Edinburgh Council: Visitor Levy",
      true,
    ),
    area("glasgow", { ...pct, name: "Glasgow", nation: "scotland", order: "2", rate: "5", nightCap: "", start: "2027-01-01", url: "https://www.glasgow.gov.uk/visitorlevy" }, "Glasgow City Council: Visitor Levy", true),
    area("aberdeen", { ...pct, name: "Aberdeen", nation: "scotland", order: "3", rate: "7", nightCap: "", start: "2027-04-01", url: "https://www.aberdeencity.gov.uk/visitorlevy" }, "Aberdeen City Council: Visitor Levy", true),
    area("stirling", { ...pct, name: "Stirling", nation: "scotland", order: "4", rate: "3", nightCap: "7", start: "2027-06-01", url: "https://www.stirling.gov.uk/visitorlevy" }, "Stirling Council: Visitor Levy", true),
    area(
      "west-dunbartonshire",
      { ...pct, name: "West Dunbartonshire", nation: "scotland", order: "5", rate: "5", nightCap: "", start: "2027-07-01", url: "https://www.west-dunbarton.gov.uk/visitorlevy" },
      "West Dunbartonshire Council: Visitor Levy",
      true,
    ),
    area(
      "cardiff",
      {
        name: "Cardiff",
        nation: "wales",
        order: "6",
        type: "perPersonNight",
        rate: "1.30",
        lowerRate: "0.75",
        nightCap: "",
        start: "2027-04-01",
        exemptBookedPaidBefore: "",
        feesIncluded: "no",
        maxNightsCharged: "",
        url: "https://www.gov.wales/visitor-levy",
      },
      "Welsh Government: Visitor levy",
      true,
    ),
    {
      key: "vat.standardRate",
      value: 20,
      unit: "%",
      label: "UK standard VAT rate",
      sourceTitle: "GOV.UK: VAT rates",
      sourceUrl: "https://www.gov.uk/guidance/rates-of-vat-on-different-goods-and-services",
      lastChecked: checked,
      verify: false,
    },
  ];
}

function certificates(): Figure[] {
  const hseGas = { sourceTitle: "HSE: Gas safety, landlords and holiday accommodation", sourceUrl: "https://www.hse.gov.uk/gas/landlords/" };
  const scotOrder = {
    sourceTitle: "Licensing of Short-term Lets (Scotland) Order 2022, Schedule 3 (mandatory licence conditions)",
    sourceUrl: "https://www.legislation.gov.uk/ssi/2022/32/schedule/3",
  };
  const fire = {
    sourceTitle: "GOV.UK: Making your small paying guest accommodation safe from fire",
    sourceUrl: "https://www.gov.uk/government/publications/making-your-small-paying-guest-accommodation-safe-from-fire",
  };
  const hseLeg = { sourceTitle: "HSE: Legionnaires’ disease", sourceUrl: "https://www.hse.gov.uk/legionnaires/" };
  const ours = { sourceTitle: "VA for BnB assumption (editable)", sourceUrl: null };
  const suggestion = { sourceTitle: "Our suggestion", sourceUrl: null };
  const logChecked = "2026-12-22";
  const row = (key: string, value: Figure["value"], unit: string | null, label: string, src: { sourceTitle: string; sourceUrl: string | null }, verify: boolean): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: checked,
    verify,
  });
  // Tags: "required" or "recommended" per nation (London follows England). A nation
  // missing from a table means the check doesn't apply there (e.g. the Scottish licence).
  const tagLabel = "required or recommended, by nation (england, scotland, wales, ni)";
  return [
    row("cert.gas.months", 12, "months", "Gas safety check: months between checks", hseGas, false),
    row("cert.gas.earlyWindowMonths", 2, "months", "Gas: a check done up to this many months before the old due date keeps the old anniversary", hseGas, true),
    row("cert.eicr.months", 60, "months", "Electrical report (EICR): months between inspections, unless the report gives a date", scotOrder, true),
    row("cert.fra.reviewMonths", 12, "months", "Fire risk assessment: months between reviews", fire, false),
    row("cert.pat.months", 12, "months", "Portable appliance testing: default months between tests (a starting point)", { sourceTitle: "VA for BnB starting point; PAT is a Scottish licence condition", sourceUrl: null }, true),
    row("cert.pat.monthsOptions", [12, 24, 36], "months", "PAT: intervals the host can choose", ours, false),
    row("cert.legionella.reviewMonths", 24, "months", "Legionella risk assessment: months between reviews (a starting point)", { ...hseLeg, sourceTitle: "VA for BnB starting point; see HSE: Legionnaires’ disease" }, true),
    row("cert.dueSoonDays", 60, "days", "Show “Due soon” this many days before the due date", ours, true),
    row("cert.defaultReminderDays", 30, "days", "Default calendar reminder, days before the due date", ours, true),
    row("cert.reminderDaysOptions", [7, 30, 60], "days", "Calendar reminder choices, days before the due date", ours, false),
    row("cert.secondReminderDays", 7, "days", "Optional second calendar reminder, days before the due date", ours, false),
    row("cert.tag.gas", { england: "required", scotland: "required", wales: "required", ni: "required" }, null, `Gas safety check: ${tagLabel}`, hseGas, false),
    row("cert.tag.eicr", { england: "recommended", scotland: "required", wales: "recommended", ni: "recommended" }, null, `EICR: ${tagLabel}`, scotOrder, true),
    row("cert.tag.fra", { england: "required", scotland: "required", wales: "required", ni: "required" }, null, `Fire risk assessment: ${tagLabel}`, fire, false),
    row("cert.tag.pat", { england: "recommended", scotland: "required", wales: "recommended", ni: "recommended" }, null, `PAT: ${tagLabel}`, scotOrder, true),
    // Matches the UK Rules Hub card #legionella (Law now: a legionella risk assessment is a legal duty everywhere; a licence condition in Scotland).
    { ...row("cert.tag.legionella", { england: "required", scotland: "required", wales: "required", ni: "required" }, null, `Legionella: ${tagLabel}`, { sourceTitle: "UK Rules Hub #legionella: HSE legionella guidance; Scotland Order 2022, Schedule 3", sourceUrl: "https://www.hse.gov.uk/legionnaires/" }, false), lastChecked: logChecked },
    row("cert.tag.licence", { scotland: "required" }, null, `Short-term let licence renewal: ${tagLabel}`, scotOrder, false),
    row("cert.tag.niCert", { ni: "required" }, null, `Tourism NI certificate: ${tagLabel}`, { sourceTitle: "Tourism NI: certification", sourceUrl: "https://www.tourismni.com" }, true),
    row("cert.tag.insurance", { england: "recommended", scotland: "recommended", wales: "recommended", ni: "recommended" }, null, `Insurance renewal: ${tagLabel}`, ours, true),
    // Usual intervals for the Certificate and renewal log's other items (the resource page's interval table reads these).
    { ...row("cert.extinguisher.months", 12, "months", "Fire extinguisher service (if provided): months between services", fire, true), lastChecked: logChecked },
    { ...row("cert.emergencyLighting.months", 12, "months", "Emergency lighting service (if fitted): months between services", fire, true), lastChecked: logChecked },
    { ...row("cert.smokeAlarm.replaceMonths", 120, "months", "Smoke and heat alarm replacement: typically around 10 years, or as the manufacturer says", fire, true), lastChecked: logChecked },
    { ...row("cert.boiler.months", 12, "months", "Boiler service: months between services (heating and hot water systems: annual maintenance)", fire, false), lastChecked: logChecked },
    { ...row("cert.chimney.months", 12, "months", "Chimney sweep (open fire or stove): months between sweeps", suggestion, false), lastChecked: logChecked },
    { ...row("cert.insurance.months", 12, "months", "Holiday let insurance: months between renewals (use your policy's renewal date)", suggestion, false), lastChecked: logChecked },
    { ...row("cert.epc.months", 120, "months", "Energy Performance Certificate: months it's valid for", { sourceTitle: "GOV.UK: Energy Performance Certificates", sourceUrl: "https://www.gov.uk/buy-sell-your-home/energy-performance-certificates" }, false), lastChecked: logChecked },
    { ...row("cert.tvLicence.months", 12, "months", "TV licence: months between renewals", { sourceTitle: "TV Licensing", sourceUrl: "https://www.tvlicensing.co.uk" }, true), lastChecked: logChecked },
    { ...row("cert.businessRates.checkMonths", 12, "months", "Business rates or council tax: months between checks that the property still meets the rules it's assessed under", suggestion, false), lastChecked: logChecked },
  ];
}

function londonNights(): Figure[] {
  const src = {
    sourceTitle: "Deregulation Act 2015, section 44 (amending the Greater London Council (General Powers) Act 1973, section 25A)",
    sourceUrl: "https://www.legislation.gov.uk/ukpga/2015/20/section/44",
  };
  return [
    { key: "london.maxShortLetNights", value: 90, unit: "nights", label: "London: most short-let nights per calendar year without planning permission", ...src, lastChecked: checked, verify: false },
    { key: "london.longStayMinNights", value: 90, unit: "nights", label: "London: a stay this many consecutive nights or longer isn’t a short stay", ...src, lastChecked: checked, verify: false },
    {
      key: "london.warnAtNights",
      value: 75,
      unit: "nights",
      label: "London: show “Getting close” from this many nights (our assumption)",
      sourceTitle: "VA for BnB assumption (editable)",
      sourceUrl: null,
      lastChecked: checked,
      verify: false,
    },
  ];
}

function businessRates(): Figure[] {
  const england = {
    sourceTitle: "GOV.UK: Business rates for self-catering and holiday let accommodation (Valuation Office Agency)",
    sourceUrl: "https://www.gov.uk/introduction-to-business-rates/self-catering-and-holiday-let-accommodation",
  };
  const scotland = {
    sourceTitle: "Scottish Government / Scottish Assessors: self-catering and non-domestic rates",
    sourceUrl: "https://www.saa.gov.uk",
  };
  const wales = {
    sourceTitle: "Welsh Government: self-catering accommodation and local taxes",
    sourceUrl: "https://www.gov.wales",
  };
  const row = (key: string, value: Figure["value"], unit: string, label: string, src: { sourceTitle: string; sourceUrl: string }, verify = false): Figure => ({
    key,
    value,
    unit,
    label,
    ...src,
    lastChecked: checked,
    verify,
  });
  return [
    row("england.businessRates.minAvailableDays", 140, "days", "England: days available to let (last and next 12 months)", england),
    row("england.businessRates.minLetDays", 70, "days", "England: days actually let (last 12 months)", england),
    row("scotland.businessRates.minAvailableDays", 140, "days", "Scotland: days available to let in the year", scotland, true),
    row("scotland.businessRates.minLetDays", 70, "days", "Scotland: days actually let", scotland, true),
    row("wales.businessRates.minAvailableDays", 252, "days", "Wales: days available to let (last and next 12 months)", wales),
    row("wales.businessRates.minLetDays", 182, "days", "Wales: days actually let (last 12 months, or averaged)", wales),
    row("wales.businessRates.maxCharityDays", 14, "days", "Wales: most days let free or cheaply to a charity that can count", wales),
    row("wales.businessRates.averagingYears", [2, 3], "years", "Wales: let days can be averaged over this many years (from April 2026)", wales, true),
    row(
      "england.councilTax.secondHomePremiumMax",
      100,
      "%",
      "England: maximum council tax second-home premium",
      { sourceTitle: "GOV.UK: Council tax on second homes and empty properties", sourceUrl: "https://www.gov.uk/council-tax/second-homes-and-empty-properties" },
    ),
    row("scotland.councilTax.secondHomePremiumMax", 100, "%", "Scotland: maximum council tax second-home premium", {
      sourceTitle: "Scottish Government: council tax on second homes",
      sourceUrl: "https://www.gov.scot",
    }),
    row("wales.councilTax.secondHomePremiumMax", 300, "%", "Wales: maximum council tax second-home premium", {
      sourceTitle: "Welsh Government: council tax premiums on second homes",
      sourceUrl: "https://www.gov.wales",
    }),
  ];
}

/**
 * Short-let profit calculator: model v2 (constants, levers, examples, shapes,
 * insight wording) plus the official rates and thresholds it uses, each with
 * a source and a VERIFY flag. Shared figures it also reads: fees.airbnbHostOnlyPercent,
 * fees.directCardPercent and vat.standardRate.
 */
function profitCalculator(): Figure[] {
  const d = "2026-11-26";
  const ours = { sourceTitle: "VA for BnB profit calculator (editable)", sourceUrl: null };
  const hmrc = (title: string, url: string) => ({ sourceTitle: title, sourceUrl: url });
  return [
    { key: "profit.model", value: { json: pc.model }, unit: null, label: `Profit calculator: model v${pc.model.version} (days per month, thin-margin line, lever sizes, scenario limits)`, ...ours, lastChecked: d, verify: false },
    { key: "profit.content", value: { json: { defaults: pc.defaults, examples: pc.examples, shapes: pc.shapes, insights: pc.insights, leverText: pc.leverText } }, unit: null, label: "Profit calculator: starting values, examples, example shapes, insight rules and wording", ...ours, lastChecked: d, verify: false },
    { key: "fees.airbnbSplitHostPercent", value: 3, unit: "%", label: "Airbnb split-fee model: host service fee (preset in the profit calculator)", sourceTitle: "Airbnb Help Centre: service fees", sourceUrl: "https://www.airbnb.co.uk/help/article/1857", lastChecked: d, verify: true },
    { key: "fees.directFixedPerBooking", value: 0.2, unit: "£", label: "Direct booking card processing: fixed fee per payment (typical UK online card rate, preset)", ...ours, lastChecked: d, verify: true },
    {
      key: "tax.propertyIncome",
      value: { json: { current: { basic: 20, higher: 40, additional: 45 }, from2027: { basic: 22, higher: 42, additional: 47 }, from2027Date: "2027-04-06", financeCredit: { current: 20, from2027: 22 } } },
      unit: "%",
      label: "Property income tax rates (England, Wales and NI) now and from 6 April 2027, and the finance cost (mortgage interest) tax credit rate. VERIFY the 2027 credit rate.",
      ...hmrc("GOV.UK: Changes to tax rates for property, savings and dividend income", "https://www.gov.uk/government/publications/changes-to-tax-rates-for-property-savings-and-dividend-income"),
      lastChecked: d,
      verify: true,
    },
    {
      key: "tax.scotland",
      value: { json: { taxYear: "2026 to 2027", bands: [{ id: "starter", label: "Starter", rate: 19 }, { id: "basic", label: "Basic", rate: 20 }, { id: "intermediate", label: "Intermediate", rate: 21 }, { id: "higher", label: "Higher", rate: 42 }, { id: "advanced", label: "Advanced", rate: 45 }, { id: "top", label: "Top", rate: 48 }], financeCredit: 20 } },
      unit: "%",
      label: "Scottish income tax band rates (used for property income in Scotland), and the finance cost credit rate",
      ...hmrc("GOV.UK: Scottish Income Tax rates", "https://www.gov.uk/scottish-income-tax"),
      lastChecked: d,
      verify: true,
    },
    { key: "tax.rentARoomThreshold", value: 7500, unit: "£", label: "Rent a Room relief: tax-free threshold a year (halved if the income is shared)", ...hmrc("GOV.UK: Rent a room in your home", "https://www.gov.uk/rent-room-in-your-home"), lastChecked: d, verify: false },
    { key: "vat.registrationThreshold", value: 90000, unit: "£", label: "VAT registration threshold (VAT-taxable turnover in any rolling 12 months)", ...hmrc("GOV.UK: How VAT works, when to register", "https://www.gov.uk/vat-registration/when-to-register"), lastChecked: d, verify: true },
    { key: "vat.closePercent", value: 80, unit: "%", label: "Profit calculator: say “getting close to the VAT threshold” from this share of it", ...ours, lastChecked: d, verify: false },
    {
      key: "tax.mtdThresholds",
      value: { json: [{ min: 50000, from: "from April 2026" }, { min: 30000, from: "from April 2027" }, { min: 20000, from: "from April 2028" }] },
      unit: "£",
      label: "Making Tax Digital for Income Tax: qualifying income thresholds and start dates (property plus self-employment income)",
      ...hmrc("GOV.UK: Making Tax Digital for Income Tax", "https://www.gov.uk/guidance/check-if-youre-eligible-for-making-tax-digital-for-income-tax"),
      lastChecked: d,
      verify: true,
    },
  ];
}

/**
 * Direct booking savings calculator: wording, checklist and model settings,
 * plus the fee presets it adds. It also reads fees.airbnbHostOnlyPercent,
 * fees.airbnbSplitHostPercent, fees.directCardPercent,
 * fees.directFixedPerBooking and vat.standardRate (shared).
 */
function directBooking(): Figure[] {
  const d = "2026-11-26";
  const ours = { sourceTitle: "VA for BnB direct booking calculator (editable)", sourceUrl: null };
  const airbnb = { sourceTitle: "Airbnb Help Centre: service fees", sourceUrl: "https://www.airbnb.co.uk/help/article/1857" };
  return [
    { key: "directBooking.content", value: { json: { model: dbk.model, defaults: dbk.defaults, example: dbk.example, checklist: dbk.checklist, wording: dbk.wording } }, unit: null, label: `Direct booking calculator: model v${dbk.model.version} (36-month verdict line, starting values, example, checklist, wording)`, ...ours, lastChecked: d, verify: false },
    { key: "fees.airbnbSplitGuestPercent", value: 14, unit: "%", label: "Airbnb split-fee model: guest service fee (default, editable in the tool)", ...airbnb, lastChecked: d, verify: true },
    { key: "fees.platformFeeVatDefault", value: "off", unit: null, label: "Platform charges VAT on its host fee: starting setting (on or off)", ...airbnb, lastChecked: d, verify: true },
    { key: "general.daysPerYear", value: 365, unit: "days", label: "Days in a year (bookings-per-year helper)", ...ours, lastChecked: d, verify: false },
    { key: "platform.offPlatformPolicyUrl", value: "https://www.airbnb.co.uk/help/article/2799", unit: null, label: "Airbnb: policy on taking bookings or payments off the platform (link)", sourceTitle: "Airbnb Help Centre", sourceUrl: "https://www.airbnb.co.uk/help/article/2799", lastChecked: d, verify: true },
    { key: "feesLastChecked", value: d, unit: "date", label: "Date the platform and card fee presets were last checked", ...ours, lastChecked: d, verify: true },
  ];
}

/** Booking performance calculator: weekend nights, gap length, no-change line, insight rules, wording and examples (all assumptions). */
function bookingPerformance(): Figure[] {
  return [
    {
      key: "bookingPerformance.content",
      value: { json: { model: bp.model, insights: bp.insights, wording: bp.wording, examples: bp.examples } },
      unit: null,
      label: `Booking performance calculator: model v${bp.model.version} (weekend nights, gap nights, no-change line, insight thresholds and wording, examples)`,
      sourceTitle: "VA for BnB assumption (editable)",
      sourceUrl: null,
      lastChecked: "2026-11-26",
      verify: false,
    },
  ];
}

/** Short-let vs long-let comparison: defaults, wording, "who pays what", "other things to weigh", and certificate intervals. */
function shortVsLong(): Figure[] {
  const d = "2026-11-26";
  const ours = { sourceTitle: "VA for BnB assumption (editable)", sourceUrl: null };
  return [
    { key: "shortVsLong.content", value: { json: { model: svl.model, defaults: svl.defaults, example: svl.example, whoPays: svl.whoPays, weigh: svl.weigh, wording: svl.wording } }, unit: null, label: `Short-let vs long-let: model v${svl.model.version} (defaults, “about the same” line, who pays what, things to weigh, wording)`, ...ours, lastChecked: d, verify: false },
    { key: "longLet.eicrMonths", value: 60, unit: "months", label: "Long lets: EICR (electrical safety report) interval, used to spread the cost. VERIFY per nation.", sourceTitle: "GOV.UK: Electrical safety standards in the private rented sector", sourceUrl: "https://www.gov.uk/government/publications/electrical-safety-standards-in-the-private-rented-sector-guidance-for-landlords-tenants-and-local-authorities", lastChecked: d, verify: true },
    { key: "longLet.epcMonths", value: 120, unit: "months", label: "Long lets: EPC validity, used to spread the cost. VERIFY per nation.", sourceTitle: "GOV.UK: Energy Performance Certificates", sourceUrl: "https://www.gov.uk/buy-sell-your-home/energy-performance-certificates", lastChecked: d, verify: true },
  ];
}

/** Cleaning fee calculator: rounding, stay-mix assumptions, short-stay note (VERIFY), wording and the example. */
function cleaningFee(): Figure[] {
  return [
    {
      key: "cleaningFee.content",
      value: { json: { model: cf.model, defaults: cf.defaults, example: cf.example, notes: cf.notes, wording: cf.wording } },
      unit: null,
      label: `Cleaning fee calculator: model v${cf.model.version} (rounding options, 7+ nights counted as ${cf.model.sevenPlusNights}, short-stay line, short-stay fee note: VERIFY platform support, wording)`,
      sourceTitle: "VA for BnB assumption (editable)",
      sourceUrl: null,
      lastChecked: "2026-11-26",
      verify: true,
    },
  ];
}

/** Hosting time calculator: task defaults and handover shares (ASSUMPTIONS), constants, tips, wording; and the National Living Wage (VERIFY). */
function hostingTime(): Figure[] {
  const d = "2026-11-26";
  return [
    { key: "hostingTime.content", value: { json: { model: ht.model, tasks: ht.tasks, quick: ht.quick, tips: ht.tips, wording: ht.wording, example: ht.example } }, unit: null, label: `Hosting time calculator: model v${ht.model.version} (default minutes and handover shares are starting assumptions, constants, tips, wording)`, sourceTitle: "VA for BnB starting assumptions (editable)", sourceUrl: null, lastChecked: d, verify: false },
    { key: "wage.nationalLivingWage", value: { json: { rate: 12.71, from: "2026-04-01" } }, unit: "£/hour", label: "National Living Wage (age 21 and over): hourly rate and the date it applies from", sourceTitle: "GOV.UK: National Minimum Wage and National Living Wage rates", sourceUrl: "https://www.gov.uk/national-minimum-wage-rates", lastChecked: d, verify: true },
  ];
}

/** Guest message generator: the template library (situations, templates, safety word lists, plan timings). Edited in Admin › Message templates. */
function guestMessages(): Figure[] {
  return [
    { key: "guestMessages.library", value: { json: { library: gm.library, groups: gm.groups, fields: gm.fields, situations: gm.situations, templates: gm.templates, rules: gm.rules, plan: gm.plan, example: gm.example } }, unit: null, label: `Guest message generator: template library v${gm.library.version} (situations, templates, safety word lists, plan timings)`, sourceTitle: "VA for BnB message templates (editable)", sourceUrl: null, lastChecked: "2026-11-26", verify: true },
  ];
}

/** Welcome guide builder: sections, starter text, themes, weights, questions, checks; and emergency numbers by nation (VERIFY). */
function welcomeGuide(): Figure[] {
  const d = "2026-11-27";
  return [
    { key: "welcomeGuide.content", value: { json: { model: wg.model, nations: wg.nations, sections: wg.sections, starter: wg.starter, appliances: wg.appliances, hobTypes: wg.hobTypes, accessMethods: wg.accessMethods, securityTypes: wg.securityTypes, heatingTypes: wg.heatingTypes, placeCategories: wg.placeCategories, modes: wg.modes, weights: wg.weights, questions: wg.questions, themes: wg.themes, swatches: wg.swatches, checks: wg.checks, limits: wg.limits, wording: wg.wording, example: wg.example } }, unit: null, label: `Welcome guide builder: model v${wg.model.version} (sections, starter text, themes, strength weights, the 12 questions, codes guard and checks)`, sourceTitle: "VA for BnB welcome guide standards (editable)", sourceUrl: null, lastChecked: d, verify: false },
    { key: "welcomeGuide.emergency", value: { json: wg.emergency }, unit: null, label: "Welcome guide builder: emergency numbers by nation and “If you smell gas” steps", sourceTitle: "GOV.UK, NHS (England, Wales, Scotland), nidirect, National Gas, NI Gas Emergency Service", sourceUrl: "https://www.gov.uk/", lastChecked: d, verify: true },
  ];
}

/** Cleaning checklist generator: the checklist library (items, areas, clean types, minutes as ASSUMPTIONS, translations), photo naming and pre-arrival thresholds (VERIFY). */
function cleaningChecklist(): Figure[] {
  return [
    { key: "cleaningChecklist.library", value: { json: { library: cc.library, cleanTypes: cc.cleanTypes, areas: cc.areas, conditionKeys: cc.conditionKeys, bedTypes: cc.bedTypes, rooms: cc.rooms, appliances: cc.appliances, hobTypes: cc.hobTypes, extras: cc.extras, items: cc.items, languages: cc.languages, labels: cc.labels, rules: cc.rules, defaultRestock: cc.defaultRestock, example: cc.example } }, unit: null, label: `Cleaning checklist generator: library v${cc.library.version} (items, areas, clean types, minutes, translations, photo naming, pre-arrival threshold)`, sourceTitle: "VA for BnB cleaning standards (editable); HSE legionella guidance (L8) for the pre-arrival threshold", sourceUrl: "https://www.hse.gov.uk/legionnaires/", lastChecked: "2026-11-27", verify: true },
  ];
}

/** Linen and supplies calculator: par constants, counts per bed/guest/room, lifespans and the supplies library (all ASSUMPTIONS). */
function linenSupplies(): Figure[] {
  return [
    { key: "linenSupplies.content", value: { json: { model: lin.model, bedSizes: lin.bedSizes, figures: lin.figures, units: lin.units, supplies: lin.supplies, wording: lin.wording, example: lin.example } }, unit: null, label: `Linen and supplies calculator: model v${lin.model.version} (par constants, counts, lifespans and the supplies library are starting assumptions)`, sourceTitle: "VA for BnB starting assumptions (editable)", sourceUrl: null, lastChecked: "2026-11-27", verify: false },
  ];
}
