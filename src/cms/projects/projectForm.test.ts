import { describe, expect, it } from "vitest";
import type { CmsWorkshop } from "@/cms/workshops/types";
import { projectSections } from "@/projects/types";
import { emptyProject, projectPayload, projectToForm } from "./projectForm";

describe("project migration compatibility", () => {
  const klupko = {
    id: "existing-id", title: "Mjuzikl „Klupko“", slug: "mjuzikl-klupko", excerpt: "Opis projekta",
    eventType: "project", status: "published", featuredMediaId: null,
    content: [{ type: "paragraph", text: "Opći cilj" }],
    presentation: { generalGoal: "Opći cilj", yearlyPlanText: "Plan rada", outcome: "Ishodi", unknownField: "sačuvaj" },
    metadata: { dynamics: "Tjedno", scheduleText: "Po dogovoru", unknownField: "sačuvaj" },
    schedule: [{ label: "Dan", value: "Petak" }],
    locationName: "Split", locationAddress: null,
  } as unknown as CmsWorkshop;

  it("shows existing project content after event type changes", () => {
    expect(projectSections(klupko)).toMatchObject({
      about: "Opis projekta", goal: "Opći cilj", plan: "Plan rada", outcome: "Ishodi", schedule: "Dan: Petak\nPo dogovoru",
    });
  });

  it("preserves the slug and unknown fields without duplicating legacy content on edit", () => {
    const payload = projectPayload({ ...projectToForm(klupko), title: "Novi naslov" }, klupko);
    expect(payload.slug).toBe("mjuzikl-klupko");
    expect(payload).not.toHaveProperty("eventType");
    expect(payload.presentation).toMatchObject({ generalGoal: "Opći cilj", unknownField: "sačuvaj" });
    expect(payload.presentation).not.toHaveProperty("projectAbout");
    expect(payload.presentation).not.toHaveProperty("projectGoal");
    expect(payload.metadata).toMatchObject({ dynamics: "Tjedno", unknownField: "sačuvaj" });
    expect(payload.metadata).toHaveProperty("scheduleText", "Po dogovoru");
    expect(payload.metadata).not.toHaveProperty("projectSchedule");
    expect(payload).not.toHaveProperty("status");
  });

  it("stores changed project sections separately from legacy workshop fields", () => {
    const payload = projectPayload({ ...projectToForm(klupko), goal: "Novi cilj", schedule: "Novi raspored" }, klupko);
    expect(payload.presentation).toMatchObject({ generalGoal: "Opći cilj", projectGoal: "Novi cilj" });
    expect(payload.metadata).toMatchObject({ scheduleText: "Po dogovoru", projectSchedule: "Novi raspored" });
    expect(projectSections({ ...klupko, presentation: payload.presentation, metadata: payload.metadata })).toMatchObject({ goal: "Novi cilj", schedule: "Novi raspored" });
  });

  it("allows project overrides to be cleared without revealing old content", () => {
    const payload = projectPayload({ ...projectToForm(klupko), goal: "", schedule: "" }, klupko);
    expect(projectSections({ ...klupko, presentation: payload.presentation, metadata: payload.metadata })).toMatchObject({ goal: "", schedule: "" });
  });

  it("creates a published project with a generated URL", () => {
    const payload = projectPayload({ ...emptyProject, title: "Inkluzivni projekt" }, null);
    expect(payload).toMatchObject({ eventType: "project", slug: "inkluzivni-projekt", status: "published" });
  });
});
