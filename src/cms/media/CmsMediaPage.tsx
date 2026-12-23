import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Check,
  Copy,
  ExternalLink,
  File,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "../api";

type MediaStatus = "active" | "archived";

type MediaItem = {
  id: string;
  originalName: string;
  storedName: string;
  relativePath: string;
  mimeType: string;
  sizeBytes: number | string;
  altText: string | null;
  caption: string | null;
  status: MediaStatus;
  uploadedById: string | null;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  uploaderFirstName: string | null;
  uploaderLastName: string | null;
  url: string;
};

type MediaListResponse = { media: MediaItem[] };
type MediaResponse = { media: MediaItem | null };

function formatBytes(value: number | string) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const amount = bytes / 1024 ** index;

  return `${amount.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("hr-HR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function uploaderName(item: MediaItem) {
  return [item.uploaderFirstName, item.uploaderLastName]
    .filter(Boolean)
    .join(" ") || "Nepoznati korisnik";
}

function fileIcon(item: MediaItem) {
  if (item.mimeType === "application/pdf") return FileText;
  if (item.mimeType.includes("spreadsheet")) return FileSpreadsheet;
  if (item.mimeType.includes("wordprocessing")) return FileText;
  return File;
}

export default function CmsMediaPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [status, setStatus] = useState<MediaStatus>("active");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadAltText, setUploadAltText] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [editAltText, setEditAltText] = useState("");
  const [editCaption, setEditCaption] = useState("");

  const mediaQuery = useQuery({
    queryKey: ["cms-media", status],
    queryFn: () =>
      apiRequest<MediaListResponse>(`/api/admin/media?status=${status}`),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error("Odaberite datoteku za prijenos.");

      const formData = new FormData();
      formData.append("file", selectedFile);
      if (uploadAltText.trim()) formData.append("altText", uploadAltText.trim());
      if (uploadCaption.trim()) formData.append("caption", uploadCaption.trim());

      return apiRequest<MediaResponse>("/api/admin/media", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => {
      toast.success("Datoteka je uspješno prenesena.");
      setSelectedFile(null);
      setUploadAltText("");
      setUploadCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatus("active");
      queryClient.invalidateQueries({ queryKey: ["cms-media"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Prijenos datoteke nije uspio.",
      ),
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editingItem) throw new Error("Datoteka nije odabrana.");

      return apiRequest<MediaResponse>(`/api/admin/media/${editingItem.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          altText: editAltText.trim() || null,
          caption: editCaption.trim() || null,
        }),
      });
    },
    onSuccess: () => {
      toast.success("Podaci o datoteci su spremljeni.");
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ["cms-media"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Spremanje promjena nije uspjelo.",
      ),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ success: boolean; media: MediaItem }>(
        `/api/admin/media/${id}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      toast.success("Datoteka je arhivirana.");
      queryClient.invalidateQueries({ queryKey: ["cms-media"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Arhiviranje datoteke nije uspjelo.",
      ),
  });

  function openEdit(item: MediaItem) {
    setEditingItem(item);
    setEditAltText(item.altText ?? "");
    setEditCaption(item.caption ?? "");
  }

  async function copyUrl(item: MediaItem) {
    try {
      const url = new URL(item.url, window.location.origin).href;
      await navigator.clipboard.writeText(url);
      toast.success("Poveznica je kopirana.");
    } catch {
      toast.error("Poveznicu nije moguće kopirati.");
    }
  }

  function archiveItem(item: MediaItem) {
    if (window.confirm(`Arhivirati datoteku “${item.originalName}”?`)) {
      archiveMutation.mutate(item.id);
    }
  }

  const items = mediaQuery.data?.media ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ImageIcon className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold">Mediji</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Prenesite i upravljajte fotografijama, dokumentima i ostalim
              privicima web stranice.
            </p>
          </div>

          <div className="flex rounded-2xl bg-muted p-1">
            <Button
              type="button"
              variant={status === "active" ? "default" : "ghost"}
              className="rounded-xl"
              onClick={() => setStatus("active")}
            >
              Aktivno
            </Button>
            <Button
              type="button"
              variant={status === "archived" ? "default" : "ghost"}
              className="rounded-xl"
              onClick={() => setStatus("archived")}
            >
              Arhivirano
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <Upload className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-xl font-extrabold">Prijenos nove datoteke</h2>
            <p className="text-sm text-muted-foreground">
              JPEG, PNG, WebP, GIF, PDF, DOCX ili XLSX, najviše 15 MB.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="media-file" className="text-sm font-bold">
              Datoteka
            </label>
            <Input
              ref={fileInputRef}
              id="media-file"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.docx,.xlsx"
              onChange={(event) =>
                setSelectedFile(event.target.files?.[0] ?? null)
              }
              className="h-12 rounded-2xl"
            />
            {selectedFile ? (
              <p className="text-sm text-muted-foreground">
                {selectedFile.name} · {formatBytes(selectedFile.size)}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="media-alt" className="text-sm font-bold">
              Alternativni tekst
            </label>
            <Input
              id="media-alt"
              value={uploadAltText}
              onChange={(event) => setUploadAltText(event.target.value)}
              placeholder="Kratak opis sadržaja fotografije"
              maxLength={500}
              className="h-12 rounded-2xl"
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <label htmlFor="media-caption" className="text-sm font-bold">
              Opis
            </label>
            <Textarea
              id="media-caption"
              value={uploadCaption}
              onChange={(event) => setUploadCaption(event.target.value)}
              placeholder="Neobavezni opis ili bilješka"
              maxLength={2000}
              className="min-h-24 rounded-2xl"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            type="button"
            onClick={() => uploadMutation.mutate()}
            disabled={!selectedFile || uploadMutation.isPending}
            className="rounded-2xl"
          >
            {uploadMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Prenesi datoteku
          </Button>
        </div>
      </section>

      <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold">
              {status === "active" ? "Aktivne datoteke" : "Arhivirane datoteke"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ukupno: {items.length}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="rounded-2xl"
            onClick={() => mediaQuery.refetch()}
            disabled={mediaQuery.isFetching}
          >
            {mediaQuery.isFetching ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Osvježi
          </Button>
        </div>

        {mediaQuery.isLoading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : mediaQuery.isError ? (
          <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <p className="font-bold text-destructive">
              Učitavanje medija nije uspjelo.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-2xl"
              onClick={() => mediaQuery.refetch()}
            >
              Pokušaj ponovno
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed p-10 text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 font-bold">Nema datoteka u ovom prikazu.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const FileIcon = fileIcon(item);

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[1.5rem] border bg-white"
                >
                  <div className="flex aspect-[16/10] items-center justify-center overflow-hidden bg-muted">
                    {item.mimeType.startsWith("image/") ? (
                      <img
                        src={item.url}
                        alt={item.altText || item.originalName}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <FileIcon className="h-16 w-16 text-muted-foreground" />
                    )}
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <p className="truncate font-extrabold" title={item.originalName}>
                        {item.originalName}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatBytes(item.sizeBytes)} · {formatDate(item.createdAt)}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        Prenio: {uploaderName(item)}
                      </p>
                    </div>

                    {item.altText ? (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          Alternativni tekst
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm">{item.altText}</p>
                      </div>
                    ) : null}

                    {item.caption ? (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          Opis
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm">{item.caption}</p>
                      </div>
                    ) : null}

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => copyUrl(item)}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Kopiraj
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl"
                        asChild
                      >
                        <a href={item.url} target="_blank" rel="noreferrer">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Otvori
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Uredi
                      </Button>

                      {item.status === "active" ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl text-destructive hover:text-destructive"
                          onClick={() => archiveItem(item)}
                          disabled={archiveMutation.isPending}
                        >
                          <Archive className="mr-2 h-4 w-4" />
                          Arhiviraj
                        </Button>
                      ) : (
                        <div className="flex items-center justify-center rounded-xl bg-muted px-3 text-sm font-semibold text-muted-foreground">
                          <Check className="mr-2 h-4 w-4" />
                          Arhivirano
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {editingItem ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-2xl font-extrabold">Uredi podatke</h2>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {editingItem.originalName}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-xl"
                onClick={() => setEditingItem(null)}
                aria-label="Zatvori"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mt-6 space-y-5">
              <div className="space-y-2">
                <label htmlFor="edit-media-alt" className="text-sm font-bold">
                  Alternativni tekst
                </label>
                <Input
                  id="edit-media-alt"
                  value={editAltText}
                  onChange={(event) => setEditAltText(event.target.value)}
                  maxLength={500}
                  className="h-12 rounded-2xl"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit-media-caption" className="text-sm font-bold">
                  Opis
                </label>
                <Textarea
                  id="edit-media-caption"
                  value={editCaption}
                  onChange={(event) => setEditCaption(event.target.value)}
                  maxLength={2000}
                  className="min-h-32 rounded-2xl"
                />
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-2xl"
                onClick={() => setEditingItem(null)}
              >
                Odustani
              </Button>
              <Button
                type="button"
                className="rounded-2xl"
                onClick={() => updateMutation.mutate()}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                Spremi
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
