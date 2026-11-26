import type { FaqEntry } from "@/lib/seo";
import type { Content } from "@/lib/tools/hosting-time";

/** Page copy for /free-tools/airbnb-hosting-time-calculator. Defaults come from stored content. */

export const hero = {
  shortAnswer:
    "Enter your bookings and how long each task takes, or start from our assumptions and adjust them. You'll see your hosting hours per month and per year, your biggest time drains, how often you're interrupted out of hours, what your time is worth, and how much of it could be handed over.",
  privacy: "Your figures stay on your device.",
};

export const faq: FaqEntry[] = [
  { q: "How much time does an Airbnb take to manage?", a: "It depends on bookings, stay length, whether you clean yourself and how organised you are. This tool works it out from your own numbers." },
  { q: "Where do hosts lose most time?", a: "Often messaging and turnover coordination, but your result shows your own biggest drain." },
  { q: "Are the default minutes accurate?", a: "They're our starting assumptions from running short lets. Replace them with your own for an accurate answer." },
  { q: "What does “effective hourly earnings” mean?", a: "Your monthly profit divided by your monthly hosting hours. It shows what your time is really earning." },
  { q: "Which tasks can I hand over?", a: "Most day-to-day work, like guest messages, cleaner coordination, reviews and pricing checks. Decisions, approvals and anything legal stay with you." },
];

export function howItWorks(c: Content): { id: string; title: string; text: string }[] {
  const m = c.model;
  return [
    { id: "formula", title: "The formula", text: `Monthly minutes = bookings × per-booking tasks + turnovers × per-turnover tasks + enquiries × minutes + ${+m.weeksPerMonth.toFixed(2)} × weekly tasks (52 ÷ 12) + monthly tasks + yearly tasks ÷ 12. An in-person handover counts minutes on site plus travel both ways.` },
    { id: "outputs", title: "Hours, days and value", text: `Hours a year = hours a month × 12. Working days = hours a year ÷ ${m.hoursPerWorkingDay} hours. Effective hourly earnings = monthly profit ÷ monthly hours. Bookings from occupancy = ${m.daysPerMonth} × occupancy ÷ average stay.` },
    { id: "handover", title: "How “hand it over” is worked out", text: "Each task has a share that a team could take on (100% for messages, turnovers, reviews and pricing; 50% for admin and compliance; 0% for physical jobs like restocking or cleaning yourself). Out-of-hours messages are partly covered, because our team works Monday to Saturday, 8am–8pm UK time. The result is “about” and “could”: never an exact promise." },
    { id: "portfolio", title: "Several properties", text: "Per-booking, per-turnover and pricing time is counted for each property. With the shared toggle on, admin (bookkeeping, platform admin, compliance and tax) is counted once." },
  ];
}

export const limits = {
  title: "Limits",
  points: ["It only knows the minutes you enter, or our starting assumptions.", "Unexpected problems, like a leak or a guest issue, often take longer than planned.", "The handover share is a guide to what a team could do, not a quote."],
};

export const related = { title: "Related tools", ids: ["guest-message-generator", "welcome-guide-builder", "short-let-vs-long-let"] };
