import { describe, expect, it } from "vitest";
import { eventDatesForEdit, eventDatesForSave } from "./eventDates";

describe("calendar event dates", () => {
  it("keeps a one-day timed event on one date", () => {
    expect(eventDatesForSave({ date: "2026-10-17", multiDay: false, endDate: "", allDay: false, startTime: "10:00", endTime: "11:00" })).toEqual({ startsAt: "2026-10-17T08:00:00.000Z", endsAt: "2026-10-17T09:00:00.000Z" });
  });

  it("converts timed multi-day dates and times", () => {
    expect(eventDatesForSave({ date: "2026-10-17", multiDay: true, endDate: "2026-10-18", allDay: false, startTime: "10:00", endTime: "18:30" })).toEqual({ startsAt: "2026-10-17T08:00:00.000Z", endsAt: "2026-10-18T16:30:00.000Z" });
    expect(eventDatesForSave({ date: "2026-10-17", multiDay: true, endDate: "2026-10-18", allDay: false, startTime: "10:00", endTime: "" }).endsAt).toBe("2026-10-18T21:59:00.000Z");
  });

  it("stores an all-day inclusive final date as an exclusive end", () => {
    const saved = eventDatesForSave({ date: "2026-10-17", multiDay: true, endDate: "2026-10-18", allDay: true, startTime: "", endTime: "" });
    expect(saved).toEqual({ startsAt: "2026-10-16T22:00:00.000Z", endsAt: "2026-10-18T22:00:00.000Z" });
    expect(eventDatesForEdit(saved.startsAt, saved.endsAt, true)).toMatchObject({ date: "2026-10-17", endDate: "2026-10-18", multiDay: true });
  });

  it("reopens a timed multi-day event with both selected dates", () => {
    const dates = eventDatesForEdit("2026-10-17T08:00:00.000Z", "2026-10-18T16:30:00.000Z", false);
    expect(dates).toMatchObject({ date: "2026-10-17", endDate: "2026-10-18", multiDay: true, startTime: "10:00", endTime: "18:30" });
    expect(eventDatesForSave(dates)).toEqual({ startsAt: "2026-10-17T08:00:00.000Z", endsAt: "2026-10-18T16:30:00.000Z" });
  });

  it("rejects an end date before the start", () => {
    expect(() => eventDatesForSave({ date: "2026-10-18", multiDay: true, endDate: "2026-10-17", allDay: true, startTime: "", endTime: "" })).toThrow(/prije/);
  });
});
