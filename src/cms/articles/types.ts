export type ArticleStatus =
  | "draft"
  | "published"
  | "archived";

export type FeaturedMedia = {
  id: string;
  originalName: string | null;
  storedName: string;
  mimeType: string | null;
  altText: string | null;
  caption: string | null;
  url: string;
};

export type CmsArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown[];
  status: ArticleStatus;
  featuredMediaId: string | null;
  featuredMedia: FeaturedMedia | null;
  seoTitle: string | null;
  seoDescription: string | null;
  authorId: string;
  authorFirstName: string | null;
  authorLastName: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ArticleFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: ArticleStatus;
  featuredMediaId: string | null;
  seoTitle: string;
  seoDescription: string;
};

export const emptyArticleForm: ArticleFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "published",
  featuredMediaId: null,
  seoTitle: "",
  seoDescription: "",
};

export function articleToForm(
  article: CmsArticle,
): ArticleFormValues {
  const firstBlock = Array.isArray(article.content)
    ? article.content[0]
    : null;

  const content =
    firstBlock &&
    typeof firstBlock === "object" &&
    "text" in firstBlock &&
    typeof firstBlock.text === "string"
      ? firstBlock.text
      : "";

  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt ?? "",
    content,
    status: article.status,
    featuredMediaId: article.featuredMediaId,
    seoTitle: article.seoTitle ?? "",
    seoDescription:
      article.seoDescription ?? "",
  };
}

export function formToPayload(
  values: ArticleFormValues,
) {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    excerpt:
      values.excerpt.trim() || null,
    content: values.content.trim()
      ? [
          {
            type: "paragraph",
            text: values.content.trim(),
          },
        ]
      : [],
    status: values.status,
    featuredMediaId: values.featuredMediaId,
    seoTitle:
      values.seoTitle.trim() || null,
    seoDescription:
      values.seoDescription.trim() || null,
    publishedAt:
      values.status === "published"
        ? new Date().toISOString()
        : null,
  };
}

export function createSlug(value: string) {
  return value
    .toLocaleLowerCase("hr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}
