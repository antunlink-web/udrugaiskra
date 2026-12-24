import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("@/components/PageLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/WorkshopRegistrationForm", () => ({
  default: () => null,
}));
vi.mock("@/components/WorkshopGallery", () => ({ default: () => null }));
vi.mock("@/components/WorkshopNews", () => ({ default: () => null }));
vi.mock("@/components/WorkshopYearlyPlan", () => ({ default: () => null }));

import BlogArticle from "./BlogArticle";
import RadionicaDetail from "./RadionicaDetail";

function renderRoute(path: string, route: string, element: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={element} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function installedSchemas() {
  return [...document.querySelectorAll<HTMLScriptElement>(
    'script[type="application/ld+json"][data-seo-json-ld]',
  )].map((script) => JSON.parse(script.textContent || "{}"));
}

afterEach(() => {
  cleanup();
  document.head.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("detail-page JSON-LD", () => {
  it("installs Article and BreadcrumbList data from the article API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        article: {
          id: "article-1",
          title: "Nova priča",
          slug: "nova-prica",
          excerpt: "Opis članka",
          content: [{ type: "paragraph", text: "Sadržaj članka" }],
          status: "published",
          publishedAt: "2026-12-01T10:00:00.000Z",
          createdAt: "2026-11-30T10:00:00.000Z",
          updatedAt: "2026-12-02T11:00:00.000Z",
          authorFirstName: "Ana",
          authorLastName: "Anić",
          featuredMedia: null,
        },
      }),
    })));

    renderRoute(
      "/novosti/nova-prica",
      "/novosti/:slug",
      <BlogArticle />,
    );

    await waitFor(() => {
      expect(installedSchemas().map((schema) => schema["@type"]))
        .toEqual(["BreadcrumbList", "Article"]);
    });
    expect(installedSchemas()[1]).toMatchObject({
      headline: "Nova priča",
      datePublished: "2026-12-01T10:00:00.000Z",
      author: { name: "Ana Anić" },
    });
  });

  it("installs Event and BreadcrumbList data from the workshop API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        event: {
          id: "workshop-1",
          slug: "likovna",
          title: "Likovna radionica",
          excerpt: "Kreativna radionica",
          content: [],
          eventType: "workshop",
          status: "published",
          startsAt: "2026-12-28T17:00:00.000Z",
          endsAt: "2026-12-28T18:00:00.000Z",
          locationName: "Iskra Svjetlosti",
          locationAddress: "Put Iza Nove Bolnice 10c, Split",
          onlineUrl: null,
          registration: {},
          presentation: {},
          metadata: {},
          featuredMedia: null,
        },
      }),
    })));

    renderRoute(
      "/radionice/likovna",
      "/radionice/:slug",
      <RadionicaDetail />,
    );

    await waitFor(() => {
      expect(installedSchemas().map((schema) => schema["@type"]))
        .toEqual(["BreadcrumbList", "Event"]);
    });
    expect(installedSchemas()[1]).toMatchObject({
      name: "Likovna radionica",
      startDate: "2026-12-28T17:00:00.000Z",
      endDate: "2026-12-28T18:00:00.000Z",
      location: {
        name: "Iskra Svjetlosti",
        address: "Put Iza Nove Bolnice 10c, Split",
      },
    });
  });
});
