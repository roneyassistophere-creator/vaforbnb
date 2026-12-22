import { describe, expect, it } from "vitest";
import { figuresSeed } from "@/data/figures.seed";
import type { Figures } from "../figures";
import { buildAllSchedules } from "./schedule";
import { emptyStore } from "./store";
import { importIntoStore, parseLog, parseLogDate, splitTable } from "./importLog";
import { buildCalendarFile, eventCount } from "./calendar";

const figures: Figures = Object.fromEntries(figuresSeed.map((f) => [f.key, f]));
const site = { url: "https://www.vaforbnb.com", toolPath: "/free-tools/holiday-let-certificate-reminders", rulesPath: "/uk-short-let-rules" };

/** The workbook's Certificates tab (title rows, header on row 5, 7 example rows), as a CSV saved from it: dates as the sheet shows them. */
const savedCsv = [
  "Certificates and renewals,,,,,,,,,,,,,,,",
  '"One row per check, certificate or renewal. Yellow columns are yours; white columns work out the next due date and status.",,,,,,,,,,,,,,,',
  ",,,,,,,,,,,,,,,",
  ",,,,,,,,,,,,,,,",
  "Property,Item,Last done or issued,Due date on document (optional),Your interval in months (optional),Interval used (months),Next due,Days left,Status,Basis,Provider or contractor,Certificate or reference no.,Copy saved?,Where it's saved,Notes,Sort key",
  '"Flat 2, Canal St",Gas safety record,20 Dec 2025,,,12,20 Dec 2026,16,Due soon,"Law if you have gas appliances: checked every 12 months by a Gas Safe registered engineer.",[Gas engineer],GS-EXAMPLE,Yes,Shared drive / Certificates,EXAMPLE,46376.00006',
  '"Flat 2, Canal St",Electrical installation report (EICR),01 Mar 2022,01 Mar 2027,,60,01 Mar 2027,87,OK,"Use the next inspection date on your report if it has one.",[Electrician],EICR-EXAMPLE,Yes,Shared drive / Certificates,EXAMPLE,46447.00007',
  '"Flat 2, Canal St",Fire risk assessment review,01 Nov 2025,,,12,01 Nov 2026,-33,Overdue,"Law to have one and keep it under review.",Owner,,Yes,Shared drive / Fire,EXAMPLE,46327.00008',
  "Seaview Cottage,Holiday let insurance,01 Mar 2026,,,12,01 Mar 2027,87,OK,Your policy renewal date (enter it as the due date if it differs).,[Insurer],POL-EXAMPLE,Yes,Email,EXAMPLE,46447.00009",
  "Seaview Cottage,Smoke and heat alarm replacement,01 May 2019,,,120,01 May 2029,879,OK,\"Typically around 10 years, or as the manufacturer says (date on the alarm).\",[Electrician],,No,,EXAMPLE,47239.0001",
  "Seaview Cottage,Carbon monoxide alarm replacement,01 Feb 2024,,,,,,Add a due date,As the manufacturer says: enter the replace-by date on the alarm.,[Electrician],,Yes,,EXAMPLE: add the replace-by date from the alarm,",
  "Seaview Cottage,Boiler service,15 Dec 2025,,,12,15 Dec 2026,11,Due soon,As the manufacturer advises. We suggest yearly.,[Heating engineer],,Yes,Email,EXAMPLE,46371.00012",
  ",,,,,,,,,,,,,,,",
  ",,,,,,,,,,,,,,,",
].join("\r\n");

/** The brief's test rows, with UK dates and the boiler's Next due left blank. */
const ukRows = [
  "Property\tItem\tLast done or issued\tDue date on document (optional)\tInterval used (months)\tNext due",
  "Flat 2, Canal St\tGas safety record\t20/12/2025\t\t12\t20/12/2026",
  "Flat 2, Canal St\tElectrical installation report (EICR)\t01/03/2022\t01/03/2027\t60\t01/03/2027",
  "Flat 2, Canal St\tFire risk assessment review\t01/11/2025\t\t12\t01/11/2026",
  "Seaview Cottage\tHoliday let insurance\t01/03/2026\t\t12\t01/03/2027",
  "Seaview Cottage\tSmoke and heat alarm replacement\t01/05/2019\t\t120\t01/05/2029",
  "Seaview Cottage\tCarbon monoxide alarm replacement\t\t\t\t",
  "Seaview Cottage\tBoiler service\t15/12/2025\t\t12\t",
].join("\n");

const dueOf = (r: ReturnType<typeof parseLog>, item: string) => r.rows.find((x) => x.item === item)?.due;

describe("Import from your log", () => {
  it("dates: dd/mm/yyyy, yyyy-mm-dd and the sheet's own “20 Dec 2025”; anything else is rejected", () => {
    expect(parseLogDate("20/12/2025")).toBe("2025-12-20");
    expect(parseLogDate("1/3/2027")).toBe("2027-03-01");
    expect(parseLogDate("2026-12-20")).toBe("2026-12-20");
    expect(parseLogDate("20 Dec 2025")).toBe("2025-12-20");
    expect(parseLogDate("1 March 2027")).toBe("2027-03-01");
    expect(parseLogDate("")).toBeNull();
    for (const bad of ["2026/12/20", "12/20/2026", "31/02/2026", "20-12-2026", "next year", "46376"]) expect(parseLogDate(bad), bad).toBe("invalid");
  });

  it("the brief's rows: 7 in → 6 reminders, 1 “Needs a date”, with the right due dates", () => {
    const r = parseLog(ukRows);
    expect(r.problem).toBeNull();
    expect(r.errors).toEqual([]);
    expect(r.rows).toHaveLength(6);
    expect(dueOf(r, "Gas safety record")).toBe("2026-12-20");
    expect(dueOf(r, "Electrical installation report (EICR)")).toBe("2027-03-01");
    expect(dueOf(r, "Fire risk assessment review")).toBe("2026-11-01");
    expect(r.rows.find((x) => x.item === "Boiler service")).toMatchObject({ due: "2026-12-15", from: "interval" });
    expect(r.needsDate.map((n) => n.text)).toEqual(["Needs a date: Carbon monoxide alarm replacement, Seaview Cottage"]);
    expect(r.rows[0].title).toBe("Gas safety record · Flat 2, Canal St");
  });

  it("a CSV saved from the workbook (title rows, quoted names, empty formula rows) gives the same 6 + 1", () => {
    const r = parseLog(savedCsv);
    expect(r.problem).toBeNull();
    expect(r.errors).toEqual([]);
    expect(r.rows.map((x) => [x.title, x.due])).toEqual([
      ["Gas safety record · Flat 2, Canal St", "2026-12-20"],
      ["Electrical installation report (EICR) · Flat 2, Canal St", "2027-03-01"],
      ["Fire risk assessment review · Flat 2, Canal St", "2026-11-01"],
      ["Holiday let insurance · Seaview Cottage", "2027-03-01"],
      ["Smoke and heat alarm replacement · Seaview Cottage", "2029-05-01"],
      ["Boiler service · Seaview Cottage", "2026-12-15"],
    ]);
    expect(r.needsDate).toHaveLength(1);
    expect(r.rows[0].row).toBe(6); // the spreadsheet row number
  });

  it("Next due wins, then Due date on document, then Last done + interval", () => {
    const head = "Property,Item,Last done or issued,Due date on document,Interval used (months),Next due\n";
    expect(dueOf(parseLog(head + "A,X,01/01/2026,01/06/2026,12,01/09/2026"), "X")).toBe("2026-09-01");
    expect(dueOf(parseLog(head + "A,X,01/01/2026,01/06/2026,12,"), "X")).toBe("2026-06-01");
    expect(dueOf(parseLog(head + "A,X,31/01/2026,,1,"), "X")).toBe("2026-02-28"); // the tool's month arithmetic
    expect(parseLog(head + "A,X,01/01/2026,,,").needsDate).toHaveLength(1);
  });

  it("a row with “2026/12/20” is rejected with a message naming that row; the others still import", () => {
    const r = parseLog(ukRows + "\nFlat 2, Canal St\tTV licence\t\t\t\t2026/12/20");
    expect(r.rows).toHaveLength(6);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0].row).toBe(9);
    expect(r.errors[0].text).toBe("Row 9 (TV licence, Flat 2, Canal St): “2026/12/20” in “Next due” isn't a date we can read. Use dd/mm/yyyy or yyyy-mm-dd, then import again.");
  });

  it("headers are found case-insensitively; missing columns get a clear message", () => {
    expect(parseLog("PROPERTY,ITEM,NEXT DUE\nA,Gas safety record,20/12/2026").rows).toHaveLength(1);
    expect(parseLog("Name,Thing\nA,B").problem).toMatch(/Property and Item/);
    expect(parseLog("Property,Item,Notes\nA,B,C").problem).toMatch(/date columns/);
    expect(parseLog("   ").problem).toMatch(/nothing to import/);
  });

  it("split: quoted cells with commas, doubled quotes and CRLF", () => {
    expect(splitTable('a,"b, c","say ""hi"""\r\nd,e,f', ",")).toEqual([
      ["a", "b, c", 'say "hi"'],
      ["d", "e", "f"],
    ]);
  });

  it("into the tool: 2 properties, built-in checks use the log's dates, others become own reminders; the calendar file has 6 events", () => {
    const today = "2026-12-04";
    const s = importIntoStore(emptyStore(), parseLog(savedCsv).rows, today);
    expect(s.properties.map((p) => p.name)).toEqual(["Flat 2, Canal St", "Seaview Cottage"]);
    expect(s.settings.scope).toBe("all");
    const rows = buildAllSchedules(s.properties, figures, today).filter((r) => r.due);
    expect(rows.map((r) => [r.name, r.propertyName, r.due, r.status])).toEqual([
      ["Fire risk assessment review", "Flat 2, Canal St", "2026-11-01", "overdue"],
      ["Boiler service", "Seaview Cottage", "2026-12-15", "soon"],
      ["Gas safety check", "Flat 2, Canal St", "2026-12-20", "soon"],
      ["Electrical report (EICR)", "Flat 2, Canal St", "2027-03-01", "ok"],
      ["Insurance renewal", "Seaview Cottage", "2027-03-01", "ok"],
      ["Smoke and heat alarm replacement", "Seaview Cottage", "2029-05-01", "ok"],
    ]);
    expect(rows.find((r) => r.name === "Gas safety check")!.basis).toBe("Next due from your log");
    const settings = { ...s.settings, includeOverdue: true };
    expect(eventCount(rows, settings)).toBe(6);
    const ics = buildCalendarFile(rows, settings, new Date("2026-12-04T10:00:00Z"), figures, site);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(6);
    expect(ics).toContain("Boiler service due – Seaview Cottage");
  });

  it("re-importing updates the same reminders instead of adding copies", () => {
    const today = "2026-12-04";
    const once = importIntoStore(emptyStore(), parseLog(savedCsv).rows, today);
    const twice = importIntoStore(once, parseLog(savedCsv).rows, today);
    expect(twice.properties).toHaveLength(2);
    expect(twice.properties[1].custom).toHaveLength(2);
  });
});
