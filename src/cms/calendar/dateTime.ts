const TIME_ZONE = "Europe/Zagreb";

function parts(value: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(value).reduce<Record<string, string>>((result, part) => {
    if (part.type !== "literal") result[part.type] = part.value;
    return result;
  }, {});
}

export function storedIsoToZagrebLocal(value: string | null | undefined, allDay = false) {
  if (!value) return "";
  const p = parts(new Date(value));
  return allDay ? `${p.year}-${p.month}-${p.day}` : `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function zagrebLocalToIso(value: string, allDay = false) {
  if (!value) return null;
  const local = allDay ? `${value}T00:00` : value;
  const target = Date.parse(`${local}:00Z`);
  let result = new Date(target);
  for (let i = 0; i < 4; i += 1) {
    const p = parts(result);
    const represented = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +(p.second || 0));
    if (represented === target) break;
    result = new Date(result.getTime() + (target - represented));
  }
  return result.toISOString();
}

export function addLocalDays(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function storedExclusiveEndToAllDayFormDate(
  value: string | null | undefined,
) {
  const exclusive = storedIsoToZagrebLocal(value, true);
  return exclusive ? addLocalDays(exclusive, -1) : "";
}

export const ZAGREB_TIME_ZONE = TIME_ZONE;
