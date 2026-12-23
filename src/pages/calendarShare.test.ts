import { describe, expect, it } from "vitest";
import { eventShareUrl, parseEventShare } from "./calendarShare";

describe("calendar share links", () => {
  it("generates and parses a direct event URL", () => {
    const url = eventShareUrl("https://iskra.example", { slug: "jesenski-susret", allDay: true, occurrenceStart: "2026-10-16T22:00:00Z", occurrenceEnd: "2026-10-18T22:00:00Z", occurrenceStartDate: "2026-10-17", occurrenceEndDate: "2026-10-19" });
    expect(url).toBe("https://iskra.example/kalendar?dogadaj=jesenski-susret&start=2026-10-17&end=2026-10-19");
    expect(parseEventShare(new URL(url).search)).toEqual({ slug: "jesenski-susret", start: "2026-10-17", end: "2026-10-19" });
  });

  it("preserves the selected recurring occurrence start and end", () => {
    const url = eventShareUrl("https://iskra.example", { slug: "tjedna-radionica", allDay: false, occurrenceStart: "2026-10-21T16:00:00.000Z", occurrenceEnd: "2026-10-21T17:00:00.000Z" });
    expect(parseEventShare(new URL(url).search)).toEqual({ slug: "tjedna-radionica", start: "2026-10-21T16:00:00.000Z", end: "2026-10-21T17:00:00.000Z" });
    expect(parseEventShare("?dogadaj=tjedna-radionica")).toEqual({ slug: "tjedna-radionica", start: null, end: null });
  });

  it("ignores malformed direct links", () => {
    expect(parseEventShare("?dogadaj=x&start=invalid")).toBeNull();
    expect(parseEventShare("?end=2026-10-19")).toBeNull();
  });
});
