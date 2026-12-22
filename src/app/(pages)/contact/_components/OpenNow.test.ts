import { describe, expect, it } from "vitest";
import { ukStatus } from "./OpenNow";

describe("ukStatus (Mon–Sat, 8am–8pm UK)", () => {
  it("open on a weekday afternoon in winter (GMT)", () => {
    expect(ukStatus(new Date("2026-12-22T14:00:00Z"))).toEqual({ open: true, text: "We’re working now, until 8pm UK time" });
  });
  it("open at 8am UK in summer (BST = UTC+1)", () => {
    expect(ukStatus(new Date("2026-07-06T07:00:00Z")).open).toBe(true);
  });
  it("closed before 8am UK in summer", () => {
    expect(ukStatus(new Date("2026-07-06T06:30:00Z"))).toEqual({ open: false, text: "We’re offline. Back today at 8am UK time" });
  });
  it("closed at 8pm, back tomorrow", () => {
    expect(ukStatus(new Date("2026-12-22T20:00:00Z"))).toEqual({ open: false, text: "We’re offline. Back tomorrow at 8am UK time" });
  });
  it("Saturday evening and Sunday point to Monday", () => {
    expect(ukStatus(new Date("2026-12-26T21:00:00Z")).text).toBe("We’re offline. Back Monday at 8am UK time");
    expect(ukStatus(new Date("2026-12-27T12:00:00Z")).text).toBe("We’re offline. Back tomorrow at 8am UK time");
  });
  it("open on Saturday daytime", () => {
    expect(ukStatus(new Date("2026-12-26T10:00:00Z")).open).toBe(true);
  });
});
