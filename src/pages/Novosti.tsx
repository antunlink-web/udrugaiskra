import { motion } from "framer-motion";
import { ArrowRight, Calendar, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PageLayout from "@/components/PageLayout";
import {
  formatArticleDate,
  getMediaUrl,
  getPublicArticles
} from "@/articles/publicApi";

const Novosti = () => {
  const articlesQuery = useQuery({
    queryKey: ["public-articles"],
    queryFn: getPublicArticles
  });

  const articles = articlesQuery.data ?? [];

  return (
    <PageLayout>
      <section className="bg-hero-gradient py-16 md:py-24">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">
              Novosti
            </span>

            <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-ink mb-5 leading-tight">
              Naši članci i priče
            </h1>

            <p className="text-lg text-foreground/75">
              Pratite aktivnosti, pročitajte stručne članke i upoznajte priče naših sudionika.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          {articlesQuery.isLoading && (
            <p className="text-center text-muted-foreground">
              Učitavanje članaka...
            </p>
          )}

          {articlesQuery.isError && (
            <p className="text-center text-destructive">
              Članke trenutačno nije moguće učitati.
            </p>
          )}

          {!articlesQuery.isLoading &&
            !articlesQuery.isError &&
            articles.length === 0 && (
              <p className="text-center text-muted-foreground">
                Trenutačno nema objavljenih članaka.
              </p>
            )}

          {articles.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article, i) => {
                const imageUrl = getMediaUrl(article.featuredMedia);

                return (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: (i % 3) * 0.1
                    }}
                  >
                    <Link
                      to={`/novosti/${article.slug}`}
                      className="group bg-card rounded-3xl border border-border/70 hover:-translate-y-1 hover:border-cta/50 transition-all duration-300 block h-full overflow-hidden"
                      style={{ boxShadow: "var(--shadow-card)" }}
                    >
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={
                            article.featuredMedia?.altText ||
                            article.title
                          }
                          className="w-full aspect-[16/9] object-cover"
                          loading="lazy"
                        />
                      )}

                      <div className="p-7">
                        <div className="flex items-center gap-3 mb-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-accent px-3 py-1 rounded-full">
                            <Tag size={12} />
                            Novosti
                          </span>

                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar size={12} />
                            {formatArticleDate(
                              article.publishedAt ||
                                article.createdAt
                            )}
                          </span>
                        </div>
                        <h3 className="font-heading font-extrabold text-xl text-ink mb-3 group-hover:text-primary transition-colors leading-snug">
                          {article.title}
                        </h3>

                        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                          {article.excerpt}
                        </p>

                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                          Pročitaj više
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default Novosti;
