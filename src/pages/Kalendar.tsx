import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import hrLocale from "@fullcalendar/core/locales/hr";
import type { DatesSetArg, EventClickArg, EventInput } from "@fullcalendar/core";
import { ExternalLink, Link2, MapPin, Plus } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { addLocalDays, storedIsoToZagrebLocal, zagrebLocalToIso } from "@/cms/calendar/dateTime";
import { eventShareUrl, parseEventShare } from "./calendarShare";
import PageLayout from "@/components/PageLayout";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type CalendarData = { category?: string; allDay?: boolean; mapsUrl?: string; externalUrl?: string; relatedWorkshopSlug?: string };
type CalendarEvent = { status?: string; eventType?: string; id: string; title: string; slug: string; excerpt: string | null; startsAt: string; endsAt: string | null; occurrenceStart: string; occurrenceEnd: string; occurrenceStartDate?: string; occurrenceEndDate?: string; timezone: string; locationName: string | null; locationAddress: string | null; metadata?: { calendar?: CalendarData }; featuredMedia?: { url: string; altText?: string | null } | null };
type EventCategory = "workshop" | "excursion" | "performance" | "project" | "education" | "event" | "other";

const ZAGREB_TIME_ZONE = "Europe/Zagreb";
const monthFormatter = new Intl.DateTimeFormat("hr-HR", { month: "long", year: "numeric", timeZone: ZAGREB_TIME_ZONE });
const dateFormatter = new Intl.DateTimeFormat("hr-HR", { dateStyle: "long", timeZone: ZAGREB_TIME_ZONE });
const timeFormatter = new Intl.DateTimeFormat("hr-HR", { hour: "2-digit", minute: "2-digit", timeZone: ZAGREB_TIME_ZONE });

function zagrebMonthKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: ZAGREB_TIME_ZONE }).formatToParts(date);
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}`;
}

function monthDate(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

function shiftMonth(monthKey: string, amount: number) {
  const date = monthDate(monthKey);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}

function eventDateKey(event: CalendarEvent) {
  if (event.metadata?.calendar?.allDay && event.occurrenceStartDate) return event.occurrenceStartDate;
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: ZAGREB_TIME_ZONE }).formatToParts(new Date(event.occurrenceStart));
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}

function finalVisibleDate(event: CalendarEvent) {
  if (event.metadata?.calendar?.allDay) {
    const exclusive = event.occurrenceEndDate || (event.occurrenceEnd ? storedIsoToZagrebLocal(event.occurrenceEnd, true) : "");
    return exclusive ? addLocalDays(exclusive, -1) : eventDateKey(event);
  }
  if (!event.occurrenceEnd) return eventDateKey(event);
  const localEnd = storedIsoToZagrebLocal(event.occurrenceEnd);
  return localEnd.endsWith("T00:00") ? addLocalDays(localEnd.slice(0, 10), -1) : localEnd.slice(0, 10);
}

function eventDateRange(event: CalendarEvent) {
  const start = eventDateKey(event);
  const end = finalVisibleDate(event);
  if (!end || end <= start) return "";
  const first = new Date(`${start}T12:00:00Z`);
  const last = new Date(`${end}T12:00:00Z`);
  const firstDay = Number(start.slice(8, 10));
  const lastLong = dateFormatter.format(last);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${firstDay}.–${lastLong}`;
  return `${dateFormatter.format(first)} – ${lastLong}`;
}

function eventCategory(event: CalendarEvent): EventCategory {
  const category = event.metadata?.calendar?.category?.trim().toLocaleLowerCase("hr-HR");
  if (category === "workshop" || category === "workshops" || category === "radionica" || category === "radionice" || category === "redovne") return "workshop";
  if (category === "excursion" || category === "izlet" || category === "izleti") return "excursion";
  if (category === "performance" || category === "predstava" || category === "predstave" || category === "kazalište" || category === "kazaliste") return "performance";
  if (category === "project" || category === "projekt" || category === "projekti") return "project";
  if (category === "education" || category === "edukacija" || category === "edukacije" || category === "eden") return "education";
  if (category === "event" || category === "događanje" || category === "dogadanje" || category === "događanja") return "event";
  return "other";
}

function MobileAgenda({ events, month, loading, onMonthChange, onSelect }: { events: CalendarEvent[]; month: string; loading: boolean; onMonthChange: (month: string) => void; onSelect: (event: CalendarEvent) => void }) {
  const visibleEvents = useMemo(() => events.filter((event) => eventDateKey(event).slice(0, 7) <= month && finalVisibleDate(event).slice(0, 7) >= month).sort((a, b) => {
    const dateOrder = eventDateKey(a).localeCompare(eventDateKey(b));
    return dateOrder || new Date(a.occurrenceStart).getTime() - new Date(b.occurrenceStart).getTime();
  }), [events, month]);
  const grouped = useMemo(() => visibleEvents.reduce((groups, event) => {
    const key = eventDateKey(event).slice(0, 7) < month ? `${month}-01` : eventDateKey(event);
    const day = groups.get(key) || [];
    day.push(event);
    groups.set(key, day);
    return groups;
  }, new Map<string, CalendarEvent[]>()), [visibleEvents, month]);

  return <div className="min-w-0 max-w-full">
    <div className="mb-5 grid min-w-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2">
      <button type="button" aria-label="Prethodni mjesec" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-card text-2xl leading-none text-foreground" onClick={() => onMonthChange(shiftMonth(month, -1))}>‹</button>
      <p className="min-w-0 text-center font-heading text-base font-extrabold capitalize text-ink sm:text-lg">{monthFormatter.format(monthDate(month))}</p>
      <button type="button" aria-label="Sljedeći mjesec" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-card text-2xl leading-none text-foreground" onClick={() => onMonthChange(shiftMonth(month, 1))}>›</button>
      <button type="button" className="col-start-2 justify-self-center rounded-full border px-3 py-1 text-xs font-semibold text-foreground" onClick={() => onMonthChange(zagrebMonthKey())}>Danas</button>
    </div>
    {loading && <p className="py-2 text-sm text-muted-foreground" role="status">Učitavanje…</p>}
    {!loading && grouped.size === 0 && <p className="py-2 text-sm text-muted-foreground">Nema događanja u ovom mjesecu.</p>}
    <div className="space-y-6">
      {[...grouped.entries()].map(([date, dayEvents]) => <section key={date}>
        <h2 className="mb-2 text-sm font-bold text-foreground">{dateFormatter.format(new Date(`${date}T12:00:00Z`))}</h2>
        <div className="space-y-2">
          {dayEvents.map((event) => {
            const allDay = Boolean(event.metadata?.calendar?.allDay);
            const start = allDay ? "Cijeli dan" : timeFormatter.format(new Date(event.occurrenceStart));
            const end = !allDay && event.occurrenceEnd && eventDateKey(event) === eventDateKey({ ...event, occurrenceStart: event.occurrenceEnd }) ? ` – ${timeFormatter.format(new Date(event.occurrenceEnd))}` : "";
            return <button key={`${event.id}-${event.occurrenceStart}`} type="button" className={`calendar-mobile-event calendar-mobile-event-${eventCategory(event)} block min-w-0 w-full rounded-xl border border-border/70 border-l-4 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`} onClick={() => onSelect(event)}>
              {eventDateRange(event) && <p className="mb-1 break-words text-sm font-semibold text-foreground">{eventDateRange(event)}</p>}
              <p className="text-sm font-bold text-foreground">{start}{end}</p>
              <p className="mt-1 break-words font-heading text-base font-extrabold leading-snug text-ink">{event.title}</p>
              {event.locationName && <p className="mt-1 break-words text-sm text-muted-foreground">{event.locationName}</p>}
            </button>;
          })}
        </div>
      </section>)}
    </div>
  </div>;
}

export default function Kalendar() {
  const location = useLocation();
  const directLink = useMemo(() => parseEventShare(location.search), [location.search]);
  const initialDate = directLink?.start ? (directLink.start.length === 10 ? directLink.start : storedIsoToZagrebLocal(directLink.start, true)) : undefined;
  const calendarRef = useRef<FullCalendar>(null);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [small, setSmall] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches);
  const [mobileMonth, setMobileMonth] = useState(() => initialDate?.slice(0, 7) || zagrebMonthKey());

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setSmall(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!range) return;
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    const params = new URLSearchParams({ from: range.from, to: range.to, calendar: "true" });
    fetch(`/api/events?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<{ events: CalendarEvent[] }>;
      })
      .then((data) => setEvents(data.events || []))
      .catch((reason) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [range]);

  useEffect(() => {
    if (!directLink) return;
    const controller = new AbortController();
    fetch(`/api/events/${encodeURIComponent(directLink.slug)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Događaj nije pronađen.");
        return response.json() as Promise<{ event: CalendarEvent }>;
      })
      .then(({ event }) => {
        if (controller.signal.aborted || !event || event.status !== "published" || (event.eventType && event.eventType !== "calendar")) return;
        const allDay = Boolean(event.metadata?.calendar?.allDay);
        const start = directLink.start || (allDay ? storedIsoToZagrebLocal(event.startsAt, true) : event.startsAt);
        if (!start) return;
        const baseStartDate = storedIsoToZagrebLocal(event.startsAt, true);
        const baseEndDate = storedIsoToZagrebLocal(event.endsAt, true);
        const allDayLength = baseEndDate ? Math.round((Date.parse(`${baseEndDate}T12:00:00Z`) - Date.parse(`${baseStartDate}T12:00:00Z`)) / 86400000) : 1;
        const end = directLink.end || (allDay
          ? addLocalDays(start.slice(0, 10), allDayLength)
          : event.endsAt ? new Date(Date.parse(start) + Date.parse(event.endsAt) - Date.parse(event.startsAt)).toISOString() : null);
        const startDate = allDay ? start.slice(0, 10) : storedIsoToZagrebLocal(start, true);
        const occurrenceStart = allDay ? zagrebLocalToIso(startDate, true) : start;
        const occurrenceEnd = allDay ? zagrebLocalToIso(end?.slice(0, 10) || addLocalDays(startDate, 1), true) : end;
        const selectedEvent: CalendarEvent = { ...event, occurrenceStart: occurrenceStart || event.startsAt, occurrenceEnd: occurrenceEnd || "", occurrenceStartDate: allDay ? startDate : undefined, occurrenceEndDate: allDay ? end?.slice(0, 10) || addLocalDays(startDate, 1) : undefined };
        setMobileMonth(startDate.slice(0, 7));
        calendarRef.current?.getApi().gotoDate(startDate);
        setSelected(selectedEvent);
      })
      .catch(() => { /* An unavailable event leaves the regular calendar visible. */ });
    return () => controller.abort();
  }, [directLink]);

  useEffect(() => {
    if (!small) return;
    const start = monthDate(`${mobileMonth}-01`.slice(0, 7));
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 1);
    const next = { from: start.toISOString(), to: end.toISOString() };
    setRange((current) => current?.from === next.from && current.to === next.to ? current : next);
  }, [mobileMonth, small]);

  const handleDatesSet = useCallback((info: DatesSetArg) => {
    const next = { from: info.start.toISOString(), to: info.end.toISOString() };
    setRange((current) => current?.from === next.from && current.to === next.to ? current : next);
  }, []);

  const calendarEvents = useMemo<EventInput[]>(() => events.map((event) => {
    const allDay = Boolean(event.metadata?.calendar?.allDay);
    return { id: `${event.id}-${event.occurrenceStart}`, title: event.title, start: allDay ? event.occurrenceStartDate : event.occurrenceStart, end: allDay ? event.occurrenceEndDate : event.occurrenceEnd, allDay, classNames: [`calendar-event-${eventCategory(event)}`], extendedProps: { event } };
  }), [events]);

  function selectEvent(info: EventClickArg) {
    setSelected(info.event.extendedProps.event as CalendarEvent);
  }

  const formatDate = (date: string, allDay = false) => new Intl.DateTimeFormat("hr-HR", { dateStyle: "full", ...(allDay ? {} : { timeStyle: "short" }), timeZone: "Europe/Zagreb" }).format(new Date(date));
  const previousDate = (date: string) => { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() - 1); return value.toISOString().slice(0, 10); };
  const copyLink = async () => {
    if (!selected) return;
    const url = eventShareUrl(window.location.origin, { slug: selected.slug, allDay: Boolean(selected.metadata?.calendar?.allDay), occurrenceStart: selected.occurrenceStart, occurrenceEnd: selected.occurrenceEnd, occurrenceStartDate: selected.occurrenceStartDate, occurrenceEndDate: selected.occurrenceEndDate });
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const input = document.createElement("textarea");
        input.value = url;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand("copy");
        input.remove();
        if (!copied) throw new Error("copy failed");
      }
      toast.success("Poveznica je kopirana.");
    } catch { window.prompt("Kopirajte poveznicu:", url); }
  };
  const calendarLink = selected ? `/api/events/ics/${selected.slug}?start=${encodeURIComponent(selected.metadata?.calendar?.allDay ? selected.occurrenceStartDate || selected.occurrenceStart : selected.occurrenceStart)}&end=${encodeURIComponent(selected.metadata?.calendar?.allDay ? selected.occurrenceEndDate || selected.occurrenceEnd : selected.occurrenceEnd)}` : "#";

  return <PageLayout><div className="kalendar-page w-full min-w-0 sm:-mx-8 sm:w-[calc(100%+4rem)]">
    <section className="mx-auto max-w-[1400px] px-4 pb-5 pt-0 sm:px-6 md:px-8 md:pb-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold leading-tight text-ink md:text-4xl">Kalendar</h1>
          <p className="mt-1.5 hidden text-sm text-foreground/70 min-[391px]:block md:text-base">Pogledajte što se događa i kada.</p>
        </div>
        {loading && <span className="pb-1 text-xs text-muted-foreground" role="status">Učitavanje…</span>}
      </div>
    </section>
    <section className="mx-auto max-w-[1400px] px-4 pb-8 sm:px-6 md:px-8 md:pb-12">
      {error && <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">Kalendar trenutačno nije moguće učitati.</div>}
      <div className="calendar-shell min-w-0 max-w-full rounded-none border-0 bg-transparent p-0 shadow-none sm:rounded-2xl sm:border sm:bg-card sm:p-3 sm:shadow-sm md:p-5">
        {small ? <MobileAgenda events={events} month={mobileMonth} loading={loading} onMonthChange={setMobileMonth} onSelect={setSelected} /> : <FullCalendar ref={calendarRef} initialDate={initialDate} plugins={[dayGridPlugin, interactionPlugin]} locales={[hrLocale]} locale="hr" firstDay={1} initialView="dayGridMonth" headerToolbar={{ left: "prev", center: "title", right: "next today" }} buttonText={{ today: "Danas" }} height="auto" events={calendarEvents} datesSet={handleDatesSet} eventClick={selectEvent} eventDisplay="block" eventContent={(info) => <span className="fc-event-label inline-flex min-w-0 flex-col gap-0.5"><span className="inline-flex min-w-0 items-center gap-1">{info.timeText && <span className="shrink-0 font-semibold">{info.timeText}</span>}<span className="truncate">{info.event.title}</span></span></span>} />}
      </div>
    </section>
    <style>{`
      .kalendar-page .fc .fc-toolbar { margin-bottom: 1rem; gap: .75rem; }
      .kalendar-page .fc .fc-toolbar-title { font-size: 1.05rem; line-height: 1.25; text-transform: capitalize; }
      .kalendar-page .fc .fc-button { min-height: 2.5rem; border-radius: .75rem; border-color: hsl(var(--border)); background: hsl(var(--card)); color: hsl(var(--foreground)); box-shadow: none; font-weight: 600; }
      .kalendar-page .fc .fc-button:hover, .kalendar-page .fc .fc-button:focus { border-color: hsl(var(--primary)); background: hsl(var(--accent)); color: hsl(var(--primary)); }
      .kalendar-page .fc .fc-button-primary:not(:disabled).fc-button-active, .kalendar-page .fc .fc-button-primary:not(:disabled):active { border-color: hsl(var(--primary)); background: hsl(var(--primary)); color: hsl(var(--primary-foreground)); }
      .kalendar-page .fc .fc-daygrid-day-number { padding: .45rem; font-weight: 600; }
      .kalendar-page .fc .fc-daygrid-event { margin: 3px 3px; border: 0; border-radius: .4rem; color: #fff; box-shadow: 0 1px 2px rgb(15 23 42 / .16); transition: filter .15s ease, box-shadow .15s ease, transform .15s ease; }
      .kalendar-page .fc .fc-daygrid-event:hover { filter: brightness(.9); box-shadow: 0 3px 7px rgb(15 23 42 / .2); transform: translateY(-1px); }
      .kalendar-page .fc .fc-daygrid-event:focus-visible { outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
      .kalendar-page .fc .fc-daygrid-event .fc-event-main { min-width: 0; padding: .24rem .4rem; color: inherit; }
      .kalendar-page .fc .fc-event-label { max-width: 100%; font-size: .75rem; font-weight: 600; line-height: 1.25; }
      .kalendar-page .fc .calendar-event-workshop { background: #1d4ed8; }
      .kalendar-page .fc .calendar-event-excursion { background: #166534; }
      .kalendar-page .fc .calendar-event-performance { background: #6b21a8; }
      .kalendar-page .fc .calendar-event-project { background: #c2410c; }
      .kalendar-page .fc .calendar-event-education { background: #0f766e; }
      .kalendar-page .fc .calendar-event-event { background: #be123c; }
      .kalendar-page .fc .calendar-event-other { background: #334155; }
      .kalendar-page .calendar-mobile-event { background: hsl(var(--card)); transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease; }
      .kalendar-page .calendar-mobile-event:hover { box-shadow: 0 2px 6px rgb(15 23 42 / .1); }
      .kalendar-page .calendar-mobile-event-workshop { border-left-color: #1d4ed8; background: #eff6ff; }
      .kalendar-page .calendar-mobile-event-excursion { border-left-color: #166534; background: #f0fdf4; }
      .kalendar-page .calendar-mobile-event-performance { border-left-color: #6b21a8; background: #faf5ff; }
      .kalendar-page .calendar-mobile-event-project { border-left-color: #c2410c; background: #fff7ed; }
      .kalendar-page .calendar-mobile-event-education { border-left-color: #0f766e; background: #f0fdfa; }
      .kalendar-page .calendar-mobile-event-event { border-left-color: #be123c; background: #fff1f2; }
      .kalendar-page .calendar-mobile-event-other { border-left-color: #334155; background: #f8fafc; }
      @media (min-width: 768px) {
        .kalendar-page .fc .fc-toolbar-title { font-size: 1.2rem; }
        .kalendar-page .fc .fc-daygrid-event .fc-event-main { display: flex; min-width: 0; }
        .kalendar-page .fc .fc-event-label { width: 100%; }
      }
    `}</style>
    </div>
    <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><DialogContent className="max-h-[88dvh] max-w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto sm:max-h-[92vh] sm:max-w-2xl"><DialogHeader><DialogTitle className="break-words">{selected?.title}</DialogTitle><DialogDescription>Detalji događanja</DialogDescription></DialogHeader>{selected && <div className="space-y-5">{selected.featuredMedia?.url && <img src={selected.featuredMedia.url} alt={selected.featuredMedia.altText || selected.title} className="max-h-48 w-full rounded-2xl object-cover sm:max-h-72" />}<p className="break-words font-semibold">{selected.metadata?.calendar?.allDay ? `${formatDate(selected.occurrenceStart, true)}${selected.occurrenceEndDate && selected.occurrenceEndDate !== selected.occurrenceStartDate ? ` – ${formatDate(previousDate(selected.occurrenceEndDate), true)}` : ""} · cijeli dan` : `${formatDate(selected.occurrenceStart)}${selected.occurrenceEnd ? ` – ${formatDate(selected.occurrenceEnd)}` : ""}`}</p>{selected.excerpt && <p className="whitespace-pre-line break-words leading-7 text-muted-foreground">{selected.excerpt}</p>}{(selected.locationName || selected.locationAddress) && <p className="flex gap-2 break-words text-muted-foreground"><MapPin size={18} className="mt-1 shrink-0" />{[selected.locationName, selected.locationAddress].filter(Boolean).join(", ")}</p>}<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"><a className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground sm:w-auto" href={calendarLink}><Plus size={16} /> Dodaj u kalendar</a><button type="button" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 font-semibold sm:w-auto" onClick={() => void copyLink()}><Link2 size={16} /> Kopiraj poveznicu</button>{selected.metadata?.calendar?.mapsUrl && <a className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 font-semibold sm:w-auto" href={selected.metadata.calendar.mapsUrl} target="_blank" rel="noreferrer">Karta <ExternalLink size={15} /></a>}{selected.metadata?.calendar?.relatedWorkshopSlug && <Link className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 font-semibold sm:w-auto" to={`/radionice/${selected.metadata.calendar.relatedWorkshopSlug}`}>Povezana radionica</Link>}{selected.metadata?.calendar?.externalUrl && <a className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 font-semibold sm:w-auto" href={selected.metadata.calendar.externalUrl} target="_blank" rel="noreferrer">Vanjska poveznica <ExternalLink size={15} /></a>}</div></div>}</DialogContent></Dialog>
  </PageLayout>;
}
