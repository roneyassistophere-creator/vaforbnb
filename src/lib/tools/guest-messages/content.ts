import type { Channel, FieldType, Length, Tone } from "@/data/guestMessages";
import { jsonFigure, type Figures } from "@/lib/tools/figures";

export type { Channel, FieldType, Length, Tone };

export type FieldDef = { label: string; type: FieldType; hint?: string; profile?: string; options?: string[] };
export type Variant = { id: string; label: string };
export type Situation = {
  id: string;
  group: string;
  label: string;
  useWhen: string;
  icon: string;
  variants?: Variant[];
  postBookingOnly?: boolean;
  publicReply?: boolean;
  reviewRequest?: boolean;
  subject: string;
  notes?: string;
  link?: { href: string; label: string };
};
export type Template = { situation: string; variant?: string; channel?: Channel; tone?: Tone; length?: Length; subject?: string; body: string; fields: string[]; required?: string[] };
export type Rules = {
  contact: { phoneMinDigits: number; webMarkers: string[]; emails: boolean; handles: boolean };
  offPlatform: string[];
  gating: { phrases: string[]; incentiveWords: string[] };
  codeWords: string[];
  argumentative: string[];
  compensation: string[];
  publicReplyMax: number;
  twentyFourSeven: string[];
  smsLimits: { gsm: number; gsmPart: number; unicode: number; unicodePart: number };
  messages: Record<"contact" | "earlyCodes" | "gating" | "publicReply" | "discrimination" | "empty" | "twentyFourSeven", string>;
};
export type PlanStep = { step: number; situation: string; when: string; anchor: "booking" | "checkIn" | "checkOut"; days?: number; time?: string; needsRegister?: boolean; minNights?: number };
export type Profile = Record<string, string>;
export type Example = { note: string; situation: string; guestName: string; profile: Profile };

/** The stored template library (figure "guestMessages.library"). */
export type Library = {
  library: { version: number; versionDate: string; lastReviewed: string };
  groups: { id: string; label: string }[];
  fields: Record<string, FieldDef>;
  situations: Situation[];
  templates: Template[];
  rules: Rules;
  plan: PlanStep[];
  example: Example;
};

/** The library plus the House rules generator's discrimination word list (one shared list). */
export type Content = Library & { discrimination: string[] };

export const libraryKey = "guestMessages.library";
export const figureKeys = [libraryKey, "houseRules.checker"];

/** Throws if the stored library is malformed (the admin editor validates before saving). */
export function checkLibrary(x: unknown): Library {
  const l = x as Library;
  if (!l || !l.library || !Array.isArray(l.groups) || !l.fields || !Array.isArray(l.situations) || !Array.isArray(l.templates) || !l.rules || !Array.isArray(l.plan) || !l.example) {
    throw new Error("Guest message figures: guestMessages.library is missing or malformed.");
  }
  return l;
}

export function readContent(figures: Figures): Content {
  const lib = checkLibrary(jsonFigure<Library>(figures, libraryKey));
  const hr = jsonFigure<{ discrimination?: { words?: string[] } }>(figures, "houseRules.checker");
  return { ...lib, discrimination: hr.discrimination?.words ?? [] };
}

export const channels: { id: Exclude<Channel, "any">; label: string; direct: boolean }[] = [
  { id: "airbnb", label: "Airbnb message", direct: false },
  { id: "booking", label: "Booking.com message", direct: false },
  { id: "direct-email", label: "Direct (email)", direct: true },
  { id: "direct-sms", label: "Direct (WhatsApp/SMS)", direct: true },
  { id: "public-reply", label: "Public review reply", direct: false },
];
export const isDirect = (c: Channel) => c === "direct-email" || c === "direct-sms";
export const tones: { id: Tone; label: string }[] = [
  { id: "friendly", label: "Friendly" },
  { id: "professional", label: "Professional" },
  { id: "short", label: "Short" },
];
export const lengths: { id: Length; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "brief", label: "Brief" },
];

/** Field keys that My property stores (in dictionary order). */
export const profileKeys = (c: Library) => Object.entries(c.fields).filter(([, f]) => f.profile).map(([, f]) => f.profile as string);
export const situationById = (c: Library, id: string) => c.situations.find((s) => s.id === id);
