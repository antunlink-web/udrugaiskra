import { useMemo, useState } from "react";
import {
  Archive,
  CalendarDays,
  Loader2,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

import WorkshopForm from "./WorkshopForm";
import {
  workshopFormToPayload,
  type CmsWorkshop,
  type EventStatus,
  type WorkshopFormValues,
} from "./types";

type EventsResponse = {
  events: CmsWorkshop[];
};

type EventResponse = {
  event: CmsWorkshop;
};

type StatusFilter = "all" | EventStatus;

const statusLabels: Record<EventStatus, string> = {
  draft: "Skica",
  published: "Objavljeno",
  archived: "Arhivirano",
};

export default function CmsWorkshopsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedWorkshop, setSelectedWorkshop] =
    useState<CmsWorkshop | null>(null);
  const [archiveWorkshop, setArchiveWorkshop] =
    useState<CmsWorkshop | null>(null);
  const [deleteWorkshop, setDeleteWorkshop] =
    useState<CmsWorkshop | null>(null);

  const workshopsQuery = useQuery({
    queryKey: ["cms-workshops"],
    queryFn: () =>
      apiRequest<EventsResponse>(
        "/api/admin/events?eventType=workshop",
      ),
  });

  const saveMutation = useMutation({
    mutationFn: async (
      values: WorkshopFormValues,
    ) => {
      const payload = {
        ...workshopFormToPayload(values),
        eventType: "workshop",
      };

      if (selectedWorkshop) {
        return apiRequest<EventResponse>(
          `/api/admin/events/${selectedWorkshop.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
      }

      return apiRequest<EventResponse>(
        "/api/admin/events",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-workshops"],
      });

      toast.success(
        selectedWorkshop
          ? "Radionica je ažurirana."
          : "Radionica je izrađena.",
      );

      setFormOpen(false);
      setSelectedWorkshop(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Spremanje radionice nije uspjelo.",
      );
    },
  });

   const archiveMutation = useMutation({
    mutationFn: (workshop: CmsWorkshop) =>
      apiRequest<EventResponse>(
        `/api/admin/events/${workshop.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: "archived",
            eventType: "workshop",
          }),
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-workshops"],
      });

      toast.success("Radionica je arhivirana.");
      setArchiveWorkshop(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Arhiviranje radionice nije uspjelo.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (workshop: CmsWorkshop) =>
      apiRequest<{ success: boolean }>(
        `/api/admin/events/${workshop.id}/permanent`,
        {
          method: "DELETE",
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["cms-workshops"],
      });

      toast.success("Radionica je trajno izbrisana.");
      setDeleteWorkshop(null);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Brisanje radionice nije uspjelo.",
      );
    },
  });

  const filteredWorkshops = useMemo(() => {
    const workshops =
      workshopsQuery.data?.events ?? [];

    const normalizedSearch = search
      .trim()
      .toLocaleLowerCase("hr");

    return workshops.filter((workshop) => {
      const matchesStatus =
        statusFilter === "all" ||
        workshop.status === statusFilter;

      const author = [
        workshop.authorFirstName,
        workshop.authorLastName,
      ]
        .filter(Boolean)
        .join(" ");

      const matchesSearch =
        !normalizedSearch ||
        workshop.title
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch) ||
        workshop.slug
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch) ||
        author
          .toLocaleLowerCase("hr")
          .includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [
    workshopsQuery.data,
    search,
    statusFilter,
  ]);

  function openCreateForm() {
    setSelectedWorkshop(null);
    setFormOpen(true);
  }

  function openEditForm(
    workshop: CmsWorkshop,
  ) {
    setSelectedWorkshop(workshop);
    setFormOpen(true);
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat("hr-HR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border bg-white p-7 shadow-sm sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarDays className="h-7 w-7" />
            </div>

            <h2 className="mt-6 text-3xl font-extrabold">
              Radionice
            </h2>

            <p className="mt-3 text-lg leading-8 text-muted-foreground">
              Pregled, izrada i uređivanje radionica udruge.
            </p>
          </div>

          <Button
            onClick={openCreateForm}
            className="sm:self-end"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova radionica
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

        {workshopsQuery.isLoading && (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {workshopsQuery.isError && (
          <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
            <p className="font-semibold text-destructive">
              Učitavanje radionica nije uspjelo.
            </p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={() =>
                void workshopsQuery.refetch()
              }
            >
              Pokušaj ponovno
            </Button>
          </div>
        )}

        {workshopsQuery.isSuccess && (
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
                {filteredWorkshops.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-40 text-center text-muted-foreground"
                    >
                      Nema pronađenih radionica.
                    </TableCell>
                  </TableRow>
                )}

                {filteredWorkshops.map(
                  (workshop) => {
                    const author = [
                      workshop.authorFirstName,
                      workshop.authorLastName,
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <TableRow key={workshop.id}>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(workshop)
                            }
                            className="text-left"
                          >
                            <span className="block font-semibold hover:underline">
                              {workshop.title}
                            </span>

                            <span className="mt-1 block text-sm text-muted-foreground">
                              /radionice/{workshop.slug}
                            </span>
                          </button>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant={
                              workshop.status ===
                              "published"
                                ? "default"
                                : workshop.status ===
                                    "archived"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {
                              statusLabels[
                                workshop.status
                              ]
                            }
                          </Badge>
                        </TableCell>

                        <TableCell>
                          {author || "—"}
                        </TableCell>

                        <TableCell>
                          {formatDate(
                            workshop.updatedAt,
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                openEditForm(workshop)
                              }
                              aria-label="Uredi radionicu"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>

                            {workshop.status !==
                              "archived" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setArchiveWorkshop(
                                    workshop,
                                  )
                                }
                                aria-label="Arhiviraj radionicu"
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                            )}

                            {workshop.status ===
                              "archived" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setDeleteWorkshop(
                                    workshop,
                                  )
                                }
                                aria-label="Trajno izbriši radionicu"
                                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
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

      <WorkshopForm
        open={formOpen}
        workshop={selectedWorkshop}
        saving={saveMutation.isPending}
        onOpenChange={(open) => {
          setFormOpen(open);

          if (!open) {
            setSelectedWorkshop(null);
          }
        }}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values);
        }}
      />

      <AlertDialog
        open={Boolean(archiveWorkshop)}
        onOpenChange={(open) => {
          if (!open) {
            setArchiveWorkshop(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Arhivirati radionicu?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Radionica više neće biti aktivna, ali će ostati
              sačuvana u arhivi.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={archiveMutation.isPending}
            >
              Odustani
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                if (archiveWorkshop) {
                  archiveMutation.mutate(
                    archiveWorkshop,
                  );
                }
              }}
              disabled={archiveMutation.isPending}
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
        open={Boolean(deleteWorkshop)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteWorkshop(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Trajno izbrisati radionicu?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Radionica će biti trajno izbrisana. Ovu radnju nije
              moguće poništiti.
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
                if (deleteWorkshop) {
                  deleteMutation.mutate(
                    deleteWorkshop,
                  );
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
