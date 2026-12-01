import { test, expect } from "@playwright/test";
import { signInUi } from "./helpers";

test("importing the site's own CV PDF updates records without duplicating them", async ({
  page,
}) => {
  await signInUi(page);
  const created = await page.request.post("/api/experience", {
    data: {
      company: "Round Trip Company",
      position: "Engineer",
      location: "Medan",
      startDate: "2025-01",
      endDate: "2025-06",
      description: "Website description that the import must keep.",
      responsibilities: ["Built the first version."],
    },
  });
  expect(created.ok()).toBeTruthy();
  const before = await (await page.request.get("/api/experience")).json();
  const profileBefore = (await (await page.request.get("/api/admin/cv")).json())
    .profile;
  const pdf = await page.request.get("/api/admin/cv/pdf");
  expect(pdf.ok()).toBeTruthy();

  await page.goto("/admin/import-cv");
  await page.locator('input[type="file"]').setInputFiles({
    name: "cv.pdf",
    mimeType: "application/pdf",
    buffer: await pdf.body(),
  });
  await expect(page.getByText("2. Periksa perubahan")).toBeVisible();
  await expect(page.getByText("Engineer · Round Trip Company")).toBeVisible();
  // Everything in the exported CV already exists on the site.
  await expect(page.getByText("baru", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Terapkan ke website" }).click();
  await expect(page.getByText("Data CV sudah diterapkan")).toBeVisible();

  const after = await (await page.request.get("/api/experience")).json();
  // The PDF prints shortened links; importing must not truncate the stored ones.
  expect(
    (await (await page.request.get("/api/admin/cv")).json()).profile,
  ).toEqual(profileBefore);
  expect(after.length).toBe(before.length);
  const kept = after.find(
    (row: { company: string }) => row.company === "Round Trip Company",
  );
  expect(kept.description).toBe(
    "Website description that the import must keep.",
  );
  await page.request.delete(`/api/experience/${kept.id}`);
});

test("CV import previews, creates, then updates on a second run", async ({
  page,
}) => {
  await signInUi(page);
  const cv = {
    profile: {},
    experiences: [
      {
        company: "Import Test Aerospace (ITA)",
        location: "Bandung, Indonesia",
        position: "Programmer",
        employmentType: "Internship",
        startDate: "2026-09",
        endDate: null,
        responsibilities: ["Integrated Keycloak SSO across portals."],
      },
    ],
    projects: [
      {
        title: "Import Test Portal",
        projectType: "Internship Project, ITA",
        technologies: ["Import Test Tech"],
        highlights: ["Developed an audit follow-up feature."],
      },
    ],
    certificates: [],
    skills: [],
    softSkills: [],
    languages: [],
  };
  const post = (apply: boolean) =>
    page.request.post("/api/admin/cv/import", { data: { cv, apply } });

  const preview = await (await post(false)).json();
  expect(preview.experiences[0].action).toBe("create");
  expect(preview.projects[0].action).toBe("create");
  const portfolio = async () =>
    (await page.request.get("/api/portfolio")).json();
  expect(
    (await portfolio()).projects.some(
      (row: { title: string }) => row.title === "Import Test Portal",
    ),
  ).toBe(false);

  expect((await post(true)).ok()).toBeTruthy();
  const project = (await portfolio()).projects.find(
    (row: { title: string }) => row.title === "Import Test Portal",
  );
  expect(project).toMatchObject({ published: true, year: 2026 });
  expect(
    project.technologies.map(
      (row: { technology: { name: string } }) => row.technology.name,
    ),
  ).toEqual(["Import Test Tech"]);

  const again = await (await post(true)).json();
  expect(again.experiences[0].action).toBe("update");
  expect(again.projects[0].action).toBe("update");
  const experiences = (
    await (await page.request.get("/api/experience")).json()
  ).filter((row: { company: string }) => row.company.startsWith("Import Test"));
  expect(experiences).toHaveLength(1);
  await page.request.delete(`/api/experience/${experiences[0].id}`);
  await page.request.delete(`/api/projects/${project.id}`);
});
