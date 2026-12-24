export const SITE_NAME = "Iskra Svjetlosti";
export const SITE_URL = "https://iskrasvjetlosti.hr";
export const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`;

const DEFAULT_DESCRIPTION =
  "Udruga Iskra Svjetlosti iz Splita okuplja odrasle osobe s intelektualnim poteškoćama kroz radionice, projekte i aktivnosti u zajednici.";

type SeoInput = {
  path: string;
  title: string;
  description: string;
  image?: string | null;
  type?: "website" | "article";
  structuredData?: StructuredData[];
};

export type StructuredData = Record<string, unknown>;

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export type ArticleStructuredDataInput = {
  title: string;
  path: string;
  description?: string | null;
  image?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorFirstName?: string | null;
  authorLastName?: string | null;
};

export type EventStructuredDataInput = {
  title: string;
  path: string;
  description?: string | null;
  image?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  locationName?: string | null;
  locationAddress?: string | null;
  onlineUrl?: string | null;
};

export type SeoMetadata = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  type: "website" | "article";
  structuredData: StructuredData[];
};

const staticSeo = {
  "/": {
    breadcrumbName: "Početna",
    title: "Iskra Svjetlosti | Udruga za odrasle osobe s intelektualnim poteškoćama",
    description:
      "Udruga Iskra Svjetlosti iz Splita - kreativne radionice za odrasle osobe s intelektualnim poteškoćama. Pridružite se kao donator ili volonter.",
  },
  "/o-nama": {
    breadcrumbName: "O nama",
    title: "O nama | Iskra Svjetlosti",
    description:
      "Upoznajte Udrugu Iskra Svjetlosti iz Splita, našu misiju i rad s odraslim osobama s intelektualnim poteškoćama.",
  },
  "/radionice": {
    breadcrumbName: "Radionice",
    title: "Radionice | Iskra Svjetlosti",
    description:
      "Otkrijte kreativne, edukativne i sportske radionice Udruge Iskra Svjetlosti te detalje o voditeljima i prijavi.",
  },
  "/sto-radimo": {
    breadcrumbName: "Što radimo",
    title: "Programi i aktivnosti | Iskra Svjetlosti",
    description:
      "Kroz radionice, projekte i druge programe Iskra Svjetlosti stvara prilike za rast, druženje i uključivanje u zajednicu.",
  },
  "/projekti": {
    breadcrumbName: "Projekti",
    title: "Projekti | Iskra Svjetlosti",
    description: "Upoznajte projekte koje provodi Udruga Iskra Svjetlosti.",
  },
  "/novosti": {
    breadcrumbName: "Novosti",
    title: "Novosti | Iskra Svjetlosti",
    description:
      "Pratite aktivnosti Udruge Iskra Svjetlosti, pročitajte stručne članke i upoznajte priče naših sudionika.",
  },
  "/kalendar": {
    breadcrumbName: "Kalendar",
    title: "Kalendar događanja | Iskra Svjetlosti",
    description:
      "Pogledajte kalendar radionica, aktivnosti i drugih događanja Udruge Iskra Svjetlosti.",
  },
  "/volontiraj": {
    breadcrumbName: "Volontiraj",
    title: "Volontiraj | Iskra Svjetlosti",
    description:
      "Pridružite se volonterima Udruge Iskra Svjetlosti i pomozite stvarati prilike za odrasle osobe s intelektualnim poteškoćama.",
  },
  "/josipove-stanice": {
    breadcrumbName: "Josipove Stanice",
    title: "Josipove Stanice | Iskra Svjetlosti",
    description:
      "Josipove Stanice povezuju tvrtke, roditelje i udruge u podršci osobama s intelektualnim poteškoćama.",
  },
  "/suradnici": {
    breadcrumbName: "Suradnici",
    title: "Suradnici | Iskra Svjetlosti",
    description:
      "Upoznajte vanjske suradnike i volontere koji Udruzi Iskra Svjetlosti doprinose znanjem, vremenom i kreativnošću.",
  },
} satisfies Record<string, { breadcrumbName: string; title: string; description: string }>;

export const STATIC_ROUTES = Object.keys(staticSeo);

export function normalizePath(path: string): string {
  const withoutQueryOrHash = path.split(/[?#]/, 1)[0] || "/";
  const withLeadingSlash = withoutQueryOrHash.startsWith("/")
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;

  return withLeadingSlash === "/"
    ? "/"
    : withLeadingSlash.replace(/\/+$/, "");
}

export function canonicalUrl(path: string): string {
  const normalized = normalizePath(path);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export function absoluteImageUrl(image?: string | null): string {
  const value = image?.trim();
  if (!value) return DEFAULT_IMAGE;

  try {
    return new URL(value, SITE_URL).toString();
  } catch {
    return DEFAULT_IMAGE;
  }
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const ORGANIZATION_REFERENCE = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "Udruga Iskra Svjetlosti",
  url: `${SITE_URL}/`,
  logo: DEFAULT_IMAGE,
};

export const ORGANIZATION_STRUCTURED_DATA: StructuredData = {
  "@context": "https://schema.org",
  ...ORGANIZATION_REFERENCE,
  email: "info@iskrasvjetlosti.hr",
  telephone: "+385976653783",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Put Iza Nove Bolnice 10c",
    postalCode: "21000",
    addressLocality: "Split",
  },
  sameAs: [
    "https://www.facebook.com/Iskra.Svjetlosti.hr/",
    "https://www.instagram.com/iskra.svjetlosti/",
  ],
};

export const WEBSITE_STRUCTURED_DATA: StructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: "hr",
  publisher: { "@id": ORGANIZATION_ID },
};

export function createBreadcrumbStructuredData(
  items: BreadcrumbItem[],
): StructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function createArticleStructuredData({
  title,
  path,
  description,
  image,
  publishedAt,
  updatedAt,
  authorFirstName,
  authorLastName,
}: ArticleStructuredDataInput): StructuredData {
  const authorName = [authorFirstName, authorLastName]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" ");

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    ...(description ? { description } : {}),
    url: canonicalUrl(path),
    mainEntityOfPage: canonicalUrl(path),
    ...(image ? { image: absoluteImageUrl(image) } : {}),
    ...(publishedAt ? { datePublished: publishedAt } : {}),
    ...(updatedAt ? { dateModified: updatedAt } : {}),
    ...(authorName ? { author: { "@type": "Person", name: authorName } } : {}),
    publisher: ORGANIZATION_REFERENCE,
  };
}

export function createEventStructuredData({
  title,
  path,
  description,
  image,
  startsAt,
  endsAt,
  locationName,
  locationAddress,
  onlineUrl,
}: EventStructuredDataInput): StructuredData {
  const locations: StructuredData[] = [];

  if (locationName || locationAddress) {
    locations.push({
      "@type": "Place",
      ...(locationName ? { name: locationName } : {}),
      ...(locationAddress ? { address: locationAddress } : {}),
    });
  }

  if (onlineUrl) {
    locations.push({ "@type": "VirtualLocation", url: onlineUrl });
  }

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: title,
    ...(description ? { description } : {}),
    url: canonicalUrl(path),
    ...(image ? { image: absoluteImageUrl(image) } : {}),
    ...(startsAt ? { startDate: startsAt } : {}),
    ...(endsAt ? { endDate: endsAt } : {}),
    ...(locations.length === 1 ? { location: locations[0] } : {}),
    ...(locations.length > 1 ? { location: locations } : {}),
    organizer: ORGANIZATION_REFERENCE,
  };
}

export function contentSummary(content: unknown, maxLength = 170): string {
  if (!Array.isArray(content)) return "";

  const text = content
    .map((block) =>
      block &&
      typeof block === "object" &&
      "text" in block &&
      typeof block.text === "string"
        ? block.text
        : "",
    )
    .filter(Boolean)
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function safeDescription(...values: Array<string | null | undefined>): string {
  return (
    values
      .map((value) => value?.replace(/\s+/g, " ").trim())
      .find(Boolean) || DEFAULT_DESCRIPTION
  );
}

export function createSeoMetadata({
  path,
  title,
  description,
  image,
  type = "website",
  structuredData = [],
}: SeoInput): SeoMetadata {
  return {
    title: title.trim() || SITE_NAME,
    description: safeDescription(description),
    canonical: canonicalUrl(path),
    image: absoluteImageUrl(image),
    type,
    structuredData,
  };
}

export function getRouteSeo(path: string): SeoMetadata | null {
  const normalized = normalizePath(path);
  const configured = staticSeo[normalized as keyof typeof staticSeo];

  if (configured) {
    const { breadcrumbName, ...metadata } = configured;
    return createSeoMetadata({
      path: normalized,
      ...metadata,
      structuredData: normalized === "/"
        ? [ORGANIZATION_STRUCTURED_DATA, WEBSITE_STRUCTURED_DATA]
        : [createBreadcrumbStructuredData([
            { name: staticSeo["/"].breadcrumbName, path: "/" },
            { name: breadcrumbName, path: normalized },
          ])],
    });
  }

  if (/^\/radionice\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Radionica | Iskra Svjetlosti",
      description: staticSeo["/radionice"].description,
      structuredData: [createBreadcrumbStructuredData([
        { name: staticSeo["/"].breadcrumbName, path: "/" },
        { name: staticSeo["/radionice"].breadcrumbName, path: "/radionice" },
        { name: "Radionica", path: normalized },
      ])],
    });
  }

  if (/^\/projekti\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Projekt | Iskra Svjetlosti",
      description: staticSeo["/projekti"].description,
      structuredData: [createBreadcrumbStructuredData([
        { name: staticSeo["/"].breadcrumbName, path: "/" },
        { name: staticSeo["/projekti"].breadcrumbName, path: "/projekti" },
        { name: "Projekt", path: normalized },
      ])],
    });
  }

  if (/^\/novosti\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Novost | Iskra Svjetlosti",
      description: staticSeo["/novosti"].description,
      type: "article",
      structuredData: [createBreadcrumbStructuredData([
        { name: staticSeo["/"].breadcrumbName, path: "/" },
        { name: staticSeo["/novosti"].breadcrumbName, path: "/novosti" },
        { name: "Novost", path: normalized },
      ])],
    });
  }

  return null;
}

function upsertMeta(selector: string, attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function applyStructuredData(items: StructuredData[]): void {
  document.head
    .querySelectorAll('script[type="application/ld+json"][data-seo-json-ld]')
    .forEach((element) => element.remove());

  for (const item of items) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.seoJsonLd = "true";
    script.textContent = JSON.stringify(item).replace(/</g, "\\u003c");
    document.head.appendChild(script);
  }
}

export function applySeoMetadata(metadata: SeoMetadata): void {
  document.title = metadata.title;
  upsertMeta('meta[name="description"]', "name", "description", metadata.description);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = metadata.canonical;

  upsertMeta('meta[property="og:title"]', "property", "og:title", metadata.title);
  upsertMeta('meta[property="og:description"]', "property", "og:description", metadata.description);
  upsertMeta('meta[property="og:url"]', "property", "og:url", metadata.canonical);
  upsertMeta('meta[property="og:type"]', "property", "og:type", metadata.type);
  upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
  upsertMeta('meta[property="og:image"]', "property", "og:image", metadata.image);
  upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", metadata.title);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", metadata.description);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", metadata.image);
  applyStructuredData(metadata.structuredData);
}
