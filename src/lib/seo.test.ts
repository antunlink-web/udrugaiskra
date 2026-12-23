import { beforeEach, describe, expect, it } from "vitest";
import {
  applySeoMetadata,
  canonicalUrl,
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
});
