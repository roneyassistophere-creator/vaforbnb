import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rules as hubRules } from "@/app/(pages)/uk-short-let-rules/content";
import { figuresSeed } from "@/data/figures.seed";
import { findCard, hubAnchors } from "@/lib/resources/rulesLink";
import { readZipEntry } from "@/lib/resources/zip";
import type { Figures } from "../figures";
import { mapFigure } from "../figures";
import { intervalHash, intervalKeys, intervalRows, logItems, NO_INTERVAL } from "./intervals";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const WORKBOOK = "resources/certificate-and-renewal-log/vaforbnb-certificate-and-renewal-log-v1-0.xlsx";

/** The workbook's Lists tab, rows 5+: [item, months or "", basis, card]. */
function listsTab(): string[][] {
  const xml = new TextDecoder().decode(readZipEntry(new Uint8Array(readFileSync(WORKBOOK)), "xl/worksheets/sheet6.xml")!);
  const unesc = (s: string) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const out: string[][] = [];
  for (const [, n, body] of xml.matchAll(/<row r="(\d+)"[^>]*>(.*?)<\/row>/g)) {
    if (+n < 5) continue;
    const cell = (col: string) => {
      const m = new RegExp(`<c r="${col}${n}"[^>]*>(.*?)</c>`).exec(body);
      if (!m) return "";
      const t = /<t[^>]*>(.*?)<\/t>/.exec(m[1]);
      const v = /<v>(.*?)<\/v>/.exec(m[1]);
      return unesc(t?.[1] ?? v?.[1] ?? "");
    };
    if (cell("A")) out.push([cell("A"), cell("B"), cell("C"), cell("D")]);
  }
  return out;
}

describe("one interval table: the workbook's Lists tab and the stored figures", () => {
  const tab = listsTab();
  it("same 20 items, in the same order, with the same basis and Rules Hub card", () => {
    expect(tab).toHaveLength(20);
    expect(logItems.map((i) => i.item)).toEqual(tab.map((r) => r[0]));
    expect(logItems.map((i) => i.basis)).toEqual(tab.map((r) => r[2]));
    expect(logItems.map((i) => (i.anchor ? `#${i.anchor}` : ""))).toEqual(tab.map((r) => r[3]));
  });
  it("every stored interval equals the workbook's usual interval (and items with none use the date on the document)", () => {
    for (const [i, r] of intervalRows(figures).entries()) {
      expect(r.months === null ? "" : String(r.months), r.item).toBe(tab[i][1]);
      if (r.months === null) expect(r.interval).toBe(NO_INTERVAL);
    }
    expect(intervalRows(figures).find((r) => r.item === "Gas safety record")!.interval).toBe("12 months");
    expect(intervalRows(figures).find((r) => r.item === "Electrical installation report (EICR)")!.interval).toBe("5 years");
  });
  it("each stored interval has a source (or “Our suggestion”) and a last-checked date", () => {
    for (const k of intervalKeys) {
      expect(figures[k], k).toBeDefined();
      expect(figures[k].sourceTitle, k).toBeTruthy();
      expect(figures[k].lastChecked, k).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("every card exists on the UK Rules Hub", () => {
    const anchors = hubAnchors();
    for (const i of logItems) if (i.anchor) expect(anchors.has(i.anchor), i.anchor).toBe(true);
    expect(findCard("epc")!.q).toBe("Does a holiday let need an EPC?");
  });
  it("the fingerprint changes when an interval changes", () => {
    const v = Object.fromEntries(intervalKeys.map((k) => [k, figures[k].value]));
    expect(intervalHash(v)).not.toBe(intervalHash({ ...v, "cert.boiler.months": 6 }));
  });
  it("the reminders tool's legionella tag matches the Rules Hub card (Law now: required)", () => {
    expect(findCard("legionella", hubRules)!.kind).toBe("law");
    expect(Object.values(mapFigure(figures, "cert.tag.legionella"))).toEqual(["required", "required", "required", "required"]);
  });
});
