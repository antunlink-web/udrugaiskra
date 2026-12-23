export interface PublicArticleContentBlock {
  type: string;
  text: string;
}

export interface PublicFeaturedMedia {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  altText: string | null;
  caption: string | null;
  url: string;
}

export interface PublicArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: PublicArticleContentBlock[];
  status: "published";
  seoTitle?: string | null;
  seoDescription?: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  authorFirstName: string | null;
  authorLastName: string | null;
  featuredMedia: PublicFeaturedMedia | null;
}

export async function getPublicArticles(): Promise<PublicArticle[]> {
  const response = await fetch("/api/articles");

  if (!response.ok) {
    throw new Error("Nije moguće učitati članke.");
  }

  const data = await response.json();
  return data.articles;
}

export async function getPublicArticle(
  slug: string
): Promise<PublicArticle | null> {
  const response = await fetch(
    `/api/articles/${encodeURIComponent(slug)}`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Nije moguće učitati članak.");
  }

  const data = await response.json();
  return data.article;
}

export function formatArticleDate(value: string | null): string {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("hr-HR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

export function getMediaUrl(
  media: PublicFeaturedMedia | null
): string | null {
  return media?.url ?? null;
}
