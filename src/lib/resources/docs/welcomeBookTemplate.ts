/**
 * Resource 8, the welcome book template: the same 12 sections, questions and
 * rules as the Welcome guide builder, as text to edit, print or copy. One
 * source feeds the page (through the admin record), the PDF, both Word
 * booklets and the plain text, so the guest text is identical everywhere.
 *
 * The emergency numbers and "If you smell gas" steps are the builder's stored
 * figure (`welcomeGuide.emergency`), never typed here. Files are built from the
 * seed copy of it; `npm run resources:apply` refuses to upload them if the
 * database copy differs, and stores a fingerprint for the admin notice.
 */
import * as wg from "@/data/welcomeGuide";
import type { Emergency, Nation } from "@/lib/tools/welcome-guide/content";
import { formatDate } from "@/lib/tools/figures";
import { numbersChecked, safetyImportant, safetyText } from "../emergency";
import type { TemplateExtra, TemplateMessage } from "../types";

export const slug = "welcome-book-template";
export const version = "1.0";
/** VERIFY: the live domain (brand.siteUrl still says "confirm production domain"). */
export const site = "vaforbnb.co.uk";
export const title = "Welcome book template";
export const subtitle = "12 sections for UK holiday lets, with starter text";

/** The stored emergency content the files are built from (the seed of the shared figure). */
export const storedEmergency: Emergency = wg.emergency;

export const SAFETY = 9;
export type Section = { n: number; title: string; text: string; tip: string };

/** The 12 sections. `text` is the guest's copy (Copy, plain text, booklets); tips are for the host only. */
export function sections(e: Emergency = storedEmergency, nation: Nation | null = null): Section[] {
  return [
    {
      n: 1,
      title: "Welcome",
      text: `Welcome to {Property Name}!
We're so glad you're here. This book has everything you need for a comfortable stay: how things work, our favourite local places, and what to do if you need help.
If there's anything you can't find, just message us. We're happy to help.
{Host or Team Name}`,
      tip: "Keep this to a few warm lines. Add a photo of the property or the view if you like.",
    },
    {
      n: 2,
      title: "Quick facts",
      text: `Wi-Fi: {Wi-Fi Name} · Password: {Wi-Fi Password}
Check-in: from {Check-in Time} · Check-out: by {Check-out Time}
Quiet hours: {Quiet Hours Start} to {Quiet Hours End}
Bin day: {Bin Day}
Contact us: {Contact Method} ({Contact Hours})
Emergency? Call 999. Address: {Full Address including Postcode}`,
      tip: "This is also the printable quick facts card.",
    },
    {
      n: 3,
      title: "Arrival and getting in",
      text: `Check-in is from {Check-in Time}.
Your access code is in your arrival message.
{Arrival Steps, for example: 1. The entrance is the blue door next to the café. 2. The key safe is on the right. 3. Your flat is on the second floor; there's a lift at the end of the hall.}
Parking: {Parking Details}`,
      tip: "Never write door, key safe or alarm codes here.",
    },
    {
      n: 4,
      title: "Wi-Fi and TV",
      text: `Network: {Wi-Fi Name}
Password: {Wi-Fi Password}
The router is {Router Location}. If the Wi-Fi drops, switch the router off at the wall, wait 30 seconds, then switch it back on.
TV: {TV Instructions, for example: Use the black remote. Streaming apps are on the home screen.}
Please log out of any streaming accounts you sign in to before you leave.`,
      tip: "",
    },
    {
      n: 5,
      title: "Heating, hot water and power",
      text: `Heating: {Heating Instructions, for example: The thermostat is in the hallway. Turn the dial to set the temperature.}
Hot water: {Hot Water Instructions}
Fuse box: {Fuse Box Location}
Stopcock (water shut-off): {Stopcock Location}
Gas shut-off: {Gas Shut-off Location, or "Not applicable"}
Please turn the heating down and close the windows when you go out.`,
      tip: "",
    },
    {
      n: 6,
      title: "Kitchen and appliances",
      text: `Oven and hob: {Oven and Hob Instructions}
Dishwasher: {Dishwasher Instructions}
Washing machine: {Washing Machine Instructions}
Other appliances: {Other Appliances}
Spares: you'll find extra {Spares List, for example: toilet roll, bin bags and dishwasher tablets} in {Spares Location}.`,
      tip: "Delete any appliance you don't have. Put longer instructions on a card next to the appliance.",
    },
    {
      n: 7,
      title: "Bins and recycling",
      text: `Please use the indoor bins provided. {Recycling Rule, for example: Glass, cans and plastic go in the blue bin. Food waste goes in the small caddy.}
Outside bins are {Outside Bin Location}. Bin day is {Bin Day}.
Please don't overfill the bins. If they're full, let us know.`,
      tip: "",
    },
    {
      n: 8,
      title: "House rules",
      text: `{Paste your full house rules here.}
Our key rules:
- Maximum {Maximum Guests} guests
- ${wg.starter.noParties.replace(/\.$/, "")}
- No smoking or vaping inside
- Quiet hours from {Quiet Hours Start} to {Quiet Hours End}
- {Pets Rule}. ${wg.starter.assistanceDogs}`,
      tip: "Use our House rules template for the full version.",
    },
    {
      n: SAFETY,
      title: "Safety and emergencies",
      text: safetyText(e, nation),
      tip: "Choose your nation in “Fill in your details” and the right numbers fill in (the editable versions have a page for each nation: keep yours). Your fire escape plan should match your fire risk assessment.",
    },
    {
      n: 10,
      title: "Local guide",
      text: `Our favourite places nearby:
Nearest supermarket: {Supermarket Name} ({Minutes} min {walk / drive})
Coffee: {Café Name} ({Minutes} min {walk})
Food and pubs: {Place 1}, {Place 2}, {Place 3}
Things to do: {Attraction 1}, {Attraction 2}
Parks and walks: {Park or Walk}`,
      tip: `Up to ${wg.limits.places} places is plenty. Say how many minutes away, and how (walk, drive, bus).`,
    },
    {
      n: 11,
      title: "Getting around",
      text: `Nearest station: {Station Name} ({Minutes} min {walk})
Buses: {Bus Routes}
Taxis: {Taxi Notes}
Parking: {Parking Rules, for example: permit zone Monday to Saturday, 8am to 6pm}
Electric car charging: {EV Charging Notes, or "Not available"}`,
      tip: "",
    },
    {
      n: 12,
      title: "Check-out and contact",
      text: `Check-out is by {Check-out Time}. Before you leave, please:
1. Leave used dishes in the sink or dishwasher
2. Gather used towels in the bathroom
3. Put rubbish in the indoor bins
4. Turn off the lights and heating, close the windows, and leave the keys {Key Return Instructions}
There's no need to clean. Our team takes care of that.
Need us during your stay? {Contact Method}. We reply {Contact Hours}. In an emergency, call 999.
Thank you for staying with us. ${wg.starter.review}
{Host or Team Name}`,
      tip: `Keep check-out to ${wg.checks.maxTasks} tasks or fewer. Managed by VA for BnB? For {Contact Hours}, use: “${wg.starter.managed.replace(/^Our team replies /, "").replace(/\.$/, "")}”.`,
    },
  ];
}

/** The 12 questions guests ask most (the builder's stored list), with the sections that answer them. */
const answeredIn: Record<string, number[]> = { wifi: [2, 4], getIn: [3], park: [3, 11], heating: [5], hotWater: [5], cooking: [6], bins: [7], checkout: [2, 12], supermarket: [10], emergency: [SAFETY], contact: [2, 12], rules: [8] };
export const questions = wg.questions.map((q) => ({ q: q.q, sections: answeredIn[q.id] }));

export const howTo = [
  "Fill in your details above, or download the editable version.",
  "Work through the 12 sections. Delete anything that doesn't apply, but keep Safety and emergencies.",
  "Check it answers the 12 questions guests ask most.",
  "Print it as an A5 booklet for the property, and send a digital copy in your pre-arrival message (without codes).",
  "Prefer to build it on screen, with a Wi-Fi QR code? Use our free Welcome guide builder.",
];
/** The PDF's how-to: the same steps, pointing at the page rather than "above". */
export const pdfHowTo = ["Fill in your details on our resource page, or download the editable version.", ...howTo.slice(1)];

export const makeItWork = [
  "Keep it short. Guests skim, so a few lines per section is enough.",
  "Put the quick facts card where guests look first: by the door, on the fridge or inside a kitchen cupboard.",
  "Add photos for anything fiddly: the key safe, the thermostat, the bins.",
  "Never print codes. Send them in your arrival message.",
  "Send a digital copy before arrival, so guests can plan.",
  "Update it whenever something changes: Wi-Fi, appliances, bin day, local places.",
  "Ask your cleaner to check the book is in place and tidy at every turnover.",
];

export const codesWarning = "Never print door, key safe or alarm codes.";
export const builderUrl = `https://www.${site}/free-tools/welcome-guide-builder`;
export const makeItYours = { title: "Make it yours", text: `Build your welcome book on screen, with a Wi-Fi QR code: ${site}/free-tools/welcome-guide-builder` };
export const wifiCard = { title: "Wi-Fi", network: "Network", password: "Password", qrBox: "Stick your Wi-Fi QR code here", note: "Make a QR code with our free Welcome guide builder." };
export const footerLine = wg.wording.footer;

export const disclaimer = (e: Emergency = storedEmergency) =>
  `A general welcome book template. Check every detail is correct for your property and keep it up to date. Emergency numbers checked ${formatDate(e.checked)}. Never print door, key safe or alarm codes. This doesn't replace your fire risk assessment.`;

export const fillFields = ["Property Name", "Host or Team Name", "Check-in Time", "Check-out Time", "Wi-Fi Name", "Wi-Fi Password", "Quiet Hours Start", "Quiet Hours End", "Contact Hours", "Full Address including Postcode"];

/** Typical values, for the tests. */
export const typical: Record<string, string> = { "Property Name": "The Garden Flat", "Host or Team Name": "Sam and the team" };

/** The template cards (kind "section"): guest text, with the tip shown separately. */
export const cards = (e: Emergency = storedEmergency): TemplateMessage[] =>
  sections(e).map((s) => ({
    kind: "section",
    number: s.n,
    title: s.title,
    when: "",
    timeline: "",
    order: s.n,
    purpose: "",
    subject: "",
    important: s.n === SAFETY ? safetyImportant(e) : "",
    text: s.text,
    tip: s.tip,
  }));

const extra = (x: Partial<TemplateExtra> & Pick<TemplateExtra, "kind" | "title">): TemplateExtra => ({ intro: "", columns: [], rows: [], items: [], note: "", label: "", text: "", ...x });

export const questionsExtra = extra({
  kind: "questions",
  title: "The 12 questions guests ask most",
  intro: "Check your welcome book answers each one. Tap a section to jump to it.",
  rows: questions.map((q) => [q.q, q.sections.join(",")]),
});
export const makeItWorkExtra = extra({ kind: "list", title: "Make it work", items: makeItWork });

export const DASHES = "----------------------------------------";

/** Plain text: the 12 sections in order (no tips), separated by dashes, then the numbers for each nation. */
export { numbersChecked };

export function plainText(e: Emergency, rows: string[][]): string {
  const body = sections(e)
    .map((s) => `${s.n}. ${s.title.toUpperCase()}\n${s.text}`)
    .join(`\n\n${DASHES}\n\n`);
  const nations = rows.map((r) => `${r[0]}: emergency ${r[1]} · urgent medical help ${r[2]} · gas emergency ${r[3]} · power cut ${r[4]}`).join("\n");
  return `${body}\n\n${DASHES}\n\nEMERGENCY NUMBERS BY NATION (for section 9; keep the line for your nation)\n${nations}\n${numbersChecked(e)}.\n`;
}
