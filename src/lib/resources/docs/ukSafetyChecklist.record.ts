/**
 * Resource 2 page copy, applied to the admin record by
 * `npm run resources:apply -- uk-safety-checklist` (the record stays a draft).
 * The VERIFY list blocks publishing until each item is confirmed in admin.
 */
import type { ResourceContent } from "../types";
import { disclaimer } from "./ukSafetyChecklist";

export const scotlandGuidanceUrl = "https://www.gov.scot/publications/short-term-lets-licensing-scheme-part-1-guidance-hosts-operators/";

export const record = {
  slug: "uk-safety-checklist",
  title: "UK safety checklist for holiday lets",
  job: "legal" as const,
  format: "pdf" as const,
  menuColumn: "checklists" as const,
  menuOrder: 2,
  featured: false,
  files: [
    { file: "vaforbnb-uk-safety-checklist-v1-2.pdf", label: "PDF", version: "1.2" },
    { file: "vaforbnb-uk-safety-checklist-v1-2.docx", label: "Word", version: "1.2" },
    { file: "vaforbnb-uk-safety-checklist-v1-2.xlsx", label: "Excel", version: "1.2" },
  ],
  previews: [
    { file: "preview-page-1.png", alt: "UK safety checklist for holiday lets page 1 preview" },
    { file: "preview-page-3.png", alt: "UK safety checklist for holiday lets page 3 preview" },
  ],
  changelogNote: "Colours now match the VA for BnB brand: navy, pink and greys.",
  content: {
    h1: "UK safety checklist for Airbnb and holiday lets",
    shortAnswer:
      "This free UK safety checklist covers what holiday let and Airbnb hosts need to check: fire risk assessment, smoke and carbon monoxide alarms, gas safety, electrical checks, furniture fire labels, legionella and everyday hazards. Each item is marked as law, a Scotland licence condition, or good practice, with a dates log for your certificates.",
    forLine: "Fire, gas, electrical and alarm checks, marked law or good practice",
    keywords: [
      "Airbnb safety checklist UK",
      "holiday let safety checklist",
      "short let safety requirements UK",
      "Airbnb fire safety checklist",
      "holiday let health and safety",
      "serviced accommodation safety checklist",
      "Airbnb gas safety certificate",
      "holiday let fire risk assessment checklist",
      "safety certificates for holiday lets",
      "Airbnb safety requirements UK",
    ],
    inside: [
      "Fire safety: risk assessment, alarms, escape routes, fire blanket, furniture labels",
      "Gas, heating and carbon monoxide",
      "Electrical safety: EICR, appliance testing, visual checks",
      "Water safety: legionella and hot water",
      "Hazards inside and outside: blind cords, windows, stairs, hot tubs and more",
      "Guest safety information for your welcome guide",
      "Certificate and dates log, with sign-off",
      "Clear labels: Law · Scotland licence · Good practice",
    ],
    howTo: [
      "Download the PDF and work through it room by room, or use the editable version.",
      "Start with the items marked “Law”. Book anything missing straight away.",
      "Fill in the dates log on page 3 with your last check and next due date.",
      "Repeat the quick checks (alarms, escape routes, fire blanket) at every turnover. Your cleaner can do them using our Cleaning checklist.",
      "Set reminders for every due date with our free Certificate reminders tool, and check which rules apply to your property with the UK compliance checker.",
    ],
    whoFor: ["New hosts", "Side-hustle hosts", "Holiday let owners", "SA operators", "Property managers"],
    relatedTool: "uk-short-let-compliance-checker",
    alsoTools: ["holiday-let-certificate-reminders"],
    // Shown only once each is published.
    relatedResources: ["uk-short-let-compliance-checklist", "fire-safety-pack", "certificate-and-renewal-log"],
    relatedService: "laundry",
    serviceLine: "We track your certificate dates and book your checks",
    sources: [
      { title: "GOV.UK: Making your small paying guest accommodation safe from fire", url: "https://www.gov.uk/government/publications/making-your-small-paying-guest-accommodation-safe-from-fire" },
      { title: "Fire (Scotland) Act 2005", url: "https://www.legislation.gov.uk/asp/2005/5" },
      { title: "Fire and Rescue Services (Northern Ireland) Order 2006", url: "https://www.legislation.gov.uk/nisi/2006/1254" },
      { title: "HSE: Gas safety, landlords and letting agents", url: "https://www.hse.gov.uk/gas/landlords/" },
      { title: "Furniture and Furnishings (Fire) (Safety) Regulations 1988", url: "https://www.legislation.gov.uk/uksi/1988/1324" },
      { title: "HSE: Legionnaires’ disease", url: "https://www.hse.gov.uk/legionnaires/" },
      { title: "Scottish Government: Short-term lets licensing guidance for hosts and operators", url: scotlandGuidanceUrl },
      { title: "Scottish Government: Satisfactory fire and carbon monoxide detection (tolerable standard guidance)", url: "https://www.gov.scot/publications/tolerable-standard-guidance-satisfactory-fire-carbon-monoxide-detection/" },
      { title: "HSE: Hot and cold water systems (legionella)", url: "https://www.hse.gov.uk/legionnaires/hot-and-cold.htm" },
      { title: "HSE: Spa-pool systems (hot tubs)", url: "https://www.hse.gov.uk/legionnaires/spa-pools.htm" },
      { title: "NI Business Info: Fire, gas and electricity safety in tourism businesses", url: "https://www.nibusinessinfo.co.uk/content/fire-gas-and-electricity-safety-tourism-business" },
    ],
    rulesAnchors: [
      { label: "Fire risk assessment and alarms", anchor: "fire-risk-assessment" },
      { label: "Gas safety", anchor: "gas-safety" },
      { label: "Electrical safety", anchor: "electrical-safety" },
      { label: "Furniture fire safety", anchor: "furniture-fire-safety" },
      { label: "Legionella", anchor: "legionella" },
      { label: "Scotland licence", anchor: "scotland-licence" },
    ],
    nationNotes: [
      { nation: "England", note: "Fire risk assessment: law. Gas safety, if you have gas: law. EICR and PAT: good practice. A national short-let register is coming.", anchor: "england-register" },
      { nation: "Wales", note: "As England for safety. You must also register with the Welsh Revenue Authority by 31 March 2027.", anchor: "wales-register" },
      { nation: "Scotland", note: "Licence conditions include electrical checks (EICR and PAT), smoke, heat and carbon monoxide alarms, and your licence number in every listing.", anchor: "scotland-licence" },
      { nation: "Northern Ireland", note: "Fire safety law applies, and you need a Tourism NI certificate. Gas appliances need a yearly check by a Gas Safe registered engineer. Electrical checks aren’t a legal requirement, but the appliances you provide must be safe, so regular checks are recommended.", anchor: "ni-certificate" },
    ],
    faq: [
      {
        q: "What safety certificates do I need for an Airbnb in the UK?",
        a: "If you have gas, you need a gas safety record from a Gas Safe registered engineer every 12 months. Every short let needs a written fire risk assessment. In Scotland, the short-term let licence also requires electrical checks (EICR and appliance testing). Elsewhere, an EICR is strongly recommended, and insurers often expect one. Use the dates log in this checklist to track them.",
      },
      {
        q: "Do I need a fire risk assessment for a holiday let?",
        a: "Yes. Anyone letting accommodation to paying guests must have a fire risk assessment, even for one night, under fire safety law in England and Wales, Scotland and Northern Ireland. Write it down, act on what it finds, and review it regularly, usually yearly and after any changes. GOV.UK has a guide for small paying guest accommodation.",
      },
      {
        q: "Does a holiday let need a gas safety certificate?",
        a: "Yes, if the property has gas appliances. HSE’s guidance on landlords’ gas safety duties covers holiday accommodation. A Gas Safe registered engineer must check appliances, fittings and flues every 12 months, and you should keep the record. Fit a carbon monoxide alarm near gas appliances as well.",
      },
      {
        q: "Is an EICR required for a holiday let?",
        a: "In Scotland, yes: electrical installation checks are a condition of the short-term let licence. In England, Wales and Northern Ireland there’s no specific legal requirement for holiday lets, but an EICR is strongly recommended to show the installation is safe, and many insurers expect one. Use the next inspection date on your report.",
      },
      {
        q: "Do I need a carbon monoxide alarm in my Airbnb?",
        a: "Fit one in any room with a fuel-burning appliance, such as a gas boiler or log burner. In Scotland, it’s a short-term let licence condition. Elsewhere, it’s strongly recommended good practice and something your fire and gas safety checks should cover. Test it regularly, along with your smoke alarms.",
      },
      {
        q: "How often should I test smoke alarms in a holiday let?",
        a: "Check that every alarm is present and not covered at each turnover, and press the test button at least monthly. Replace batteries and alarms as the manufacturer says. Your fire risk assessment may set its own schedule. Record the tests in the dates log on page 3 of this checklist.",
      },
      {
        q: "Does the Excel version work in Google Sheets?",
        a: "Yes. We've tested the Excel version in Microsoft Excel and Google Sheets: every check comes through, and the Y/N drop-downs work in both. In Google Sheets, use File, then Import, to open the .xlsx file, or upload it to Google Drive. If you'd rather tick it off on paper, print the PDF instead.",
      },
    ],
    disclaimer,
    changelog: [],
    /** "| VA for BnB" is added by the site: "UK Holiday Let Safety Checklist (Free PDF) | VA for BnB". */
    seoTitle: "UK Holiday Let Safety Checklist (Free PDF)",
    seoDescription: "Free Airbnb safety checklist for UK holiday lets: fire, gas, electrical, alarms and legionella, with law vs good practice marked. PDF, no sign-up.",
    countOverride: null,
    /**
     * All confirmed on 28 November 2026 against the sources above:
     * Scotland alarms (licence guidance + tolerable standard guidance: interlinked smoke and heat alarms, CO alarms);
     * CO alarms outside Scotland are good practice (the England alarm regulations cover tenancies; GOV.UK points holiday lets to HSE guidance);
     * hot water "at least 60°C" (HSE); hot tubs (HSE HSG282: drain, clean and refill between lets, manage under the legionella risk assessment);
     * Scottish Government URL live; Scotland licence conditions list; NI gas (yearly check is law) and electrical (not a legal requirement)
     * and furniture (applies to self-catering) from NI Business Info; Wales registration by 31 March 2027 (gov.wales).
     */
    verify: [],
    notes: [],
    rulesSnapshot: [],
    linkedSnapshot: [],
    showRulesDate: false,
    spreadsheetWorksIn: ["Microsoft Excel", "Google Sheets"],
    templates: null,
    guide: null,
    sheet: null,
    pack: null,
  } satisfies ResourceContent,
};
