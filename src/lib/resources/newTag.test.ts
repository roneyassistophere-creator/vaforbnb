import { describe, expect, it } from "vitest";
import { NEW_TAG_DAYS, newTagSlugs, newUntilFor } from "./newTag";
import { resourceSeed } from "@/data/resources.seed";

describe("the New tag", () => {
  it("specialised resources are New for 90 days after their first publish; everyday ones never", () => {
    expect(NEW_TAG_DAYS).toBe(90);
    expect(newUntilFor("uk-host-guidebook", "2026-11-28T09:00:00Z")).toBe("2027-02-26");
    expect(newUntilFor("cleaning-checklist", "2026-11-28T09:00:00Z")).toBeNull();
    expect(newUntilFor("uk-host-guidebook", null)).toBeNull();
  });
  it("every slug on the list is a real resource", () => {
    const slugs = new Set(resourceSeed.map((r) => r.slug));
    for (const s of newTagSlugs) expect(slugs.has(s), s).toBe(true);
  });
});
