import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  UserRound,
  Users,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "../api";
import { useCmsAuth } from "../AuthContext";
import type { PermissionKey } from "../types";

type ManagedRole =
  | "superadmin"
  | "admin"
  | "editor"
  | "workshop_leader";

type ManagedUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: ManagedRole;
  isActive: boolean;
  passwordRequired: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  permissions: PermissionKey[];
};

type UsersResponse = {
  users: ManagedUser[];
  availablePermissions: PermissionKey[];
};

type UserResponse = {
  user: ManagedUser;
};

type EditableRole = Exclude<ManagedRole, "superadmin">;

type ModuleKey = "articles" | "events" | "media";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: EditableRole;
  isActive: boolean;
  modules: Record<ModuleKey, boolean>;
};

const moduleDefinitions: Array<{
  key: ModuleKey;
  label: string;
  description: string;
  permissions: PermissionKey[];
}> = [
  {
    key: "articles",
    label: "Novosti",
    description: "Pregled, izrada, uređivanje, objava i arhiviranje novosti.",
    permissions: [
      "articles.view",
      "articles.create",
      "articles.edit",
      "articles.publish",
      "articles.archive",
    ],
  },
  {
    key: "events",
    label: "Radionice",
    description: "Pregled, izrada, uređivanje, objava i arhiviranje radionica.",
    permissions: [
      "events.view",
      "events.create",
      "events.edit",
      "events.publish",
      "events.archive",
    ],
  },
  {
    key: "media",
    label: "Mediji",
    description: "Pregled, prijenos, uređivanje i arhiviranje datoteka.",
    permissions: [
      "media.view",
      "media.upload",
      "media.edit",
      "media.archive",
    ],
  },
];

const emptyForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "editor",
  isActive: true,
  modules: {
    articles: true,
    events: false,
    media: true,
  },
};

function formatDate(value: string | null) {
  if (!value) return "Nikad";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("hr-HR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function roleLabel(role: ManagedRole) {
  switch (role) {
    case "superadmin":
      return "Superadministrator";
    case "admin":
      return "Administrator";
    case "editor":
      return "Urednik";
    case "workshop_leader":
      return "Voditelj radionica";
  }
}

function roleClasses(role: ManagedRole) {
  switch (role) {
    case "superadmin":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "admin":
      return "border-blue-200 bg-blue-50 text-blue-800";
    case "workshop_leader":
      return "border-violet-200 bg-violet-50 text-violet-800";
    case "editor":
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function moduleStateFromPermissions(
  permissions: PermissionKey[],
): Record<ModuleKey, boolean> {
  return {
    articles: permissions.some((permission) =>
      permission.startsWith("articles."),
    ),
    events: permissions.some((permission) =>
      permission.startsWith("events."),
    ),
    media: permissions.some((permission) =>
      permission.startsWith("media."),
    ),
  };
}

function permissionsFromModules(
  modules: Record<ModuleKey, boolean>,
): PermissionKey[] {
  return moduleDefinitions.flatMap((module) =>
    modules[module.key] ? module.permissions : [],
  );
}

export default function CmsUsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useCmsAuth();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const usersQuery = useQuery({
    queryKey: ["cms-users"],
    queryFn: () =>
      apiRequest<UsersResponse>("/api/admin/users"),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        role: form.role,
        permissions:
          form.role === "admin"
            ? []
            : permissionsFromModules(form.modules),
        ...(form.password.trim()
          ? { password: form.password }
          : {}),
        ...(editingUser
          ? { isActive: form.isActive }
          : {}),
      };

      if (editingUser) {
        return apiRequest<UserResponse>(
          `/api/admin/users/${editingUser.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
      }

      return apiRequest<UserResponse>("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      toast.success(
        editingUser
          ? "Korisnički račun je spremljen."
          : "Korisnički račun je izrađen.",
      );
      closeDialog();
      queryClient.invalidateQueries({
        queryKey: ["cms-users"],
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Spremanje korisnika nije uspjelo.",
      );
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({
      user,
      isActive,
    }: {
      user: ManagedUser;
      isActive: boolean;
    }) =>
      apiRequest<UserResponse>(
        `/api/admin/users/${user.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive }),
        },
      ),
    onSuccess: (_, variables) => {
      toast.success(
        variables.isActive
          ? "Korisnički račun je aktiviran."
          : "Korisnički račun je deaktiviran.",
      );
      queryClient.invalidateQueries({
        queryKey: ["cms-users"],
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Promjena statusa nije uspjela.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (user: ManagedUser) =>
      apiRequest<{ success: boolean }>(`/api/admin/users/${user.id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Korisnički račun je trajno uklonjen.");
      queryClient.invalidateQueries({ queryKey: ["cms-users"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Brisanje korisnika nije uspjelo."),
  });

  const users = usersQuery.data?.users ?? [];

  const filteredUsers = useMemo(() => {
    const normalized = search.trim().toLowerCase();

    if (!normalized) return users;

    return users.filter((user) =>
      [
        user.firstName,
        user.lastName,
        user.email,
        roleLabel(user.role),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [search, users]);

  function openCreate() {
    setEditingUser(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(user: ManagedUser) {
    setEditingUser(user);
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: "",
      role:
        user.role === "superadmin"
          ? "admin"
          : user.role,
      isActive: user.isActive,
      modules: moduleStateFromPermissions(
        user.permissions,
      ),
    });
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
  }

  function canManage(user: ManagedUser) {
    if (!currentUser) return false;
    return user.role !== "superadmin";
  }

  function submitForm(event: React.FormEvent) {
    event.preventDefault();

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim()
    ) {
      toast.error("Ispunite ime, prezime i e-mail.");
      return;
    }

    if (!editingUser && form.password.length < 10) {
      toast.error(
        "Početna lozinka mora imati najmanje 10 znakova.",
      );
      return;
    }

    if (
      editingUser &&
      form.password &&
      form.password.length < 10
    ) {
      toast.error(
        "Nova lozinka mora imati najmanje 10 znakova.",
      );
      return;
    }

    saveMutation.mutate();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Users className="h-7 w-7" />
            </div>

            <h1 className="mt-5 text-3xl font-extrabold">
              Korisnici
            </h1>

            <p className="mt-2 max-w-2xl text-muted-foreground">
              Upravljajte CMS računima, ulogama i pristupom
              pojedinim modulima.
            </p>
          </div>

          <Button
            type="button"
            onClick={openCreate}
            className="h-12 rounded-2xl px-5"
          >
            <Plus className="mr-2 h-5 w-5" />
            Novi korisnik
          </Button>
        </div>
      </section>

      <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Pretraži po imenu, e-mailu ili ulozi..."
            className="h-12 rounded-2xl pl-12"
          />
        </div>

        {usersQuery.isLoading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : usersQuery.isError ? (
          <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-destructive">
            Korisnike nije moguće učitati.
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            Nema korisnika koji odgovaraju pretrazi.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredUsers.map((user) => {
              const manageable = canManage(user);

              return (
                <article
                  key={user.id}
                  className="rounded-3xl border p-5 transition hover:shadow-sm"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                        {user.role === "superadmin" ? (
                          <ShieldCheck className="h-6 w-6" />
                        ) : user.role === "admin" ? (
                          <Shield className="h-6 w-6" />
                        ) : (
                          <UserRound className="h-6 w-6" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-extrabold">
                            {user.firstName} {user.lastName}
                          </h2>

                          <span
                            className={[
                              "rounded-full border px-3 py-1 text-xs font-bold",
                              roleClasses(user.role),
                            ].join(" ")}
                          >
                            {roleLabel(user.role)}
                          </span>

                          <span
                            className={[
                              "rounded-full border px-3 py-1 text-xs font-bold",
                              user.isActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-red-200 bg-red-50 text-red-800",
                            ].join(" ")}
                          >
                            {user.isActive
                              ? "Aktivan"
                              : "Neaktivan"}
                          </span>

                          {user.passwordRequired ? (
                            <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800">
                              Promjena lozinke potrebna
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {user.email}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {user.role === "admin" ||
                          user.role === "superadmin" ? (
                            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                              Pristup svim modulima
                            </span>
                          ) : (
                            moduleDefinitions.map((module) =>
                              user.permissions.some((permission) =>
                                permission.startsWith(
                                  `${module.key}.`,
                                ),
                              ) ? (
                                <span
                                  key={module.key}
                                  className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                                >
                                  {module.label}
                                </span>
                              ) : null,
                            )
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid shrink-0 gap-1 text-sm text-muted-foreground sm:grid-cols-2 xl:min-w-[360px]">
                      <p>
                        <strong className="text-foreground">
                          Zadnja prijava:
                        </strong>{" "}
                        {formatDate(user.lastLoginAt)}
                      </p>
                      <p>
                        <strong className="text-foreground">
                          Izrađen:
                        </strong>{" "}
                        {formatDate(user.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!manageable}
                        onClick={() => openEdit(user)}
                        className="rounded-xl"
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Uredi
                      </Button>

                      <Button
                        type="button"
                        variant={
                          user.isActive
                            ? "outline"
                            : "default"
                        }
                        disabled={
                          !manageable ||
                          toggleActiveMutation.isPending
                        }
                        onClick={() => {
                          const action = user.isActive
                            ? "deaktivirati"
                            : "aktivirati";

                          if (
                            window.confirm(
                              `Želite li ${action} korisnika ${user.firstName} ${user.lastName}?`,
                            )
                          ) {
                            toggleActiveMutation.mutate({
                              user,
                              isActive: !user.isActive,
                            });
                          }
                        }}
                        className="rounded-xl"
                      >
                        {user.isActive
                          ? "Deaktiviraj"
                          : "Aktiviraj"}
                      </Button>

                      {currentUser?.id !== user.id ? (
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={!manageable || deleteMutation.isPending}
                          onClick={() => {
                            if (window.confirm(`Trajno ukloniti korisnika ${user.firstName} ${user.lastName}? Ova radnja se ne može poništiti.`)) {
                              deleteMutation.mutate(user);
                            }
                          }}
                          className="rounded-xl"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Ukloni
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {dialogOpen ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-3xl rounded-[2rem] bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b p-6 sm:p-8">
                <div>
                  <h2 className="text-2xl font-extrabold">
                    {editingUser
                      ? "Uredi korisnika"
                      : "Novi korisnik"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {editingUser
                      ? "Promijenite podatke, ulogu, pristup ili lozinku."
                      : "Izradite novi račun i odredite njegov pristup CMS-u."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDialog}
                  className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
                  aria-label="Zatvori"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={submitForm}
                className="space-y-7 p-6 sm:p-8"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-bold">
                      Ime
                    </label>
                    <Input
                      value={form.firstName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          firstName: event.target.value,
                        }))
                      }
                      className="h-12 rounded-2xl"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold">
                      Prezime
                    </label>
                    <Input
                      value={form.lastName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          lastName: event.target.value,
                        }))
                      }
                      className="h-12 rounded-2xl"
                      required
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-bold">
                      E-mail
                    </label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      className="h-12 rounded-2xl"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold">
                      Uloga
                    </label>
                    <select
                      value={form.role}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          role: event.target
                            .value as EditableRole,
                        }))
                      }
                      className="h-12 w-full rounded-2xl border bg-background px-4 text-sm"
                    >
                      <option value="admin">
                        Administrator
                      </option>
                      <option value="editor">
                        Urednik
                      </option>
                      <option value="workshop_leader">
                        Voditelj radionica
                      </option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold">
                      {editingUser
                        ? "Nova lozinka"
                        : "Početna lozinka"}
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="password"
                        value={form.password}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            password: event.target.value,
                          }))
                        }
                        placeholder={
                          editingUser
                            ? "Ostavite prazno bez promjene"
                            : "Najmanje 10 znakova"
                        }
                        className="h-12 rounded-2xl pl-12"
                        required={!editingUser}
                      />
                    </div>
                  </div>
                </div>

                {form.role !== "admin" ? (
                  <div>
                    <h3 className="font-extrabold">
                      Pristup modulima
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Odaberite područja CMS-a kojima korisnik
                      smije pristupiti.
                    </p>

                    <div className="mt-4 grid gap-4">
                      {moduleDefinitions.map((module) => {
                        const checked =
                          form.modules[module.key];

                        return (
                          <label
                            key={module.key}
                            className={[
                              "flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition",
                              checked
                                ? "border-primary bg-primary/5"
                                : "hover:bg-muted/50",
                            ].join(" ")}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  modules: {
                                    ...current.modules,
                                    [module.key]:
                                      event.target.checked,
                                  },
                                }))
                              }
                              className="sr-only"
                            />

                            <span
                              className={[
                                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border",
                                checked
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "bg-white",
                              ].join(" ")}
                            >
                              {checked ? (
                                <Check className="h-4 w-4" />
                              ) : null}
                            </span>

                            <span>
                              <span className="block font-bold">
                                {module.label}
                              </span>
                              <span className="mt-1 block text-sm text-muted-foreground">
                                {module.description}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    Administratori automatski imaju pristup
                    svim CMS modulima.
                  </div>
                )}

                {editingUser ? (
                  <label className="flex items-center justify-between gap-4 rounded-2xl border p-4">
                    <span>
                      <span className="block font-bold">
                        Aktivan račun
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        Deaktivacijom se korisnik odmah odjavljuje
                        i više se ne može prijaviti.
                      </span>
                    </span>

                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          isActive: event.target.checked,
                        }))
                      }
                      className="h-5 w-5"
                    />
                  </label>
                ) : null}

                <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeDialog}
                    className="h-12 rounded-2xl px-5"
                  >
                    Odustani
                  </Button>

                  <Button
                    type="submit"
                    disabled={saveMutation.isPending}
                    className="h-12 rounded-2xl px-5"
                  >
                    {saveMutation.isPending ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : null}
                    Spremi
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
