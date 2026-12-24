import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { projectSections, type ProjectEvent } from "@/projects/types";
import WorkshopGallery from "@/components/WorkshopGallery";
import type { WorkshopMedia } from "@/data/workshops";
import { useSeo } from "@/components/Seo";
import { contentSummary, createBreadcrumbStructuredData, createSeoMetadata, safeDescription, SITE_NAME } from "@/lib/seo";

const blocks = [
  ["about", "O projektu i ideji"],
  ["goal", "Cilj projekta"],
  ["plan", "Plan aktivnosti"],
  ["outcome", "Ishodi projekta"],
  ["schedule", "Raspored održavanja"],
] as const;

export default function ProjektDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<ProjectEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    (async () => {
      try {
        const response = await fetch(`/api/events/${encodeURIComponent(slug)}`, { signal: controller.signal });
        if (response.status === 404) { setProject(null); return; }
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json() as { event: ProjectEvent };
        setProject(data.event.eventType === "project" && data.event.status === "published" ? data.event : null);
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === "AbortError")) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [slug]);

  const seo = useMemo(() => {
    if (!project || project.slug !== slug) return null;
    const sections = projectSections(project);
    const path = `/projekti/${project.slug}`;
    return createSeoMetadata({
      path,
      title: project.seoTitle?.trim() || `${project.title} | ${SITE_NAME}`,
      description: safeDescription(
        project.seoDescription,
        project.excerpt,
        contentSummary(project.content),
        sections.about,
      ),
      image: project.featuredMedia?.url,
      structuredData: [createBreadcrumbStructuredData([
        { name: "Početna", path: "/" },
        { name: "Projekti", path: "/projekti" },
        { name: project.title, path },
      ])],
    });
  }, [project, slug]);
  useSeo(seo);

  if (loading) return <PageLayout><div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-20 text-muted-foreground"><Loader2 className="animate-spin" /> Učitavanje projekta…</div></PageLayout>;
  if (error || !project) return <PageLayout><div className="container mx-auto max-w-5xl px-4 py-20"><h1 className="font-heading text-2xl font-extrabold">{error ? "Projekt trenutačno nije moguće učitati." : "Projekt nije pronađen."}</h1><Link to="/projekti" className="mt-5 inline-block font-bold text-primary hover:underline">Povratak na projekte</Link></div></PageLayout>;

  const sections = projectSections(project);
  const media = Array.isArray(project.metadata?.legacyMedia)
    ? (project.metadata.legacyMedia as WorkshopMedia[]).filter((item) => item && (item.type === "image" || item.type === "video") && typeof item.src === "string")
    : [];
  return <PageLayout>
    <section className="bg-soft py-9 sm:py-12"><div className="container mx-auto max-w-5xl px-4">
      <Link to="/projekti" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"><ArrowLeft size={16} /> Svi projekti</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-primary">Projekt</p>
      <h1 className="mt-2 max-w-3xl font-heading text-3xl font-extrabold text-ink sm:text-4xl">{project.title}</h1>
      {project.excerpt && <p className="mt-4 max-w-3xl text-foreground/75">{project.excerpt}</p>}
    </div></section>
    <div className="container mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-5">{blocks.map(([key, title]) => <section key={key} className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8"><h2 className="font-heading text-xl font-extrabold text-ink">{title}</h2><div className="mt-4 whitespace-pre-line break-words leading-relaxed text-foreground/80">{sections[key] || "Detalji će biti objavljeni uskoro."}</div></section>)}{media.length > 0 && <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8"><h2 className="mb-5 font-heading text-xl font-extrabold text-ink">Foto i video</h2><WorkshopGallery media={media} title={project.title} /></section>}</div>
      <aside className="space-y-5">{project.featuredMedia?.url && <img src={project.featuredMedia.url} alt={project.featuredMedia.altText || project.title} className="w-full rounded-3xl border object-cover" />}{(project.locationName || project.locationAddress) && <div className="rounded-3xl border border-border/70 bg-card p-6"><h2 className="flex items-center gap-2 font-heading font-extrabold text-ink"><MapPin size={18} className="text-primary" /> Mjesto</h2>{project.locationName && <p className="mt-3 text-foreground/80">{project.locationName}</p>}{project.locationAddress && <p className="mt-1 text-sm text-muted-foreground">{project.locationAddress}</p>}</div>}</aside>
    </div>
  </PageLayout>;
}
