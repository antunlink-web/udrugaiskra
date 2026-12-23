import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { apiRequest } from "@/cms/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  articleToForm,
  createSlug,
  emptyArticleForm,
  type ArticleFormValues,
  type CmsArticle,
} from "./types";

type ArticleFormProps = {
  open: boolean;
  article: CmsArticle | null;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    values: ArticleFormValues,
  ) => Promise<void>;
};

export default function ArticleForm({
  open,
  article,
  saving,
  onOpenChange,
  onSubmit,
}: ArticleFormProps) {
  const [values, setValues] =
    useState<ArticleFormValues>(
      emptyArticleForm,
    );

  const [slugEdited, setSlugEdited] =
    useState(false);

  const [uploadingImage, setUploadingImage] =
    useState(false);

  const [imagePreview, setImagePreview] =
    useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (article) {
      setValues(articleToForm(article));
      setImagePreview(
        article.featuredMedia?.url ?? null,
      );
      setSlugEdited(true);
      return;
    }

    setValues(emptyArticleForm);
    setImagePreview(null);
    setSlugEdited(false);
  }, [article, open]);

  function updateField<
    K extends keyof ArticleFormValues,
  >(
    field: K,
    value: ArticleFormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleTitleChange(title: string) {
    setValues((current) => ({
      ...current,
      title,
      slug: slugEdited
        ? current.slug
        : createSlug(title),
    }));
  }

  async function handleImageUpload(
    file: File,
  ) {
    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "altText",
        values.title.trim() || file.name,
      );

      const result = await apiRequest<{
        media: {
          id: string;
          url: string;
        } | null;
      }>("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      if (!result.media) {
        return;
      }

      updateField(
        "featuredMediaId",
        result.media.id,
      );
      setImagePreview(result.media.url);
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      !values.title.trim() ||
      !values.slug.trim()
    ) {
      return;
    }

    await onSubmit(values);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {article
              ? "Uredi vijest"
              : "Nova vijest"}
          </DialogTitle>

          <DialogDescription>
            Unesite sadržaj, status objave i SEO podatke.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-6"
          onSubmit={handleSubmit}
        >
          <div className="space-y-2">
            <Label htmlFor="article-title">
              Naslov
            </Label>

            <Input
              id="article-title"
              value={values.title}
              onChange={(event) =>
                handleTitleChange(
                  event.target.value,
                )
              }
              placeholder="Naslov vijesti"
              disabled={saving}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="article-slug">
              URL oznaka
            </Label>

            <Input
              id="article-slug"
              value={values.slug}
              onChange={(event) => {
                setSlugEdited(true);
                updateField(
                  "slug",
                  createSlug(
                    event.target.value,
                  ),
                );
              }}
              placeholder="naslov-vijesti"
              disabled={saving}
              required
            />

            <p className="text-sm text-muted-foreground">
              /novosti/
              {values.slug ||
                "naslov-vijesti"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="article-excerpt">
              Kratki opis
            </Label>

            <Textarea
              id="article-excerpt"
              value={values.excerpt}
              onChange={(event) =>
                updateField(
                  "excerpt",
                  event.target.value,
                )
              }
              placeholder="Kratki sažetak vijesti"
              rows={3}
              maxLength={1000}
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="article-content">
              Sadržaj
            </Label>

            <Textarea
              id="article-content"
              value={values.content}
              onChange={(event) =>
                updateField(
                  "content",
                  event.target.value,
                )
              }
              placeholder="Glavni sadržaj vijesti"
              rows={12}
              disabled={saving}
            />
          </div>

          <div className="space-y-3">
            <Label>Naslovna slika</Label>

            {imagePreview ? (
              <div className="relative overflow-hidden rounded-xl border">
                <img
                  src={imagePreview}
                  alt={values.title || "Naslovna slika"}
                  className="h-56 w-full object-cover"
                />

                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute right-3 top-3"
                  disabled={saving || uploadingImage}
                  onClick={() => {
                    updateField(
                      "featuredMediaId",
                      null,
                    );
                    setImagePreview(null);
                  }}
                  aria-label="Ukloni naslovnu sliku"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center hover:bg-muted/50">
                {uploadingImage ? (
                  <Loader2 className="mb-3 h-8 w-8 animate-spin" />
                ) : (
                  <ImagePlus className="mb-3 h-8 w-8 text-muted-foreground" />
                )}

                <span className="font-medium">
                  {uploadingImage
                    ? "Slika se učitava..."
                    : "Odaberite naslovnu sliku"}
                </span>

                <span className="mt-1 text-sm text-muted-foreground">
                  JPEG, PNG, WebP ili GIF
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  disabled={saving || uploadingImage}
                  onChange={(event) => {
                    const file =
                      event.target.files?.[0];

                    if (file) {
                      void handleImageUpload(file);
                    }

                    event.target.value = "";
                  }}
                />
              </label>
            )}
          </div>

          <div className="space-y-2">
            <Label>Status</Label>

            <Select
              value={values.status}
              onValueChange={(value) =>
                updateField(
                  "status",
                  value as ArticleFormValues["status"],
                )
              }
              disabled={saving}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="draft">
                  Skica
                </SelectItem>

                <SelectItem value="published">
                  Objavljeno
                </SelectItem>

                <SelectItem value="archived">
                  Arhivirano
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="article-seo-title">
                SEO naslov
              </Label>

              <Input
                id="article-seo-title"
                value={values.seoTitle}
                onChange={(event) =>
                  updateField(
                    "seoTitle",
                    event.target.value,
                  )
                }
                maxLength={250}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="article-seo-description">
                SEO opis
              </Label>

              <Textarea
                id="article-seo-description"
                value={values.seoDescription}
                onChange={(event) =>
                  updateField(
                    "seoDescription",
                    event.target.value,
                  )
                }
                rows={3}
                maxLength={500}
                disabled={saving}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                onOpenChange(false)
              }
              disabled={saving}
            >
              Odustani
            </Button>

            <Button
              type="submit"
              disabled={
                saving ||
                !values.title.trim() ||
                !values.slug.trim()
              }
            >
              {saving && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}

              {article
                ? "Spremi promjene"
                : "Izradi vijest"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
