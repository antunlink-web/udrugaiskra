import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { articles } from "@/data/articles";
import { workshops } from "@/data/workshops";

const SITE_URL = "https://iskrasvjetlosti.hr";
const staticPaths = [
  "/",
  "/o-nama",
  "/radionice",
  "/sto-radimo",
  "/projekti",
  "/novosti",
  "/kalendar",
  "/volontiraj",
  "/josipove-stanice",
  "/suradnici",
];

describe("SEO discovery files", () => {
  it("publishes the canonical sitemap in robots.txt", () => {
    expect(readFileSync("public/robots.txt", "utf8")).toBe(
      "User-agent: *\nAllow: /\nSitemap: https://iskrasvjetlosti.hr/sitemap.xml\n",
    );
  });

  it("contains one valid canonical URL for every public page", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const document = new DOMParser().parseFromString(xml, "application/xml");
    expect(document.querySelector("parsererror")).toBeNull();
    expect(document.documentElement.localName).toBe("urlset");

    const locations = Array.from(document.getElementsByTagNameNS("*", "loc"),
      (node) => node.textContent?.trim() ?? "");
    const expected = [
      ...staticPaths.map((path) => `${SITE_URL}${path}`),
      ...articles.map((article) => `${SITE_URL}/novosti/${article.slug}`),
      ...workshops.map((workshop) => `${SITE_URL}/radionice/${workshop.slug}`),
    ];

    expect(locations).toHaveLength(new Set(locations).size);
    expect(new Set(locations)).toEqual(new Set(expected));

    for (const location of locations) {
      const url = new URL(location);
      expect(url.origin).toBe(SITE_URL);
      expect(url.search).toBe("");
      expect(url.hash).toBe("");
      expect(url.pathname).not.toMatch(/^\/iskra(?:\/|$)/);
      expect(url.pathname).not.toBe("/doniraj");
      expect(url.pathname).not.toMatch(/\/(?:novosti|radionice|projekti)\/$/);
    }
  });
});
