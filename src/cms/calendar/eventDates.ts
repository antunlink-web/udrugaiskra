import { addLocalDays, storedExclusiveEndToAllDayFormDate, storedIsoToZagrebLocal, zagrebLocalToIso } from "./dateTime";

export type EventDates = { date: string; multiDay: boolean; endDate: string; allDay: boolean; startTime: string; endTime: string };

export function eventDatesForEdit(startsAt: string | null, endsAt: string | null, allDay: boolean): EventDates {
  const start = storedIsoToZagrebLocal(startsAt, allDay);
  const date = start.slice(0, 10);
  const end = storedIsoToZagrebLocal(endsAt, allDay);
  const inclusiveEnd = allDay ? storedExclusiveEndToAllDayFormDate(endsAt) : end.slice(0, 10);
  const multiDay = Boolean(date && inclusiveEnd && inclusiveEnd > date);
  return { date, multiDay, endDate: multiDay ? inclusiveEnd : "", allDay, startTime: allDay ? "" : start.slice(11, 16), endTime: allDay ? "" : end.slice(11, 16) };
}

export function eventDatesForSave(values: EventDates, original?: { startsAt: string | null; endsAt: string | null; allDay: boolean }) {
  if (!values.date) throw new Error("Datum je obavezan.");
  if (values.multiDay && !values.endDate) throw new Error("Datum završetka je obavezan.");
  if (values.multiDay && values.endDate < values.date) throw new Error("Datum završetka ne može biti prije datuma početka.");
  if (!values.allDay && !values.startTime) throw new Error("Vrijeme od je obavezno.");
  const startsAt = zagrebLocalToIso(values.allDay ? values.date : `${values.date}T${values.startTime}`, values.allDay);
  let endsAt: string | null;
  if (values.allDay && values.multiDay) {
    endsAt = zagrebLocalToIso(addLocalDays(values.endDate, 1), true);
  } else if (values.allDay) {
    endsAt = original?.allDay && original.endsAt && values.date === storedIsoToZagrebLocal(original.startsAt, true) ? original.endsAt : null;
  } else if (values.multiDay) {
    // A date range needs an end instant. Without an entered time, include the final day through 23:59.
    endsAt = zagrebLocalToIso(`${values.endDate}T${values.endTime || "23:59"}`);
  } else {
    endsAt = values.endTime ? zagrebLocalToIso(`${values.date}T${values.endTime}`) : null;
  }
  if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) throw new Error("Završetak mora biti nakon početka.");
  return { startsAt, endsAt };
}
