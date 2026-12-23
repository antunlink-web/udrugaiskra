import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Kalendar from "./Kalendar";

vi.mock("@/components/PageLayout", () => ({ default: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock("@fullcalendar/react", () => ({ default: () => <div data-testid="desktop-calendar" /> }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const occurrence = {
  id: "event-1", slug: "tjedni-susret", title: "Tjedni susret", status: "published", eventType: "calendar",
  excerpt: "Opis", startsAt: "2026-10-01T16:00:00.000Z", endsAt: "2026-10-01T17:00:00.000Z",
  occurrenceStart: "2026-10-21T16:00:00.000Z", occurrenceEnd: "2026-10-21T17:00:00.000Z",
  timezone: "Europe/Zagreb", locationName: "Zagreb", locationAddress: null, metadata: { calendar: { allDay: false } },
};

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("public calendar direct links", () => {
  it("opens the selected occurrence and copies its link on mobile", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => ({ ok: true, json: async () => url.startsWith("/api/events/") ? { event: occurrence } : { events: [occurrence] } })));
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<MemoryRouter initialEntries={["/kalendar?dogadaj=tjedni-susret&start=2026-10-21T16%3A00%3A00.000Z&end=2026-10-21T17%3A00%3A00.000Z"]}><Kalendar /></MemoryRouter>);
    expect(await screen.findByRole("dialog")).toHaveTextContent("Tjedni susret");
    expect(screen.getByRole("dialog")).toHaveTextContent("21. listopada 2026. u 18:00");
    fireEvent.click(screen.getByRole("button", { name: /Kopiraj poveznicu/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining("/kalendar?dogadaj=tjedni-susret&start=2026-10-21T16%3A00%3A00.000Z&end=2026-10-21T17%3A00%3A00.000Z")));
  });

  it("leaves the calendar usable when the shared event is missing", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => ({ ok: !url.startsWith("/api/events/"), json: async () => ({ events: [] }) })));
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
    render(<MemoryRouter initialEntries={["/kalendar?dogadaj=missing&start=2026-10-21"]}><Kalendar /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText("Nema događanja u ovom mjesecu.")).toBeInTheDocument());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a multi-day agenda event once with its full visible range", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-15T12:00:00.000Z"));
    const multiDay = { ...occurrence, id: "event-2", title: "Jesenski susret", startsAt: "2026-09-29T22:00:00.000Z", endsAt: "2026-10-01T22:00:00.000Z", occurrenceStart: "2026-09-29T22:00:00.000Z", occurrenceEnd: "2026-10-01T22:00:00.000Z", occurrenceStartDate: "2026-09-30", occurrenceEndDate: "2026-10-02", metadata: { calendar: { allDay: true } } };
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ events: [multiDay] }) })));
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
    render(<MemoryRouter initialEntries={["/kalendar"]}><Kalendar /></MemoryRouter>);
    vi.useRealTimers();
    expect(await screen.findByRole("button", { name: /Jesenski susret/ })).toHaveTextContent("30. rujna 2026. – 1. listopada 2026.");
    expect(screen.getAllByRole("button", { name: /Jesenski susret/ })).toHaveLength(1);
  });
});
