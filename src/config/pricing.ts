/**
 * Prices in GBP. A value of 0 shows the "£[PRICE]" placeholder everywhere,
 * so the site can launch before prices are final. Set real numbers here and
 * the home page, services hub, pricing cards and estimator all update.
 */
export const prices = {
  /** Run package, per property per month */
  run: 60,
  /** Guest communication only, per property per month */
  guestOnly: 0,
  /** Grow package, from (per service per month) */
  grow: 350,
  /** Build package, from (one-off) */
  build: 100,
  /** SEO for short lets, per month */
  seoMonthly: 350,
  /** Social media, per month */
  socialMonthly: 350,
  /** Direct booking website, one-off */
  websiteOneOff: 350,
  /** SOP library, one-off */
  sopOneOff: 100,
  /** Tailored SOPs, one-off (from) */
  sopTailored: 0,
  /** SOPs built from scratch, one-off (from) */
  sopCustom: 0,
  /** One-off listing rebuild (from) */
  listingRebuild: 0,
  /** Direct booking website care plan, per month (from) */
  websiteCare: 0,
} as const;

export type PriceKey = keyof typeof prices;

/** "From" price for each single service (keys match ids in src/content/services.ts). 0 = placeholder. */
export const singleServicePrices: Record<string, number> = {
  guest: 0,
  listing: 0,
  pricing: 0,
  clean: 0,
  laundry: 0,
  reviews: 0,
  finance: 0,
  website: 350,
  seo: 350,
  social: 350,
  sops: 100,
  cohost: 0,
};

/**
 * One-off onboarding fee per property for the Run package: one month of Run.
 * Charged once per property, including each new property added later
 * (listing it on every platform, optimising it and setting up its pricing).
 */
export const onboardingFee = prices.run;

export const PRICE_PLACEHOLDER = "£[PRICE]";

export const formatMoney = (n: number) =>
  "£" + Math.round(n).toLocaleString("en-GB");

/** "£120" when set, otherwise "£[PRICE]" */
export const showPrice = (n: number) => (n > 0 ? formatMoney(n) : PRICE_PLACEHOLDER);
