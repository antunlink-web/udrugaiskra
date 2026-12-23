import { describe, expect, test } from "vitest";
import { storedExclusiveEndToAllDayFormDate, storedIsoToZagrebLocal, zagrebLocalToIso } from "./dateTime";

describe("Europe/Zagreb calendar date helpers", () => {
  test("round trips winter and summer local wall-clock time", () => {
    for (const value of ["2026-01-15T17:30", "2026-07-15T17:30"]) {
      expect(storedIsoToZagrebLocal(zagrebLocalToIso(value))).toBe(value);
    }
  });

  test("round trips local all-day midnight without browser timezone", () => {
    const stored = zagrebLocalToIso("2026-07-15", true);
    expect(storedIsoToZagrebLocal(stored, true)).toBe("2026-07-15");
  });

  test("converts an exclusive all-day end back to the final visible day", () => {
    const storedExclusiveEnd = zagrebLocalToIso("2026-07-17", true);
    expect(storedExclusiveEndToAllDayFormDate(storedExclusiveEnd)).toBe("2026-07-16");
  });
});
