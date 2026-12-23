import { useMemo, useState } from "react";
import {
  Archive,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { apiRequest } from "../api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import ArticleForm from "./ArticleForm";
import {
  formToPayload,
  type ArticleFormValues,
  type ArticleStatus,
  type CmsArticle,
} from "./types";

type ArticlesResponse = {
  articles: CmsArticle[];
};

type ArticleResponse = {
  article: CmsArticle;
};

type StatusFilter =
  | "all"
  | ArticleStatus;

const statusLabels: Record<
  ArticleStatus,
  string
> = {
  draft: "Skica",
  published: "Objavljeno",
  archived: "Arhivirano",
};

export default function CmsArticlesPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [formOpen, setFormOpen] =
    useState(false);

  const [selectedArticle, setSelectedArticle] =
    useState<CmsArticle | null>(null);

  const [archiveArticle, setArchiveArticle] =
    useState<CmsArticle | null>(null);

  const [deleteArticle, setDeleteArticle] =
    useState<CmsArticle | null>(null);

  const articlesQuery = useQuery({
    queryKey: ["cms-articles"],
    queryFn: () =>
      apiRequest<ArticlesResponse>(
        "/api/admin/articles",
      ),
  });

  const saveMutation = useMutation({
    mutationFn: async (
      values: ArticleFormValues,
    ) => {
      const payload = formToPayload(values);

      if (selectedArticle) {
        return apiRequest<ArticleResponse>(
          `/api/admin/articles/${selectedArticle.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
      }

      return apiRequest<ArticleResponse>(
        "/api/admin/articles",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-articles"],
      });

      toast.success(
        selectedArticle
          ? "Vijest je ažurirana."
          : "Vijest je izrađena.",
      );

      setFormOpen(false);
      setSelectedArticle(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Spremanje vijesti nije uspjelo.",
      );
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (article: CmsArticle) =>
      apiRequest<{
        success: boolean;
        article: CmsArticle;
      }>(
        `/api/admin/articles/${article.id}/archive`,
        {
          method: "POST",
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-articles"],
      });

      toast.success("Vijest je arhivirana.");
      setArchiveArticle(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Arhiviranje vijesti nije uspjelo.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (article: CmsArticle) =>
      apiRequest<{
        success: boolean;
      }>(
        `/api/admin/articles/${article.id}/permanent`,
        {
          method: "DELETE",
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-articles"],
      });

      toast.success("Vijest je trajno izbrisana.");
      setDeleteArticle(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Brisanje vijesti nije uspjelo.",
      );
    },
  });

  const filteredArticles = useMemo(() => {
    const articles =
      articlesQuery.data?.articles ?? [];

    const normalizedSearch =
      search.trim().toLocaleLowerCase("hr");

    return articles.filter((article) => {
      const matchesStatus =
        statusFilter === "all" ||
        article.status === statusFilter;

      const author = [
        article.authorFirstName,
        article.authorLastName,
      ]
        .filter(Boolean)
        .join(" ");

      const matchesSearch =
        !normalizedSearch ||
        article.title
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch) ||
        article.slug
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch) ||
        author
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [
    articlesQuery.data,
    search,
    statusFilter,
  ]);

  function openCreateForm() {
    setSelectedArticle(null);
    setFormOpen(true);
  }

  function openEditForm(
    article: CmsArticle,
  ) {
    setSelectedArticle(article);
    setFormOpen(true);
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(
      "hr-HR",
      {
        dateStyle: "medium",
        timeStyle: "short",
      },
    ).format(new Date(value));
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border bg-white p-7 shadow-sm sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Newspaper className="h-7 w-7" />
            </div>

            <h2 className="mt-6 text-3xl font-extrabold">
              Novosti
            </h2>

            <p className="mt-3 text-lg leading-8 text-muted-foreground">
              Pregled, izrada i uređivanje objava udruge.
            </p>
          </div>

          <Button
            onClick={openCreateForm}
            className="sm:self-end"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova vijest
          </Button>
        </div>
      </section>

      <section className="rounded-[2rem] border bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Pretraži po naslovu, URL oznaci ili autoru"
              className="pl-9"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(
                value as StatusFilter,
              )
            }
          >
            <SelectTrigger className="w-full lg:w-52">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                Svi statusi
              </SelectItem>
              <SelectItem value="draft">
                Skice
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

        {articlesQuery.isLoading && (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {articlesQuery.isError && (
          <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
            <p className="font-semibold text-destructive">
              Učitavanje novosti nije uspjelo.
            </p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={() =>
                void articlesQuery.refetch()
              }
            >
              Pokušaj ponovno
            </Button>
          </div>
        )}

        {articlesQuery.isSuccess && (
          <div className="mt-6 overflow-hidden rounded-2xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Naslov</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Autor</TableHead>
                  <TableHead>Ažurirano</TableHead>
                  <TableHead className="text-right">
                    Radnje
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredArticles.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-40 text-center text-muted-foreground"
                    >
                      Nema pronađenih vijesti.
                    </TableCell>
                  </TableRow>
                )}

                {filteredArticles.map(
                  (article) => {
                    const author = [
                      article.authorFirstName,
                      article.authorLastName,
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <TableRow key={article.id}>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(article)
                            }
                            className="text-left"
                          >
                            <span className="block font-semibold hover:underline">
                              {article.title}
                            </span>

                            <span className="mt-1 block text-sm text-muted-foreground">
                              /novosti/{article.slug}
                            </span>
                          </button>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant={
                              article.status ===
                              "published"
                                ? "default"
                                : article.status ===
                                    "archived"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {
                              statusLabels[
                                article.status
                              ]
                            }
                          </Badge>
                        </TableCell>

                        <TableCell>
                          {author || "—"}
                        </TableCell>

                        <TableCell>
                          {formatDate(
                            article.updatedAt,
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                openEditForm(article)
                              }
                              aria-label="Uredi vijest"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>

                            {article.status !==
                              "archived" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setArchiveArticle(
                                    article,
                                  )
                                }
                                aria-label="Arhiviraj vijest"
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                            )}

                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                setDeleteArticle(article)
                              }
                              aria-label="Trajno izbriši vijest"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  },
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <ArticleForm
        open={formOpen}
        article={selectedArticle}
        saving={saveMutation.isPending}
        onOpenChange={(open) => {
          setFormOpen(open);

          if (!open) {
            setSelectedArticle(null);
          }
        }}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values);
        }}
      />

      <AlertDialog
        open={Boolean(archiveArticle)}
        onOpenChange={(open) => {
          if (!open) {
            setArchiveArticle(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Arhivirati vijest?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Vijest više neće biti aktivna u CMS-u,
              ali će ostati sačuvana u arhivi.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={
                archiveMutation.isPending
              }
            >
              Odustani
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                if (archiveArticle) {
                  archiveMutation.mutate(
                    archiveArticle,
                  );
                }
              }}
              disabled={
                archiveMutation.isPending
              }
            >
              {archiveMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}

              Arhiviraj
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deleteArticle)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteArticle(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Trajno izbrisati vijest?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Ova radnja trajno uklanja vijest iz baze
              podataka. Ovu radnju nije moguće poništiti.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleteMutation.isPending}
            >
              Odustani
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                if (deleteArticle) {
                  deleteMutation.mutate(deleteArticle);
                }
              }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}

              Trajno izbriši
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
