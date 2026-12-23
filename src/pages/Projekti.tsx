import { useEffect, useState } from "react";
import { ArrowRight, FolderKanban, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import type { ProjectEvent } from "@/projects/types";

export default function Projekti() {
  const [projects, setProjects] = useState<ProjectEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const all: ProjectEvent[] = [];
        let total = 0;
        do {
          const response = await fetch(`/api/events?eventType=project&timing=all&limit=100&offset=${all.length}`, { signal: controller.signal });
          if (!response.ok) throw new Error(String(response.status));
          const data = await response.json() as { events?: ProjectEvent[]; pagination?: { total: number } };
          const page = data.events ?? [];
          all.push(...page);
          total = data.pagination?.total ?? all.length;
          if (!page.length) break;
        } while (all.length < total);
        setProjects(all.filter((item) => item.eventType === "project" && item.status === "published"));
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === "AbortError")) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  return <PageLayout>
    <section className="bg-soft py-9 sm:py-12"><div className="container mx-auto max-w-6xl px-4">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Što radimo</p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink sm:text-4xl">Projekti</h1>
      <p className="mt-3 max-w-2xl text-foreground/75">Upoznajte projekte Udruge Iskra Svjetlosti.</p>
    </div></section>
    <section className="container mx-auto max-w-6xl px-4 py-10 sm:py-14" aria-live="polite">
      {loading ? <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Učitavanje projekata…</div>
        : error ? <p className="rounded-2xl border p-6 text-muted-foreground">Projekte trenutačno nije moguće učitati.</p>
        : projects.length === 0 ? <p className="rounded-2xl border p-6 text-muted-foreground">Trenutačno nema objavljenih projekata.</p>
        : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project) => <Link key={project.id} to={`/projekti/${project.slug}`} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          {project.featuredMedia?.url ? <img src={project.featuredMedia.url} alt={project.featuredMedia.altText || project.title} loading="lazy" className="aspect-[16/10] w-full object-cover" /> : <div className="flex aspect-[16/10] items-center justify-center bg-accent"><FolderKanban className="h-12 w-12 text-primary/60" /></div>}
          <div className="flex flex-1 flex-col p-6"><h2 className="font-heading text-xl font-extrabold text-ink group-hover:text-primary">{project.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{project.excerpt || "Saznajte više o projektu."}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">Saznaj više <ArrowRight size={16} /></span></div>
        </Link>)}</div>}
    </section>
  </PageLayout>;
}
