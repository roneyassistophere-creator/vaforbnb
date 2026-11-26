import { brand } from "@/config/brand";

/** Hosting time calculator: copy used by the tool (page copy is in the page's content.ts). */
export const copy = {
  disclaimer: "Unexpected problems often take longer than planned, so treat the result as a minimum. Default minutes are our starting assumptions, not statistics.",
  assumptionsChip: "Default minutes are our starting assumptions. Enter your own for an accurate answer.",
  pdfModal: {
    title: "Get your hosting time report",
    intro: "Your PDF is made on this device and downloads straight away. Your figures are never sent to us. Add your email only if you’d like occasional time-saving tips.",
    consent: `Email me occasional time-saving tips and updates from ${brand.name}. Unsubscribe any time.`,
    submit: "Download the PDF",
    done: "Your PDF has downloaded.",
    error: "Your PDF has downloaded, but we couldn’t save your email. Try again later.",
  },
  nextStep: { eyebrow: "Next step", title: "Get {hours} hours a month back", text: "Our team handles guest messages, turnovers, reviews and pricing checks, Monday to Saturday, 8am–8pm UK time. You keep the decisions.", cta: "See the Run package", call: "Book a 20-minute call" },
  kit: { badge: "Growing host kit · step 2", eyebrow: "Growing host kit · step 2 of 5", title: "Next in your kit: Booking performance calculator", text: "You know where your hours go. Next, see your occupancy, ADR and RevPAR.", cta: "Booking performance calculator" },
};
