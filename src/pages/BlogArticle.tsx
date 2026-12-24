import { useParams, Link } from "react-router-dom";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import {
  formatArticleDate,
  getMediaUrl,
  getPublicArticle,
} from "@/articles/publicApi";
import { useSeo } from "@/components/Seo";
import {
  contentSummary,
  createArticleStructuredData,
  createBreadcrumbStructuredData,
  createSeoMetadata,
  safeDescription,
  SITE_NAME,
} from "@/lib/seo";

const BlogArticle = () => {
  const { slug } = useParams<{ slug: string }>();

  const articleQuery = useQuery({
    queryKey: ["public-article", slug],
    queryFn: () => getPublicArticle(slug!),
    enabled: Boolean(slug)
  });

  const article = articleQuery.data;
  const seo = useMemo(() => {
    if (!article || article.slug !== slug) return null;

    const path = `/novosti/${article.slug}`;
    const structuredDescription =
      article.seoDescription?.trim() ||
      article.excerpt?.trim() ||
      contentSummary(article.content) ||
      undefined;
    const description = safeDescription(
      structuredDescription,
    );

    return createSeoMetadata({
      path,
      title: article.seoTitle?.trim() || `${article.title} | ${SITE_NAME}`,
      description,
      image: article.featuredMedia?.url,
      type: "article",
      structuredData: [
        createBreadcrumbStructuredData([
          { name: "Početna", path: "/" },
          { name: "Novosti", path: "/novosti" },
          { name: article.title, path },
        ]),
        createArticleStructuredData({
          title: article.title,
          path,
          description: structuredDescription,
          image: article.featuredMedia?.url,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          authorFirstName: article.authorFirstName,
          authorLastName: article.authorLastName,
        }),
      ],
    });
  }, [article, slug]);
  useSeo(seo);

  if (articleQuery.isLoading) {
    return (
      <PageLayout>
        <div className="py-32 text-center text-muted-foreground">
          Učitavanje članka...
        </div>
      </PageLayout>
    );
  }

  if (articleQuery.isError) {
    return (
      <PageLayout>
        <div className="py-32 text-center">
          <h1 className="text-3xl font-heading font-bold mb-4">
            Članak trenutačno nije moguće učitati
          </h1>
          <Link to="/novosti" className="text-primary font-semibold hover:underline">
            Povratak na novosti
          </Link>
        </div>
      </PageLayout>
    );
  }

  if (!article) {
    return (
      <PageLayout>
        <div className="py-32 text-center">
          <h1 className="text-3xl font-heading font-bold mb-4">
            Članak nije pronađen
          </h1>
          <Link to="/novosti" className="text-primary font-semibold hover:underline">
            Povratak na novosti
          </Link>
        </div>
      </PageLayout>
    );
  }

  const imageUrl = getMediaUrl(article.featuredMedia);

  return (
    <PageLayout>
      <article className="bg-sky-fade pb-20">
        <div className="container mx-auto px-4 pt-12 md:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl mx-auto"
          >
            <Link
              to="/novosti"
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary transition-colors mb-8"
            >
              <ArrowLeft size={16} />
              Povratak na novosti
            </Link>

            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary bg-accent px-3 py-1 rounded-full">
                <Tag size={12} />
                Novosti
              </span>

              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar size={12} />
                {formatArticleDate(
                  article.publishedAt || article.createdAt
                )}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading font-semibold text-primary mb-10 leading-[1.1]">
              {article.title}
            </h1>

            {imageUrl && (
              <figure className="mb-8">
                <img
                  src={imageUrl}
                  alt={article.featuredMedia?.altText || article.title}
                  className="w-full rounded-[2rem] object-cover"
                />

                {article.featuredMedia?.caption && (
                  <figcaption className="mt-3 text-sm text-center text-muted-foreground">
                    {article.featuredMedia.caption}
                  </figcaption>
                )}
              </figure>
            )}

            <div
              className="bg-card rounded-[2rem] p-8 md:p-12 border border-border/60"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              {article.content.map((block, index) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={index}
                      className="text-xl md:text-2xl font-heading font-semibold text-primary mt-8 mb-4 first:mt-0"
                    >
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={index}
                      className="border-l-4 border-secondary pl-6 my-6 italic text-primary/80 bg-accent/30 py-3 pr-4 rounded-r-xl"
                    >
                      {block.text}
                    </blockquote>
                  );
                }

                return (
                  <p
                    key={index}
                    className="text-foreground/80 leading-relaxed mb-4 whitespace-pre-line"
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>

            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                to="/novosti"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary text-primary font-semibold text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <ArrowLeft size={16} />
                Svi članci
              </Link>

              <Link to="https://iskrasvjetlosti.com/doniraj" className="btn-donate px-6 py-3 text-sm">
                Podržite nas
              </Link>
            </div>
          </motion.div>
        </div>
      </article>
    </PageLayout>
  );
};

export default BlogArticle;
