export type ProjectEvent = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content?: unknown[];
  eventType?: string;
  status: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  featuredMedia?: { url: string; altText?: string | null } | null;
  presentation?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  schedule?: unknown[];
  locationName?: string | null;
  locationAddress?: string | null;
};

export const text = (value: unknown) => typeof value === "string" ? value.trim() : "";

const hasField = (record: Record<string, unknown>, key: string) =>
  Object.prototype.hasOwnProperty.call(record, key);

export function projectSections(event: ProjectEvent) {
  const presentation = event.presentation ?? {};
  const metadata = event.metadata ?? {};
  const first = Array.isArray(event.content) ? event.content[0] : null;
  const contentText = first && typeof first === "object" && "text" in first
    ? text((first as { text?: unknown }).text) : "";
  const generalGoal = text(presentation.generalGoal);
  const schedule = Array.isArray(event.schedule) ? event.schedule
    .filter((item): item is { label: string; value: string } => !!item && typeof item === "object" && "label" in item && "value" in item && typeof item.label === "string" && typeof item.value === "string")
    .map((item) => `${item.label}: ${item.value}`) : [];
  const scheduleNote = text(metadata.scheduleText);
  const legacySchedule = [
    ...schedule,
    ...(scheduleNote && !schedule.some((row) => row.endsWith(scheduleNote)) ? [scheduleNote] : []),
  ].join("\n") || [text(metadata.dynamics), text(metadata.days), text(metadata.time)].filter(Boolean).join(" · ");

  return {
    about: hasField(presentation, "projectAbout") ? text(presentation.projectAbout) : (contentText !== generalGoal ? contentText : "") || text(event.excerpt),
    goal: hasField(presentation, "projectGoal") ? text(presentation.projectGoal) : text(metadata.goal) || generalGoal,
    plan: text(presentation.yearlyPlanText),
    outcome: text(presentation.outcome),
    schedule: hasField(metadata, "projectSchedule") ? text(metadata.projectSchedule) : legacySchedule,
  };
}
