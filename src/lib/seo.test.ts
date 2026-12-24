import { beforeEach, describe, expect, it } from "vitest";
import {
  applySeoMetadata,
  canonicalUrl,
  createArticleStructuredData,
  createEventStructuredData,
  DEFAULT_IMAGE,
  getRouteSeo,
  SITE_NAME,
  STATIC_ROUTES,
} from "./seo";

describe("route SEO metadata", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
  });

  it("defines unique, complete metadata for every requested static route", () => {
    expect(STATIC_ROUTES).toHaveLength(10);
    const titles = new Set<string>();

    for (const route of STATIC_ROUTES) {
      const metadata = getRouteSeo(route);
      expect(metadata).not.toBeNull();
      applySeoMetadata(metadata!);

      titles.add(document.title);
      expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBeTruthy();
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(canonicalUrl(route));
      expect(document.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(document.title);
      expect(document.querySelector('meta[property="og:description"]')?.getAttribute("content")).toBeTruthy();
      expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(canonicalUrl(route));
      expect(document.querySelector('meta[property="og:type"]')?.getAttribute("content")).toBe("website");
      expect(document.querySelector('meta[property="og:site_name"]')?.getAttribute("content")).toBe(SITE_NAME);
      expect(document.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe(DEFAULT_IMAGE);
      expect(document.querySelector('meta[name="twitter:card"]')?.getAttribute("content")).toBe("summary_large_image");
      expect(document.querySelector('meta[name="twitter:title"]')?.getAttribute("content")).toBe(document.title);
      expect(document.querySelector('meta[name="twitter:description"]')?.getAttribute("content")).toBeTruthy();
      expect(document.querySelector('meta[name="twitter:image"]')?.getAttribute("content")).toBe(DEFAULT_IMAGE);
    }

    expect(titles.size).toBe(STATIC_ROUTES.length);
  });

  it("normalizes canonical URLs without query strings, hashes or trailing slashes", () => {
    expect(canonicalUrl("/?utm_source=test#top")).toBe("https://iskrasvjetlosti.hr/");
    expect(canonicalUrl("/novosti/primjer/?ref=test#top")).toBe(
      "https://iskrasvjetlosti.hr/novosti/primjer",
    );
  });

  it("adds Organization and WebSite JSON-LD to the homepage", () => {
    applySeoMetadata(getRouteSeo("/")!);

    const schemas = [...document.querySelectorAll<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-json-ld]',
    )].map((script) => JSON.parse(script.textContent || "{}"));

    expect(schemas.map((schema) => schema["@type"])).toEqual([
      "Organization",
      "WebSite",
    ]);
    expect(schemas[0]).toMatchObject({
      name: "Udruga Iskra Svjetlosti",
      url: "https://iskrasvjetlosti.hr/",
    });
  });

  it("adds a BreadcrumbList to inner routes and replaces stale JSON-LD", () => {
    applySeoMetadata(getRouteSeo("/")!);
    applySeoMetadata(getRouteSeo("/radionice/likovna")!);

    const scripts = document.querySelectorAll<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-json-ld]',
    );
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].textContent || "{}")).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, name: "Početna", item: "https://iskrasvjetlosti.hr/" },
        { position: 2, name: "Radionice", item: "https://iskrasvjetlosti.hr/radionice" },
        { position: 3, name: "Radionica", item: "https://iskrasvjetlosti.hr/radionice/likovna" },
      ],
    });
  });
});

describe("detail-page structured data", () => {
  it("builds Article JSON-LD from supplied article data", () => {
    expect(createArticleStructuredData({
      title: "Nova priča",
      path: "/novosti/nova-prica",
      description: "Opis članka",
      image: "/uploads/prica.jpg",
      publishedAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-02T11:00:00.000Z",
      authorFirstName: "Ana",
      authorLastName: "Anić",
    })).toMatchObject({
      "@type": "Article",
      headline: "Nova priča",
      url: "https://iskrasvjetlosti.hr/novosti/nova-prica",
      image: "https://iskrasvjetlosti.hr/uploads/prica.jpg",
      datePublished: "2026-12-01T10:00:00.000Z",
      dateModified: "2026-12-02T11:00:00.000Z",
      author: { "@type": "Person", name: "Ana Anić" },
    });
  });

  it("builds Event JSON-LD without inventing absent optional fields", () => {
    const event = createEventStructuredData({
      title: "Likovna radionica",
      path: "/radionice/likovna",
      locationName: "Iskra Svjetlosti",
    });

    expect(event).toMatchObject({
      "@type": "Event",
      name: "Likovna radionica",
      url: "https://iskrasvjetlosti.hr/radionice/likovna",
      location: { "@type": "Place", name: "Iskra Svjetlosti" },
    });
    expect(event).not.toHaveProperty("startDate");
    expect(event).not.toHaveProperty("endDate");
    expect(event).not.toHaveProperty("image");
    expect(event).not.toHaveProperty("description");
  });
});
