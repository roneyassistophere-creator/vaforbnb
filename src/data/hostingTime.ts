/**
 * Hosting time calculator: editable stored content ("hostingTime.content").
 * Default minutes and handover shares are OUR STARTING ASSUMPTIONS from
 * running short lets, not statistics. The National Living Wage is its own
 * figure row (VERIFY).
 */
export const model = {
  version: 1,
  versionDate: "2026-11-26",
  /** 52 ÷ 12 */
  weeksPerMonth: 52 / 12,
  daysPerMonth: 30.4,
  /** ASSUMPTION: a working day. */
  hoursPerWorkingDay: 7.5,
  maxScenarios: 5,
  compareMax: 3,
  serviceHours: "Our team works Monday to Saturday, 8am–8pm UK time. Out-of-hours messages are only partly covered.",
};

export type Unit = "booking" | "turnover" | "enquiry" | "week" | "month" | "year";
/** How a task’s numbers are entered: minutes, hours, count × minutes, or on site + travel each way. */
export type Kind = "minutes" | "hours" | "count" | "handover";

/**
 * The Detailed task list. `a` and `b` are the defaults (minutes or hours for
 * a single value; count and minutes; on-site and travel minutes). `share` is
 * the part that could be handed over (0–1). `shared`: counted once across
 * properties when the shared toggle is on. `used`: on by default.
 */
export const tasks: { id: string; label: string; category: string; unit: Unit; kind: Kind; a: number; b?: number; share: number; shared?: boolean; used: boolean; hint?: string }[] = [
  { id: "enquiry", label: "Enquiries", category: "Guest messages", unit: "enquiry", kind: "minutes", a: 10, share: 1, used: true },
  { id: "checkin", label: "Booking confirmation and check-in instructions", category: "Guest messages", unit: "booking", kind: "minutes", a: 10, share: 1, used: true },
  { id: "duringStay", label: "During-stay messages", category: "Guest messages", unit: "booking", kind: "minutes", a: 20, share: 1, used: true },
  { id: "checkout", label: "Check-out and follow-up", category: "Guest messages", unit: "booking", kind: "minutes", a: 10, share: 1, used: true },
  { id: "vetting", label: "Guest vetting and guest register", category: "Guest messages", unit: "booking", kind: "minutes", a: 5, share: 1, used: true },
  { id: "ooh", label: "Out-of-hours messages (evenings, nights, Sundays)", category: "Out-of-hours", unit: "month", kind: "count", a: 4, b: 10, share: 0.5, used: false, hint: "Messages a month × minutes each." },
  { id: "handover", label: "In-person key handover", category: "Arrival", unit: "booking", kind: "handover", a: 15, b: 30, share: 0, used: false, hint: "Minutes on site, plus travel each way." },
  { id: "cleaner", label: "Scheduling and confirming the cleaner", category: "Turnovers", unit: "turnover", kind: "minutes", a: 10, share: 1, used: true },
  { id: "photos", label: "Checking photos and inspection", category: "Turnovers", unit: "turnover", kind: "minutes", a: 10, share: 1, used: true },
  { id: "laundry", label: "Laundry, if you do it", category: "Turnovers", unit: "turnover", kind: "minutes", a: 30, share: 0, used: false },
  { id: "selfClean", label: "I clean myself", category: "Turnovers", unit: "turnover", kind: "hours", a: 2, share: 0, used: false, hint: "Hours per clean." },
  { id: "restock", label: "Restocking trips", category: "Restocking", unit: "month", kind: "count", a: 2, b: 45, share: 0, used: false, hint: "Trips a month × minutes each, including travel." },
  { id: "reviews", label: "Reviews: request and reply", category: "Reviews", unit: "booking", kind: "minutes", a: 10, share: 1, used: true },
  { id: "pricing", label: "Pricing and calendar", category: "Pricing", unit: "week", kind: "minutes", a: 60, share: 1, used: true },
  { id: "listing", label: "Listing updates", category: "Listing", unit: "month", kind: "minutes", a: 30, share: 1, used: false },
  { id: "maintenance", label: "Maintenance issues", category: "Maintenance", unit: "month", kind: "count", a: 2, b: 30, share: 1, used: true, hint: "Issues a month × minutes each, including finding and booking trades. You approve the spend." },
  { id: "bookkeeping", label: "Bookkeeping and finance", category: "Admin", unit: "month", kind: "hours", a: 1, share: 0.5, shared: true, used: true },
  { id: "platformAdmin", label: "Platform admin", category: "Admin", unit: "month", kind: "hours", a: 1, share: 0.5, shared: true, used: true },
  { id: "compliance", label: "Compliance and certificates", category: "Admin", unit: "year", kind: "hours", a: 6, share: 0.5, shared: true, used: false },
  { id: "tax", label: "Tax return prep", category: "Admin", unit: "year", kind: "hours", a: 8, share: 0.25, shared: true, used: false },
];

/** Quick mode: six sliders, and which Detailed tasks each maps to. */
export const quick = {
  messaging: { label: "Messages per booking", a: 45, max: 180, tasks: ["checkin", "duringStay", "checkout", "vetting"] },
  turnover: { label: "Turnover coordination per turnover", a: 20, max: 120, tasks: ["cleaner", "photos"] },
  reviews: { label: "Reviews per booking", a: 10, max: 60, tasks: ["reviews"] },
  pricing: { label: "Pricing and calendar per week", a: 60, max: 300, tasks: ["pricing"] },
  maintenance: { label: "Maintenance", issues: 2, minutes: 30, tasks: ["maintenance"] },
  admin: { label: "Admin per month", hours: 2, max: 20, tasks: ["bookkeeping", "platformAdmin"] },
};

/** Time-saving tips, matched to the biggest drains (task or category). */
export const tips = [
  { id: "messages", when: ["Guest messages"], text: "Save your most common replies as templates.", tool: "guest-message-generator", linkLabel: "Guest message generator" },
  { id: "checkin", when: ["duringStay"], text: "A clear welcome guide answers questions before they’re asked.", tool: "welcome-guide-builder", linkLabel: "Welcome guide builder" },
  { id: "turnovers", when: ["Turnovers"], text: "Give your cleaner a room-by-room checklist with photo points.", tool: "cleaning-checklist-generator", linkLabel: "Cleaning checklist generator" },
  { id: "restock", when: ["Restocking"], text: "Plan stock by bookings, so you make fewer, bigger restock runs.", tool: "linen-and-supplies-calculator", linkLabel: "Linen and supplies calculator" },
  { id: "handover", when: ["Arrival"], text: "Self check-in (keypad or lockbox) removes travel for every booking." },
  { id: "pricing", when: ["Pricing"], text: "Set a weekly 20-minute pricing slot and review events early.", tool: "uk-event-calendar", linkLabel: "UK event calendar" },
  { id: "maintenance", when: ["Maintenance"], text: "Keep a list of trusted trades and set certificate reminders.", tool: "certificate-reminders", linkLabel: "Certificate reminders" },
  { id: "admin", when: ["Admin"], text: "Track income and costs monthly in one sheet.", href: "financeSheet", linkLabel: "Free finance sheet" },
];

export const wording = {
  whatThisMeans: {
    main: "Your listing takes about {hours} hours a month ({days} working days a year). Your biggest drain is {category} at {drain} hours a month.",
    profit: "Your time earns about {rate} an hour.",
    handover: "About {delegable} of those hours could be handed over to a team, leaving you with the decisions.",
  },
};

/** “Try an example”: test 1 (Quick mode). */
export const example = { note: "Example data: 8 bookings a month with our starting assumptions. Replace with your own figures.", bookings: 8 };
