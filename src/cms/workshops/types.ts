export type EventStatus =
  | "draft"
  | "published"
  | "archived";

export type FeaturedMedia = {
  id: string;
  originalName: string | null;
  storedName: string;
  mimeType: string | null;
  altText: string | null;
  caption: string | null;
  url: string;
};

export type CmsWorkshop = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown[];
  eventType?: string;
  status: EventStatus;
  featuredMediaId: string | null;
  featuredMedia: FeaturedMedia | null;
  startsAt: string | null;
  endsAt: string | null;
  timezone: string;
  locationType:
    | "physical"
    | "online"
    | "hybrid"
    | "unspecified";
  locationName: string | null;
  locationAddress: string | null;
  onlineUrl: string | null;
  schedule: unknown[];
  registration: Record<string, unknown>;
  presentation: Record<string, unknown>;
  metadata: Record<string, unknown>;
  seoTitle: string | null;
  seoDescription: string | null;
  authorId: string;
  authorFirstName: string | null;
  authorLastName: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WorkshopFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: EventStatus;
  featuredMediaId: string | null;

  startsAt: string;
  endsAt: string;

  locationType: CmsWorkshop["locationType"];
  locationName: string;
  locationAddress: string;
  onlineUrl: string;

  leader: string;
  leaderBio: string;
  leaderImageUrl: string;

  goal: string;
  yearlyPlanText: string;

  category: string;

  days: string;
  time: string;
  dynamics: string;
  duration: string;
  scheduleText: string;
  mapLabel: string;

  registrationEnabled: boolean;
  registrationLabel: string;
  registrationUrl: string;
  capacity: string;
  registrationDeadline: string;

  seoTitle: string;
  seoDescription: string;

  metadataBase: Record<string, unknown>;
  presentationBase: Record<string, unknown>;
};

export const emptyWorkshopForm: WorkshopFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "published",
  featuredMediaId: null,

  startsAt: "",
  endsAt: "",

  locationType: "physical",
  locationName: "",
  locationAddress: "",
  onlineUrl: "",

  leader: "",
  leaderBio: "",
  leaderImageUrl: "",

  goal: "",
  yearlyPlanText: "",

  category: "redovne",

  days: "",
  time: "",
  dynamics: "",
  duration: "",
  scheduleText: "",
  mapLabel: "",

  registrationEnabled: true,
  registrationLabel: "Prijavi se",
  registrationUrl: "",
  capacity: "",
  registrationDeadline: "",

  seoTitle: "",
  seoDescription: "",

  metadataBase: {},
  presentationBase: {},
};

const str = (value: unknown) =>
  typeof value === "string" ? value : "";

const bool = (
  value: unknown,
  fallback = false,
) =>
  typeof value === "boolean"
    ? value
    : fallback;

const localDate = (value: string | null) =>
  value
    ? new Date(value).toISOString().slice(0, 16)
    : "";

function cleanScheduleText(
  raw: string,
  values: {
    dynamics: string;
    days: string;
    time: string;
    duration: string;
    locationName: string;
    locationAddress: string;
    mapLabel: string;
    leader: string;
  },
): string {
  if (!raw.trim()) {
    return "";
  }

  const structured = new Set(
    [
      ["Dinamika", values.dynamics],
      ["Dan", values.days],
      ["Vrijeme", values.time],
      ["Trajanje", values.duration],
      ["Mjesto", values.locationName],
      ["Adresa", values.locationAddress],
      ["Lokacija", values.mapLabel],
      ["Voditelj", values.leader],
      ["Voditeljica", values.leader],
    ]
      .filter(([, value]) => value.trim())
      .map(
        ([label, value]) =>
          `${label}: ${value}`.trim(),
      ),
  );

  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !structured.has(line),
    )
    .join("\n")
    .trim();
}

export function workshopToForm(
  workshop: CmsWorkshop,
): WorkshopFormValues {
  const first = Array.isArray(workshop.content)
    ? workshop.content[0]
    : null;

  const metadata =
    workshop.metadata ?? {};

  const registration =
    workshop.registration ?? {};

  const presentation =
    workshop.presentation ?? {};

  const leader = str(metadata.leader);
  const dynamics = str(metadata.dynamics);
  const days = str(metadata.days);
  const time = str(metadata.time);
  const duration = str(metadata.duration);
  const mapLabel = str(metadata.mapLabel);

  const rawScheduleText =
    str(metadata.scheduleText);

  return {
    title: workshop.title,
    slug: workshop.slug,
    excerpt: workshop.excerpt ?? "",

    content:
      str(presentation.generalGoal) ||
      (first &&
      typeof first === "object" &&
      "text" in first
        ? str(
            (
              first as {
                text?: unknown;
              }
            ).text,
          )
        : ""),

    status: workshop.status,

    featuredMediaId:
      workshop.featuredMediaId,

    startsAt: localDate(
      workshop.startsAt,
    ),

    endsAt: localDate(
      workshop.endsAt,
    ),

    locationType:
      workshop.locationType ??
      "physical",

    locationName:
      workshop.locationName ?? "",

    locationAddress:
      workshop.locationAddress ?? "",

    onlineUrl:
      workshop.onlineUrl ?? "",

    leader,

    leaderBio:
      str(presentation.leaderBio),

    leaderImageUrl:
      str(metadata.leaderImageUrl),

    goal:
      str(presentation.outcome) ||
      str(metadata.goal),

    yearlyPlanText:
      str(presentation.yearlyPlanText),

    category:
      str(metadata.category) ||
      "redovne",

    days,
    time,
    dynamics,
    duration,

    scheduleText: cleanScheduleText(
      rawScheduleText,
      {
        dynamics,
        days,
        time,
        duration,
        locationName:
          workshop.locationName ?? "",
        locationAddress:
          workshop.locationAddress ?? "",
        mapLabel,
        leader,
      },
    ),

    mapLabel,

    registrationEnabled:
      bool(
        registration.enabled,
        true,
      ),

    registrationLabel:
      str(registration.label) ||
      "Prijavi se",

    registrationUrl:
      str(registration.url),

    capacity:
      str(registration.capacity),

    registrationDeadline:
      str(registration.deadline),

    seoTitle:
      workshop.seoTitle ?? "",

    seoDescription:
      workshop.seoDescription ?? "",

    metadataBase: {
      ...metadata,
    },

    presentationBase: {
      ...presentation,
    },
  };
}

const iso = (value: string) =>
  value
    ? new Date(value).toISOString()
    : null;

export function workshopFormToPayload(
  values: WorkshopFormValues,
) {
  const schedule = [
    values.dynamics.trim()
      ? {
          label: "Dinamika",
          value: values.dynamics.trim(),
        }
      : null,

    values.days.trim()
      ? {
          label: "Dan",
          value: values.days.trim(),
        }
      : null,

    values.time.trim()
      ? {
          label: "Vrijeme",
          value: values.time.trim(),
        }
      : null,

    values.duration.trim()
      ? {
          label: "Trajanje",
          value: values.duration.trim(),
        }
      : null,

    values.scheduleText.trim()
      ? {
          label: "Napomena",
          value:
            values.scheduleText.trim(),
        }
      : null,
  ].filter(Boolean);

  return {
    title: values.title.trim(),
    slug: values.slug.trim(),

    excerpt:
      values.excerpt.trim() ||
      null,

    content:
      values.content.trim()
        ? [
            {
              type: "paragraph",
              text:
                values.content.trim(),
            },
          ]
        : [],

    status: values.status,

    featuredMediaId:
      values.featuredMediaId,

    startsAt:
      iso(values.startsAt),

    endsAt:
      iso(values.endsAt),

    timezone: "Europe/Zagreb",

    locationType:
      values.locationType,

    locationName:
      values.locationName.trim() ||
      null,

    locationAddress:
      values.locationAddress.trim() ||
      null,

    onlineUrl:
      values.onlineUrl.trim() ||
      null,

    schedule,

    registration: {
      enabled:
        values.registrationEnabled,

      label:
        values.registrationLabel.trim() ||
        "Prijavi se",

      url:
        values.registrationUrl.trim(),

      capacity:
        values.capacity.trim(),

      deadline:
        values.registrationDeadline.trim(),
    },

    presentation: {
      ...values.presentationBase,

      leaderBio:
        values.leaderBio.trim(),

      generalGoal:
        values.content.trim(),

      yearlyPlanText:
        values.yearlyPlanText.trim(),

      outcome:
        values.goal.trim(),
    },

    metadata: {
      ...values.metadataBase,

      leader:
        values.leader.trim(),

      leaderImageUrl:
        values.leaderImageUrl.trim(),

      category:
        values.category.trim() ||
        "redovne",

      days:
        values.days.trim(),

      time:
        values.time.trim(),

      dynamics:
        values.dynamics.trim(),

      duration:
        values.duration.trim(),

      scheduleText:
        values.scheduleText.trim(),

      mapLabel:
        values.mapLabel.trim(),
    },

    seoTitle:
      values.seoTitle.trim() ||
      null,

    seoDescription:
      values.seoDescription.trim() ||
      null,

    publishedAt:
      values.status === "published"
        ? new Date().toISOString()
        : null,
  };
}

export function createSlug(
  value: string,
) {
  return value
    .toLocaleLowerCase("hr")
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      "",
    )
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}
