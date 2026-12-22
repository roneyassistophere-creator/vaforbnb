import type * as wg from "@/data/welcomeGuide";
import { jsonFigure, type Figures } from "@/lib/tools/figures";

export type { Nation, SectionId } from "@/data/welcomeGuide";

type Base = {
  model: typeof wg.model;
  nations: typeof wg.nations;
  sections: typeof wg.sections;
  starter: typeof wg.starter;
  appliances: typeof wg.appliances;
  hobTypes: string[];
  accessMethods: string[];
  securityTypes: string[];
  heatingTypes: string[];
  placeCategories: typeof wg.placeCategories;
  modes: string[];
  weights: typeof wg.weights;
  questions: typeof wg.questions;
  themes: typeof wg.themes;
  swatches: string[];
  checks: typeof wg.checks;
  limits: typeof wg.limits;
  wording: typeof wg.wording;
  example: typeof wg.example;
};
export type Emergency = typeof wg.emergency;
/** Word lists shared with the other tools. */
export type SharedLists = { gating: string[]; incentives: string[]; twentyFourSeven: string[]; discrimination: string[] };
export type Content = Base & { emergency: Emergency; shared: SharedLists };
export type Theme = Base["themes"][number];

/** Brand-palette accent swatches for the guide. */
export const brandSwatches = ["#14212B", "#F0595A", "#424245", "#6E6E73"];

export const figureKeys = ["welcomeGuide.content", "welcomeGuide.emergency", "guestMessages.library", "houseRules.checker"];

export function readContent(figures: Figures): Content {
  const c = jsonFigure<Base>(figures, "welcomeGuide.content");
  if (!c.model || !Array.isArray(c.sections) || !c.starter || !Array.isArray(c.weights) || !Array.isArray(c.questions) || !c.checks) throw new Error("Welcome guide figures: welcomeGuide.content is missing or malformed.");
  const emergency = jsonFigure<Emergency>(figures, "welcomeGuide.emergency");
  if (!emergency?.nations || !Array.isArray(emergency.all)) throw new Error("Welcome guide figures: welcomeGuide.emergency is missing or malformed.");
  const gm = jsonFigure<{ rules?: { gating?: { phrases?: string[]; incentiveWords?: string[] }; twentyFourSeven?: string[] } }>(figures, "guestMessages.library");
  const hr = jsonFigure<{ discrimination?: { words?: string[] } }>(figures, "houseRules.checker");
  return {
    ...c,
    // Accent choices follow the site palette (navy, pink, greys); the custom picker covers anything else.
    swatches: brandSwatches,
    emergency,
    shared: {
      gating: gm.rules?.gating?.phrases ?? [],
      incentives: gm.rules?.gating?.incentiveWords ?? [],
      twentyFourSeven: [...(gm.rules?.twentyFourSeven ?? []), ...c.checks.anyTime],
      discrimination: hr.discrimination?.words ?? [],
    },
  };
}
