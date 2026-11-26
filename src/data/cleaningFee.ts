/**
 * Cleaning fee calculator: editable stored content ("cleaningFee.content").
 * Fee presets and VAT are shared figures (fees.*, vat.standardRate). The
 * all-in pricing text is read from the UK Rules Hub (#all-in-pricing).
 */
export const model = {
  version: 1,
  versionDate: "2026-11-26",
  /** Rounding steps offered (£; 0 = no rounding) and the default. */
  roundingOptions: [1, 5, 0],
  defaultRounding: 5,
  /** ASSUMPTION: “7+ nights” counts as this many nights in the stay mix. */
  sevenPlusNights: 7,
  /** “Many short stays” when 1–2 night stays are at least this share of bookings (%). */
  shortStaySharePercent: 40,
  /** Show the stay-mix check when the mix average differs from the entered average by more than this (nights). */
  mixCheckNights: 0.25,
  maxScenarios: 5,
  compareMax: 3,
};

export const defaults = {
  cleanerKind: "flat" as "flat" | "hourly",
  cleanerFlat: 35,
  hours: 2,
  hourRate: 16,
  laundryKind: "flat" as "flat" | "sets",
  laundryFlat: 15,
  bedSets: 1,
  bedSetPrice: 7,
  towelSets: 2,
  towelSetPrice: 2.5,
  consumables: 5,
  avgStay: 3,
  rate: 100,
  mix: [20, 30, 25, 0, 15, 0, 10],
};

/** “Try an example”: the brief’s test 1 with the host-only fee. */
export const example = {
  note: "Example data: a £35 clean, £15 laundry and £5 consumables, 3-night stays at £100 a night. Replace with your own figures.",
  cleanerFlat: 35,
  laundryFlat: 15,
  consumables: 5,
  avgStay: 3,
  rate: 100,
};

export const notes = {
  shortStayFee: "Check if your platform supports a separate short-stay cleaning fee.",
};

export const wording = {
  whatThisMeans: {
    main: "To cover your real turnover cost of {cost} after fees, charge at least {required} (we suggest {rounded}). It adds {perNight} a night at your average stay.",
    shortStays: "Many of your guests stay 1–2 nights, so a separate fee makes those stays look expensive. Consider a hybrid or a short-stay fee if your platform allows it.",
    allIn: "If the fee is compulsory, include it in any headline price you advertise.",
  },
};
