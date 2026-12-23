import { useEffect, useState, type FormEvent } from "react";
import { FolderKanban, ImagePlus, Loader2, Pencil, Plus, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/cms/api";
import { useCmsAuth } from "@/cms/AuthContext";
import { hasCmsPermission } from "@/cms/types";
import type { CmsWorkshop } from "@/cms/workshops/types";
import { createSlug } from "@/cms/workshops/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { emptyProject, projectPayload, projectToForm, type ProjectFormValues } from "./projectForm";

export default function CmsProjectsPage() {
  const queryClient = useQueryClient();
  const { user } = useCmsAuth();
  const canCreate = hasCmsPermission(user, "events.create");
  const canEdit = hasCmsPermission(user, "events.edit");
  const canPublish = hasCmsPermission(user, "events.publish");
  const canArchive = hasCmsPermission(user, "events.archive");
  const canUpload = hasCmsPermission(user, "media.upload");
  const [selected, setSelected] = useState<CmsWorkshop | null>(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<ProjectFormValues>(emptyProject);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const projectsQuery = useQuery({ queryKey: ["cms-projects"], queryFn: () => apiRequest<{ events: CmsWorkshop[] }>("/api/admin/events?eventType=project") });
  const save = useMutation({
    mutationFn: (form: ProjectFormValues) => apiRequest<{ event: CmsWorkshop }>(selected ? `/api/admin/events/${selected.id}` : "/api/admin/events", {
      method: selected ? "PATCH" : "POST",
      body: JSON.stringify(projectPayload(form, selected)),
    }),
    onSuccess: async (_result, form) => {
      await queryClient.invalidateQueries({ queryKey: ["cms-projects"] });
      setOpen(false);
      toast.success(selected ? "Projekt je ažuriran." : form.status === "published" ? "Projekt je objavljen." : "Projekt je spremljen kao skica.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Spremanje projekta nije uspjelo."),
  });

  useEffect(() => {
    if (!open) return;
    setValues(selected ? projectToForm(selected) : { ...emptyProject, status: canPublish ? "published" : "draft" });
    setPreview(selected?.featuredMedia?.url ?? null);
  }, [open, selected, canPublish]);

  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const input = (label: string, key: keyof ProjectFormValues) => <div className="space-y-2"><Label htmlFor={`project-${key}`}>{label}</Label><Input id={`project-${key}`} value={String(values[key] ?? "")} onChange={(event) => set(key, event.target.value as never)} disabled={save.isPending} /></div>;
  const area = (label: string, key: keyof ProjectFormValues) => <div className="space-y-2"><Label htmlFor={`project-${key}`}>{label}</Label><Textarea id={`project-${key}`} value={String(values[key] ?? "")} onChange={(event) => set(key, event.target.value as never)} rows={4} disabled={save.isPending} /></div>;

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("altText", values.title.trim() || file.name);
      const result = await apiRequest<{ media: { id: string; url: string } | null }>("/api/admin/media", { method: "POST", body });
      if (result.media) { set("featuredMediaId", result.media.id); setPreview(result.media.url); }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Slika nije prenesena.");
    } finally { setUploading(false); }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!values.title.trim() || !(selected?.slug || createSlug(values.title))) { toast.error("Unesite valjan naslov projekta."); return; }
    void save.mutateAsync(values);
  }

  async function openProject(project: CmsWorkshop) {
    setOpeningId(project.id);
    try {
      const result = await apiRequest<{ event: CmsWorkshop }>(`/api/admin/events/${project.id}`);
      if (result.event.eventType !== "project") throw new Error("Zapis više nije projekt.");
      setSelected(result.event);
      setOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Projekt nije moguće otvoriti.");
    } finally {
      setOpeningId(null);
    }
  }

  return <div className="space-y-6">
    <section className="flex flex-col gap-5 rounded-3xl border bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-8">
      <div><FolderKanban className="h-8 w-8 text-primary" /><h2 className="mt-4 text-3xl font-extrabold">Projekti</h2><p className="mt-2 text-muted-foreground">Pregled, objava i uređivanje projekata.</p></div>
      {canCreate && <Button onClick={() => { setSelected(null); setOpen(true); }}><Plus className="mr-2 h-4 w-4" /> Novi projekt</Button>}
    </section>
    <section className="rounded-3xl border bg-white p-5 shadow-sm sm:p-7" aria-live="polite">
      {projectsQuery.isLoading ? <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Učitavanje projekata…</p>
        : projectsQuery.isError ? <div><p>Projekte nije moguće učitati.</p><Button variant="outline" className="mt-3" onClick={() => void projectsQuery.refetch()}>Pokušaj ponovno</Button></div>
        : !projectsQuery.data?.events.length ? <p className="text-muted-foreground">Još nema projekata.</p>
        : <div className="space-y-3">{projectsQuery.data.events.map((project) => <div key={project.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border p-4"><div className="min-w-0"><h3 className="truncate font-bold">{project.title}</h3><p className="truncate text-sm text-muted-foreground">/projekti/{project.slug} · {project.status === "published" ? "Objavljeno" : project.status === "draft" ? "Skica" : "Arhivirano"}</p></div>{canEdit && <Button variant="outline" size="icon" onClick={() => void openProject(project)} disabled={openingId === project.id} aria-label={`Uredi ${project.title}`}>{openingId === project.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}</Button>}</div>)}</div>}
    </section>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>{selected ? "Uredi projekt" : "Novi projekt"}</DialogTitle><DialogDescription>Unesite sadržaj za javnu stranicu projekta.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-5">
        {input("Naslov", "title")}
        <div className="space-y-2"><Label>URL</Label><p className="break-all rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">/projekti/{selected?.slug || createSlug(values.title) || "naziv-projekta"}</p><p className="text-xs text-muted-foreground">URL se stvara iz naslova i čuva pri kasnijem uređivanju.</p></div>
        {area("Kratki opis", "excerpt")}
        {area("O projektu i ideji", "about")}
        {area("Cilj projekta", "goal")}
        {area("Plan aktivnosti", "plan")}
        {area("Ishodi projekta", "outcome")}
        {area("Raspored / dinamika", "schedule")}
        <div className="grid gap-4 sm:grid-cols-2">{input("Mjesto", "locationName")}{input("Adresa", "locationAddress")}</div>
        <div className="space-y-2"><Label>Naslovna slika</Label>{preview ? <div className="relative overflow-hidden rounded-2xl border"><img src={preview} alt="Naslovna slika projekta" className="h-52 w-full object-cover" /><Button type="button" size="icon" variant="destructive" className="absolute right-3 top-3" onClick={() => { set("featuredMediaId", null); setPreview(null); }} aria-label="Ukloni sliku"><X className="h-4 w-4" /></Button></div> : canUpload ? <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-8 text-sm font-semibold"><input type="file" accept="image/*" className="hidden" onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0])} />{uploading ? <Loader2 className="h-7 w-7 animate-spin" /> : <ImagePlus className="h-7 w-7" />} Odaberi sliku</label> : <p className="text-sm text-muted-foreground">Nemate dopuštenje za prijenos slike.</p>}</div>
        <div className="space-y-2"><Label>Status</Label><Select value={values.status} onValueChange={(value) => set("status", value as ProjectFormValues["status"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{(canPublish || values.status === "published") && <SelectItem value="published">Objavljeno</SelectItem>}<SelectItem value="draft">Skica</SelectItem>{(canArchive || values.status === "archived") && <SelectItem value="archived">Arhivirano</SelectItem>}</SelectContent></Select></div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Odustani</Button><Button type="submit" disabled={save.isPending || uploading}>{save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Spremi projekt</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
  </div>;
}
