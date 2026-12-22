/**
 * Pack 3, the Growing host pack: a simple pack (no launch plan), so its page
 * lists the members with "Download all". Members as in the seed. Applied to
 * the pack record by `npm run resources:apply-pack -- growing-host-pack`.
 */
import { packSeed } from "@/data/resources.seed";
import type { PackContent } from "../types";

export const slug = "growing-host-pack";
export const title = "Growing host pack";
export const members = packSeed.find((p) => p.slug === slug)!.resources;

export const content: PackContent = {
  menuLabel: "",
  description: "The cleaner onboarding pack, SOP starter pack, inventory and maintenance checklists, a damage report form, the monthly finance sheet, a seasonal pricing planner and a tax year records checklist, in one download.",
  forLine: "The routines, checklists and records that let your short let run without you",
  whoFor: ["Growing hosts", "SA operators", "Co-hosts", "Property managers"],
  whoForLine: "",
  resources: members,
  relatedTools: ["airbnb-hosting-time-calculator", "cleaning-checklist-generator", "occupancy-adr-revpar-calculator", "short-let-profit-calculator"],
  seoTitle: "Growing Airbnb Host Pack: SOPs and Checklists",
  seoDescription: "Free pack for growing UK Airbnb hosts: cleaner onboarding, SOPs, inventory and maintenance checklists, finance, pricing and tax-year records. No sign-up.",
  h1: "",
  shortAnswer: "",
  keywords: [
    "Airbnb SOP template",
    "Airbnb cleaner onboarding",
    "holiday let maintenance checklist",
    "Airbnb inventory checklist",
    "Airbnb damage report form",
    "scale Airbnb business UK",
    "short let systems",
    "Airbnb seasonal pricing",
    "holiday let tax records",
  ],
  fileBase: "growing-host-pack",
  plan: null,
  nations: [],
  howTo: [],
  faq: [],
  serviceLine: null,
  disclaimer: "General guidance for UK short-let hosts, not legal, tax or financial advice.",
  changelog: [],
  build: null,
  preview: null,
};
