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
};

export type SeoMetadata = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  type: "website" | "article";
};

const staticSeo = {
  "/": {
    title: "Iskra Svjetlosti | Udruga za odrasle osobe s intelektualnim poteškoćama",
    description:
      "Udruga Iskra Svjetlosti iz Splita - kreativne radionice za odrasle osobe s intelektualnim poteškoćama. Pridružite se kao donator ili volonter.",
  },
  "/o-nama": {
    title: "O nama | Iskra Svjetlosti",
    description:
      "Upoznajte Udrugu Iskra Svjetlosti iz Splita, našu misiju i rad s odraslim osobama s intelektualnim poteškoćama.",
  },
  "/radionice": {
    title: "Radionice | Iskra Svjetlosti",
    description:
      "Otkrijte kreativne, edukativne i sportske radionice Udruge Iskra Svjetlosti te detalje o voditeljima i prijavi.",
  },
  "/sto-radimo": {
    title: "Programi i aktivnosti | Iskra Svjetlosti",
    description:
      "Kroz radionice, projekte i druge programe Iskra Svjetlosti stvara prilike za rast, druženje i uključivanje u zajednicu.",
  },
  "/projekti": {
    title: "Projekti | Iskra Svjetlosti",
    description: "Upoznajte projekte koje provodi Udruga Iskra Svjetlosti.",
  },
  "/novosti": {
    title: "Novosti | Iskra Svjetlosti",
    description:
      "Pratite aktivnosti Udruge Iskra Svjetlosti, pročitajte stručne članke i upoznajte priče naših sudionika.",
  },
  "/kalendar": {
    title: "Kalendar događanja | Iskra Svjetlosti",
    description:
      "Pogledajte kalendar radionica, aktivnosti i drugih događanja Udruge Iskra Svjetlosti.",
  },
  "/volontiraj": {
    title: "Volontiraj | Iskra Svjetlosti",
    description:
      "Pridružite se volonterima Udruge Iskra Svjetlosti i pomozite stvarati prilike za odrasle osobe s intelektualnim poteškoćama.",
  },
  "/josipove-stanice": {
    title: "Josipove Stanice | Iskra Svjetlosti",
    description:
      "Josipove Stanice povezuju tvrtke, roditelje i udruge u podršci osobama s intelektualnim poteškoćama.",
  },
  "/suradnici": {
    title: "Suradnici | Iskra Svjetlosti",
    description:
      "Upoznajte vanjske suradnike i volontere koji Udruzi Iskra Svjetlosti doprinose znanjem, vremenom i kreativnošću.",
  },
} satisfies Record<string, { title: string; description: string }>;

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
}: SeoInput): SeoMetadata {
  return {
    title: title.trim() || SITE_NAME,
    description: safeDescription(description),
    canonical: canonicalUrl(path),
    image: absoluteImageUrl(image),
    type,
  };
}

export function getRouteSeo(path: string): SeoMetadata | null {
  const normalized = normalizePath(path);
  const configured = staticSeo[normalized as keyof typeof staticSeo];

  if (configured) {
    return createSeoMetadata({ path: normalized, ...configured });
  }

  if (/^\/radionice\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Radionica | Iskra Svjetlosti",
      description: staticSeo["/radionice"].description,
    });
  }

  if (/^\/projekti\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Projekt | Iskra Svjetlosti",
      description: staticSeo["/projekti"].description,
    });
  }

  if (/^\/novosti\/[^/]+$/.test(normalized)) {
    return createSeoMetadata({
      path: normalized,
      title: "Novost | Iskra Svjetlosti",
      description: staticSeo["/novosti"].description,
      type: "article",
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
}
