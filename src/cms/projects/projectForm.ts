import { createSlug, type CmsWorkshop, type EventStatus } from "@/cms/workshops/types";
import { projectSections } from "@/projects/types";

export type ProjectFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  about: string;
  goal: string;
  plan: string;
  outcome: string;
  schedule: string;
  locationName: string;
  locationAddress: string;
  featuredMediaId: string | null;
  status: EventStatus;
};

export const emptyProject: ProjectFormValues = {
  title: "", slug: "", excerpt: "", about: "", goal: "", plan: "", outcome: "",
  schedule: "", locationName: "", locationAddress: "", featuredMediaId: null, status: "published",
};

export function projectToForm(project: CmsWorkshop): ProjectFormValues {
  const sections = projectSections(project);
  return {
    title: project.title,
    slug: project.slug,
    excerpt: project.excerpt ?? "",
    ...sections,
    locationName: project.locationName ?? "",
    locationAddress: project.locationAddress ?? "",
    featuredMediaId: project.featuredMediaId,
    status: project.status,
  };
}

export function projectPayload(values: ProjectFormValues, existing: CmsWorkshop | null) {
  const current = existing ? projectSections(existing) : null;
  const presentation = { ...(existing?.presentation ?? {}) };
  const metadata = { ...(existing?.metadata ?? {}) };
  if (!existing || "projectAbout" in presentation || values.about.trim() !== current?.about) presentation.projectAbout = values.about.trim();
  if (!existing || "projectGoal" in presentation || values.goal.trim() !== current?.goal) presentation.projectGoal = values.goal.trim();
  presentation.yearlyPlanText = values.plan.trim();
  presentation.outcome = values.outcome.trim();
  if (!existing || "projectSchedule" in metadata || values.schedule.trim() !== current?.schedule) metadata.projectSchedule = values.schedule.trim();

  return {
    ...(!existing ? { eventType: "project" } : {}),
    title: values.title.trim(),
    slug: existing?.slug ?? createSlug(values.title),
    excerpt: values.excerpt.trim() || null,
    ...(!existing || values.status !== existing.status ? { status: values.status } : {}),
    featuredMediaId: values.featuredMediaId,
    locationName: values.locationName.trim() || null,
    locationAddress: values.locationAddress.trim() || null,
    presentation,
    metadata,
  };
}
