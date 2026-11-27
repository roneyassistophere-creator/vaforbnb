import type * as cc from "@/data/cleaningChecklist";
import { jsonFigure, type Figures } from "@/lib/tools/figures";

export type { CleanType, Frequency, Photo } from "@/data/cleaningChecklist";

export type LibraryItem = (typeof cc.items)[number];
export type Language = (typeof cc.languages)[number];
export type Library = {
  library: typeof cc.library;
  cleanTypes: typeof cc.cleanTypes;
  areas: typeof cc.areas;
  conditionKeys: string[];
  bedTypes: typeof cc.bedTypes;
  rooms: typeof cc.rooms;
  appliances: typeof cc.appliances;
  hobTypes: string[];
  extras: typeof cc.extras;
  items: LibraryItem[];
  languages: Language[];
  labels: Record<string, string>;
  rules: typeof cc.rules;
  defaultRestock: { name: string; par: number }[];
  example: typeof cc.example;
};

export const libraryKey = "cleaningChecklist.library";
export const figureKeys = [libraryKey];

export function checkLibrary(x: unknown): Library {
  const l = x as Library;
  if (!l || !l.library || !Array.isArray(l.items) || !Array.isArray(l.areas) || !Array.isArray(l.cleanTypes) || !l.rules || !Array.isArray(l.languages)) {
    throw new Error("Cleaning checklist figures: cleaningChecklist.library is missing or malformed.");
  }
  return l;
}
export const readContent = (figures: Figures): Library => checkLibrary(jsonFigure<Library>(figures, libraryKey));
