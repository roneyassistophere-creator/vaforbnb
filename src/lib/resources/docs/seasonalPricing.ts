/**
 * The Seasonal pricing and events planner: a workbook that turns the host's
 * own base price and price changes (by season, weekend, bank holiday and local
 * event) into a price and minimum stay for every night of the year. No prices
 * are suggested: the host types every price and change. Shared data, one
 * source: the UK bank holidays are the event calendar's stored GOV.UK dates,
 * the event type tips are the event calendar's own, and the pricing levers
 * table is the UK host guidebook's.
 */
import { brand } from "@/config/brand";
import { bankHolidays, bankHolidaySource, categories } from "@/data/events";
import type { SheetBlock, SheetTab } from "../types";
import { pricingLevers } from "./ukHostGuidebook";

export const slug = "seasonal-pricing-planner";
export const version = "1.1";
export const site = brand.domain;
export const title = "Seasonal pricing and events planner";
const v = version.replace(".", "-");
export const workbookFile = `vaforbnb-seasonal-pricing-planner-v${v}.xlsx`;
export const quickStartFile = `vaforbnb-seasonal-pricing-planner-quick-start-v${v}.pdf`;
export const eventToolPath = "/free-tools/uk-event-calendar";

/** The nations as the bank holidays are listed (GOV.UK's three lists). */
export const nations = [
  { key: "england-and-wales", label: "England and Wales" },
  { key: "scotland", label: "Scotland" },
  { key: "northern-ireland", label: "Northern Ireland" },
];

/** The stored bank holidays, by year. */
export const holidays = bankHolidays;
export const holidayYears = [...new Set(bankHolidays.map((h) => Number(h.date.slice(0, 4))))].sort();
export const holidaySource = bankHolidaySource;
/** The year the planner opens on: the latest year with stored bank holidays. */
export const startYear = holidayYears.at(-1)!;

/** Settings (Settings tab, column B from row 2): the row each one is on is fixed, the formulas use it. */
export const settings: { key: string; label: string; value: string | number; note: string; kind?: "money" | "percent" | "text" | "number" }[] = [
  { key: "nation", label: "Nation (for bank holidays)", value: nations[0].label, note: "Pick from the list. Wales uses England's bank holidays.", kind: "text" },
  { key: "year", label: "Year", value: startYear, note: `Bank holidays are filled in for ${holidayYears.join(" and ")}. For a later year, add its bank holidays on the Bank holidays tab, from GOV.UK.`, kind: "number" },
  { key: "name", label: "Property name", value: "", note: "For your own reference.", kind: "text" },
  { key: "base", label: "Base price per night £", value: "", note: "Your usual midweek price, before any changes. We don't suggest prices: start from what similar listings nearby charge for the same dates.", kind: "money" },
  { key: "weekend", label: "Weekend change (Friday and Saturday nights)", value: "", note: "How much more (or less) you charge, as a percentage. Leave it blank for no change.", kind: "percent" },
  { key: "holiday", label: "Bank holiday change (the night before a bank holiday)", value: "", note: "For example the Sunday night of a bank holiday weekend. Leave it blank for no change.", kind: "percent" },
  { key: "floor", label: "Lowest price per night £", value: "", note: "Your floor: no suggested price goes below it. Set it at or above your cost per night (our Short-let profit calculator works that out).", kind: "money" },
  { key: "minStay", label: "Usual minimum stay (nights)", value: "", note: "Seasons and events can ask for more. The longest one applies.", kind: "number" },
];
export const settingCell = (key: string) => `Settings!$B$${settings.findIndex((x) => x.key === key) + 2}`;

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const seasons = ["Low", "Mid", "High", "Peak"];
export const eventTypes = categories.map((c) => c.name);

export const tabs: SheetTab[] = [
  { name: "Start here", job: "How to use the planner, how each price is worked out, the pricing levers and a tip for each type of event.", kind: "read", image: "tab-start-here.png" },
  { name: "Settings", job: "Your nation, the year, your base price, weekend and bank holiday changes, your lowest price and usual minimum stay.", kind: "fill", image: "tab-settings.png" },
  { name: "Seasons", job: "Each month's season, price change and minimum stay.", kind: "fill", image: "tab-seasons.png" },
  { name: "Events", job: "Local events: the nights they cover, the price change and minimum stay, and where you checked the dates.", kind: "fill", image: "tab-events.png" },
  { name: "Bank holidays", job: `UK bank holidays for ${holidayYears.join(" and ")} from GOV.UK, by nation. Add later years yourself.`, kind: "edit", image: "tab-bank-holidays.png" },
  { name: "Calendar", job: "Every night of the year: season, weekend, bank holiday, event, the suggested price and minimum stay, and your own price.", kind: "auto", image: "tab-calendar.png" },
  { name: "Summary", job: "Month by month: the lowest and highest price, and how many weekend, bank holiday and event nights.", kind: "auto", image: "tab-summary.png" },
];

export const steps = [
  "On Settings, pick your nation and the year, and type your base price, weekend and bank holiday changes, lowest price and usual minimum stay.",
  "On Seasons, give each month a season, a price change and a minimum stay.",
  "On Events, add the local events that bring guests, with the nights they cover and your price change. Find them in our free UK event calendar.",
  "Check Calendar: every night now has a suggested price and minimum stay. Type your own price on any night to change it.",
  "Use Summary to set your prices on each booking platform, month by month. Review it every season, and when you add an event.",
];

export const numbers: [string, string, string][] = [
  ["Price change for a night", "Season, weekend, bank holiday and event changes, one after another", "A high-season Saturday with an event gets all three"],
  ["Suggested price", "Base price × (1 + the night's price change), rounded to the nearest pound", "Blank until you type a base price"],
  ["Lowest price", "No suggested price goes below your lowest price", "Your floor, from Settings"],
  ["Weekend night", "Friday and Saturday nights", "The nights before Saturday and Sunday"],
  ["Bank holiday night", "The night before a bank holiday in your nation", "The Sunday of a bank holiday weekend"],
  ["Event night", "From the event's first night to its last night", "If two events cover a night, the lower one on the list counts"],
  ["Minimum stay", "The longest of your usual, the month's and the event's", "Blank if you haven't set one"],
  ["Price to use", "Your own price if you typed one, otherwise the suggested price", "The Summary uses this"],
];

export const takeaways = [
  "Start from what similar listings nearby charge, then change your price by season, weekend, bank holiday and event.",
  "Bank holidays for your nation are already in, from GOV.UK.",
  "Add local events early, before nearby listings fill up.",
  "Never go below your cost per night: set a lowest price.",
];

export const extras = [
  "A price and minimum stay for every night of the year",
  "Bank holidays for England and Wales, Scotland and Northern Ireland, from GOV.UK",
  "Weekend, bank holiday and event nights flagged for you",
  "A lowest price, so no night goes below your costs",
  "Your own price on any night, without breaking the formulas",
  "A month-by-month summary to copy into each booking platform",
];

export const levers = pricingLevers;
export const eventTips = categories.map((c) => [c.name, c.tip]);

export const disclaimer = "A planning template, not pricing advice. Every price and change is yours: we don't suggest any. Bank holidays are from GOV.UK; check event dates with the organiser before you rely on them.";

/** Apps the planner was tested in (the same test values give the same prices, Summary and Scotland bank holidays in both). */
export const worksIn = ["Microsoft Excel", "Google Sheets"];

export const sheet: SheetBlock = {
  takeaways,
  worksIn,
  tabs,
  steps,
  numbers,
  extrasTitle: "What it does",
  extras,
  heroImage: "tab-calendar.png",
  dataNote: "Free, no sign-up. Your prices stay in your own copy.",
  quickCheck: false,
};
