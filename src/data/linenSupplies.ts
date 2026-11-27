/**
 * Linen and supplies calculator: stored defaults (seeded into the figures
 * table). Every usage, count and lifespan is our starting assumption,
 * labelled ASSUMPTION on the page, and editable by the host.
 */

export const model = { version: 1, versionDate: "2026-11-27", lastChecked: "2026-11-27" };

export const bedSizes = [
  { id: "single", label: "Single" },
  { id: "small-double", label: "Small double" },
  { id: "double", label: "Double" },
  { id: "king", label: "King" },
  { id: "super-king", label: "Super king" },
];

export const figures = {
  /** Par: 1 on the bed + in the wash + spare sets, capped. */
  spareSets: 1,
  maxPar: 6,
  minOwnPar: 2,
  maxOwnPar: 8,
  pillowsPerBed: { single: 2, "small-double": 4, double: 4, king: 4, "super-king": 4 } as Record<string, number>,
  towelsPerGuest: { bath: 1, hand: 1, face: 0, sheet: 0, pool: 0 } as Record<string, number>,
  /** Suggested when there's a pool, hot tub or beach nearby. */
  poolTowelsSuggested: 1,
  matsPerBathroom: 1,
  teaTowelsPerKitchen: 2,
  protectorPar: 2,
  cotSheetsPerCot: 2,
  daysPerMonth: 30.4,
  safetyBufferStays: 2,
  /** Restock cycles per month. */
  cycles: { weekly: 52 / 12, fortnightly: 26 / 12, monthly: 1 } as Record<string, number>,
  /** Typical washes before replacing (ASSUMPTION). */
  lifespanWashes: { fitted: 150, cover: 150, pillowcase: 150, bathTowel: 200, handTowel: 200, faceCloth: 200, bathSheet: 200, poolTowel: 150, bathMat: 150, teaTowel: 100, mattressProtector: 100, pillowProtector: 100, cotSheet: 150 } as Record<string, number>,
  /** "Based on guests": guests per bed when working out beds made per stay. */
  guestsPerBed: 2,
};

export type Unit = "stay" | "guest-stay" | "night" | "guest-night" | "month";
export const units: { id: Unit; label: string }[] = [
  { id: "stay", label: "per stay" },
  { id: "guest-stay", label: "per guest per stay" },
  { id: "night", label: "per night" },
  { id: "guest-night", label: "per guest per night" },
  { id: "month", label: "per month" },
];

/** The supplies library (usage, unit and pack size are ASSUMPTIONS). `requires` turns an item off when the appliance isn't there. */
export const supplies: { id: string; name: string; usage: number; unit: Unit; pack: number; itemLabel: string; on: boolean; requires?: "dishwasher" | "washer"; group: string }[] = [
  { id: "toilet-roll", name: "Toilet roll", usage: 0.5, unit: "guest-night", pack: 9, itemLabel: "rolls", on: true, group: "Bathroom" },
  { id: "kitchen-roll", name: "Kitchen roll", usage: 0.5, unit: "stay", pack: 2, itemLabel: "rolls", on: true, group: "Kitchen" },
  { id: "hand-soap", name: "Hand soap", usage: 0.25, unit: "stay", pack: 1, itemLabel: "bottles", on: true, group: "Bathroom" },
  { id: "toiletry-minis", name: "Shower gel, shampoo and conditioner (minis)", usage: 1, unit: "guest-stay", pack: 50, itemLabel: "sets", on: true, group: "Bathroom" },
  { id: "toiletry-refill", name: "Shower gel, shampoo and conditioner (refillable, ml)", usage: 30, unit: "guest-night", pack: 1000, itemLabel: "ml", on: false, group: "Bathroom" },
  { id: "washing-up", name: "Washing-up liquid", usage: 0.1, unit: "stay", pack: 1, itemLabel: "bottles", on: true, group: "Kitchen" },
  { id: "dishwasher-tablets", name: "Dishwasher tablets", usage: 1, unit: "night", pack: 30, itemLabel: "tablets", on: true, requires: "dishwasher", group: "Kitchen" },
  { id: "laundry-detergent", name: "Laundry detergent", usage: 1, unit: "stay", pack: 40, itemLabel: "washes", on: true, requires: "washer", group: "Cleaning" },
  { id: "bin-bags", name: "Bin bags", usage: 2, unit: "stay", pack: 20, itemLabel: "bags", on: true, group: "Kitchen" },
  { id: "tea", name: "Tea bags", usage: 2, unit: "guest-night", pack: 80, itemLabel: "bags", on: true, group: "Welcome" },
  { id: "coffee", name: "Coffee (pods or sachets)", usage: 1, unit: "guest-night", pack: 40, itemLabel: "servings", on: true, group: "Welcome" },
  { id: "sugar", name: "Sugar sachets", usage: 1, unit: "guest-night", pack: 100, itemLabel: "sachets", on: false, group: "Welcome" },
  { id: "milk", name: "Milk (welcome pint)", usage: 1, unit: "stay", pack: 1, itemLabel: "pints", on: false, group: "Welcome" },
  { id: "salt-pepper-oil", name: "Salt, pepper and oil", usage: 0.25, unit: "month", pack: 1, itemLabel: "sets", on: true, group: "Kitchen" },
  { id: "toilet-cleaner", name: "Toilet cleaner", usage: 1, unit: "month", pack: 1, itemLabel: "bottles", on: true, group: "Cleaning" },
  { id: "sponges-cloths", name: "Sponges and cloths", usage: 1, unit: "stay", pack: 10, itemLabel: "pieces", on: true, group: "Cleaning" },
  { id: "bulbs-batteries", name: "Spare light bulbs and batteries", usage: 1, unit: "month", pack: 4, itemLabel: "pieces", on: true, group: "Maintenance" },
  { id: "welcome-pack", name: "Welcome pack items", usage: 1, unit: "stay", pack: 1, itemLabel: "packs", on: false, group: "Welcome" },
];

export const wording = {
  assumptionsChip: "Usage figures are our starting assumptions. Edit them to match your property.",
  disclaimer: "Busy periods, back-to-back stays and larger groups use more. Check stock regularly and adjust the usage figures to what you actually use.",
};

/** “Try an example”: test 1 from the brief (1 king, a twin room, 4 guests). */
export const example = {
  note: "Example data: a sample 2-bedroom flat. Replace it with your own property.",
  propertyName: "Canal View Flat",
};
