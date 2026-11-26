import type { FaqEntry } from "@/lib/seo";
import type { Content } from "@/lib/tools/cleaning-fee";
import { percent } from "@/lib/tools/format";

/** Page copy for /free-tools/airbnb-cleaning-fee-calculator. Fee presets come from stored figures. */

export const hero = {
  shortAnswer:
    "Enter what each turnover really costs: cleaner, laundry, consumables and anything else. You'll get a cleaning fee that actually covers it after platform fees, see what it adds per night at each stay length, and compare it with folding cleaning into your nightly rate.",
  privacy: "Your figures stay on your device.",
};

export const faq: FaqEntry[] = [
  { q: "Should I charge a cleaning fee on Airbnb?", a: "Many hosts do. Others fold it into the nightly rate, which can make short stays look better value. The calculator compares both on your figures." },
  { q: "Why is the suggested fee higher than my cleaning cost?", a: "Platform fees (and VAT, if you're registered) are usually taken from the cleaning fee too. To end up with your full cost, the fee has to be a little higher." },
  { q: "Do I have to show the cleaning fee upfront?", a: "If it's compulsory, it must be included in any headline price you advertise, for example on your own website or social media." },
  { q: "What should a turnover cost include?", a: "Cleaner time, laundry, consumables like toiletries and tea, waste collection, travel or key handover, and an allowance for breakages." },
  { q: "What's better for short stays?", a: "A separate fee makes 1- and 2-night stays expensive per night. Folding it into the rate is cheaper for short stays but undercharges them and overcharges long stays. The Compare tab shows the exact effect." },
  { q: "Can I charge a different fee for short stays?", a: "Some platforms let you set a separate cleaning fee for short stays. Check your platform's settings. The calculator can model it." },
];

export function howItWorks(c: Content): { id: string; title: string; text: string; assumption?: string }[] {
  return [
    { id: "cost", title: "Cost per turnover", text: "Cleaner (a flat fee, or hours × rate) + laundry (flat, or bed sets × price + towel sets × price) + consumables + waste + travel + inspection + breakage allowance + other." },
    { id: "gross-up", title: "The gross-up", text: `From each £1 of cleaning fee you keep k = (1 − platform fee − management on cleaning fees) ÷ (1 + VAT, if registered). With the host-only fee of ${percent(c.fees.hostOnly)}, k is ${(1 - c.fees.hostOnly).toFixed(3)}. The fee that covers your cost = cost ÷ k, rounded up to your chosen step.` },
    { id: "options", title: "Four ways to charge", text: "A: a separate fee. B: fold it into the rate (nightly uplift = cost ÷ average stay ÷ what you keep from the rate; management on cleaning fees doesn’t apply to the rate). C: a smaller fee plus a smaller uplift for the rest. D: a separate short-stay fee, if your platform supports one." },
    { id: "keep", title: "What you keep, by stay length", text: "Fee part × (1 − platform fee − management) + rate part × (1 − platform fee), both ÷ VAT if registered, minus the cleaning cost. Folding in collects exactly the cost only at your average stay: shorter stays collect less, longer stays more." },
    { id: "mix", title: "Your stay mix", text: "Across 100 bookings, each option’s cleaning money (after fees) is compared with 100 × your cost.", assumption: `“7+ nights” counts as ${c.model.sevenPlusNights} nights.` },
  ];
}

export const limits = {
  title: "Limits",
  points: ["It only uses your figures: there are no market averages.", "Platforms change their fee settings and display rules; check your own account.", "Mid-stay cleans are shown separately and aren’t part of the turnover fee."],
};

export const related = { title: "Related tools", ids: ["short-let-profit-calculator", "linen-and-supplies-calculator", "cleaning-checklist-generator"] };
