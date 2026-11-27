import type { FaqEntry } from "@/lib/seo";
import type { Content } from "@/lib/tools/linen-supplies";

/** Page copy for /free-tools/linen-and-supplies-calculator. Defaults come from stored figures. */

export const hero = {
  shortAnswer: "Enter your beds, bathrooms, guests and how often you have changeovers. You'll get a linen shopping list with the right number of sets for your laundry turnaround, a restock list for consumables with how many packs to order, and the costs per stay if you add prices.",
  privacy: "Your figures stay on your device.",
};

export const faq: FaqEntry[] = [
  { q: "How many sets of linen does an Airbnb need?", a: "Many hosts keep three sets per bed: one on the bed, one in the wash, one spare. If your laundry takes longer or you have back-to-back stays, you may need four or more. The calculator works it out." },
  { q: "How many towels per guest?", a: "At least one bath towel and one hand towel per guest, times your par level. Add pool or beach towels if you have a pool, hot tub or beach nearby." },
  { q: "How much toilet roll do guests use?", a: "It varies. We start from a stored assumption per guest per night, so change it to match what you actually use." },
  { q: "What supplies should I restock?", a: "Toilet roll, kitchen roll, hand soap, washing-up liquid, dishwasher tablets, bin bags, tea, coffee, sugar, and any toiletries you provide." },
  { q: "How do I avoid running out?", a: "Keep a minimum “keep at least” level for each item, restock on a regular cycle, and check stock at every turnover. The cupboard levels sheet does this for you." },
  { q: "What's a par level?", a: "The number of complete sets you own for each bed. Par 3 means three full sets." },
];

export function howItWorks(c: Content) {
  const f = c.figures;
  return [
    { id: "par", title: "Sets per bed (par)", text: `Recommended par = 1 on the bed + the sets in the wash + ${f.spareSets} spare. Sets in the wash = your laundry turnaround in days ÷ the shortest gap between changeovers, rounded up (at least 1; same-day laundry counts as 0 days). It's capped at ${f.maxPar}. For example, a 2-day laundry service with back-to-back stays gives 1 + 2 + 1 = 4 sets.` },
    { id: "linen", title: "Linen to own", text: `Fitted sheets and duvet covers = beds of that size × par. Pillowcases = pillows × par. Towels = maximum guests × towels per guest × par. Bath mats = bathrooms × mats per bathroom × par; tea towels = kitchens × tea towels per kitchen × par. Protectors = beds or pillows × ${f.protectorPar} (one on, one spare). Duvets and pillows are one set per bed.` },
    { id: "supplies", title: "Supplies and restocking", text: `Guest-nights = stays × average guests × average nights. Each item's usage is per stay, per guest per stay, per night, per guest per night or per month. Monthly need ÷ restock cycles a month (weekly 52 ÷ 12, fortnightly 26 ÷ 12, monthly 1) gives the need per cycle. Keep at least = usage per stay × ${f.safetyBufferStays} extra stays, rounded up. To order = need this cycle + keep at least − on hand, rounded up to whole packs.` },
    { id: "costs", title: "Costs", text: "Supplies cost a month uses what you actually use (pack price ÷ pack size), not rounded packs. The yearly linen replacement budget = price × items in use × (turnovers a year ÷ lifespan in washes). Laundry per turnover adds the laundry service's price for each bed set, towel set per guest, bath mat and tea towel." },
  ];
}

export const limits = {
  title: "Limits",
  points: ["Usage figures are our starting assumptions, not measurements.", "Pack sizes and prices vary by shop.", "It assumes an average month; busy months use more."],
};

export const related = { title: "Related tools", ids: ["cleaning-checklist-generator", "cleaning-fee-calculator", "hosting-time-calculator"] };
