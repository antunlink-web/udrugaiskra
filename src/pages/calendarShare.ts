type ShareOccurrence = { slug: string; allDay: boolean; occurrenceStart: string; occurrenceEnd: string | null; occurrenceStartDate?: string; occurrenceEndDate?: string };

const dateOnly = /^\d{4}-\d{2}-\d{2}$/;

export function eventShareUrl(origin: string, event: ShareOccurrence) {
  const params = new URLSearchParams({ dogadaj: event.slug });
  const start = event.allDay ? event.occurrenceStartDate : event.occurrenceStart;
  const end = event.allDay ? event.occurrenceEndDate : event.occurrenceEnd;
  if (start) params.set("start", start);
  if (end) params.set("end", end);
  return `${origin}/kalendar?${params}`;
}

export function parseEventShare(search: string) {
  const params = new URLSearchParams(search);
  const slug = params.get("dogadaj")?.trim();
  if (!slug) return null;
  const start = params.get("start");
  const end = params.get("end");
  const validDate = (value: string) => dateOnly.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
  const validInstant = (value: string) => !Number.isNaN(Date.parse(value)) && /(?:Z|[+-]\d{2}:\d{2})$/.test(value);
  if (start && !validDate(start) && !validInstant(start)) return null;
  if (end && !validDate(end) && !validInstant(end)) return null;
  if (end && !start) return null;
  return { slug, start, end };
}
