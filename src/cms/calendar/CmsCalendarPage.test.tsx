import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CmsCalendarPage from "./CmsCalendarPage";
import { apiRequest } from "../api";

vi.mock("../api", () => ({ apiRequest: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const event = {
  id: "00000000-0000-4000-8000-000000000001", title: "Escape room - Krunice", slug: "original-stable-slug",
  excerpt: null, status: "published", startsAt: "2026-10-01T08:00:00Z", endsAt: null,
  locationName: null, locationAddress: null, featuredMediaId: null, metadata: { calendar: { allDay: false } },
};
function setup(item = event) {
  vi.mocked(apiRequest).mockImplementation(async (_path, options) => options ? { event: item } : { events: [item] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><CmsCalendarPage /></QueryClientProvider>);
}
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("calendar save requests", () => {
  it("PATCHes the selected ID without managing its slug when the title changes", async () => {
    setup();
    fireEvent.click((await screen.findAllByRole("button", { name: "Uredi" }))[0]);
    const title = screen.getByLabelText("Naziv događaja");
    fireEvent.change(title, { target: { value: "Changed event title" } });
    expect(screen.queryByLabelText(/slug/i)).not.toBeInTheDocument();
    fireEvent.submit(title.closest("form")!);
    await waitFor(() => expect(apiRequest).toHaveBeenCalledWith(`/api/admin/events/${event.id}`, expect.objectContaining({ method: "PATCH" })));
    const options = vi.mocked(apiRequest).mock.calls.find(([, options]) => options?.method === "PATCH")![1]!;
    const body = JSON.parse(options.body as string);
    expect(body.title).toBe("Changed event title");
    expect(body).not.toHaveProperty("slug");
  });

  it("POSTs a generated slug for new events", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Novi događaj" }));
    expect(screen.getByLabelText("Datum")).toBeInTheDocument();
    expect(screen.queryByLabelText("Datum završetka")).not.toBeInTheDocument();
    const title = screen.getByLabelText("Naziv događaja");
    fireEvent.change(title, { target: { value: "Escape room - Krunice" } });
    fireEvent.change(screen.getByLabelText("Datum"), { target: { value: "2026-10-01" } });
    fireEvent.click(screen.getByLabelText("Cijeli dan"));
    fireEvent.submit(title.closest("form")!);
    await waitFor(() => expect(apiRequest).toHaveBeenCalledWith("/api/admin/events", expect.objectContaining({ method: "POST" })));
    const options = vi.mocked(apiRequest).mock.calls.find(([, options]) => options?.method === "POST")![1]!;
    expect(JSON.parse(options.body as string).slug).toBe("escape-room-krunice");
  });

  it("reopens a multi-day event with inclusive dates and keeps hidden metadata", async () => {
    const item = { ...event, startsAt: "2026-10-16T22:00:00.000Z", endsAt: "2026-10-18T22:00:00.000Z", metadata: { extra: { keep: true }, calendar: { allDay: true, category: "excursion", mapsUrl: "https://maps.example", externalUrl: "https://example.com", relatedWorkshopSlug: "radionica", recurrence: { enabled: true, frequency: "daily", interval: 2 }, unknown: "kept" } } };
    setup(item);
    fireEvent.click((await screen.findAllByRole("button", { name: "Uredi" }))[0]);
    expect(screen.getByLabelText("Traje više dana")).toBeChecked();
    expect(screen.getByLabelText("Datum početka")).toHaveValue("2026-10-17");
    expect(screen.getByLabelText("Datum završetka")).toHaveValue("2026-10-18");
    fireEvent.submit(screen.getByLabelText("Naziv događaja").closest("form")!);
    await waitFor(() => expect(apiRequest).toHaveBeenCalledWith(`/api/admin/events/${event.id}`, expect.objectContaining({ method: "PATCH" })));
    const options = vi.mocked(apiRequest).mock.calls.find(([, options]) => options?.method === "PATCH")![1]!;
    const body = JSON.parse(options.body as string);
    expect(body.endsAt).toBe(item.endsAt);
    expect(body.metadata).toEqual(item.metadata);
  });
});
