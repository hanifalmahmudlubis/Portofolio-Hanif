import "server-only";
import { ApiError } from "../api/error";
import { CV_LIMITS, compactCvText } from "../cv-config";
import { buildSkillGroups, skillCategories, skillCategory } from "../skills";
import type {
  ImportedCertificate,
  ImportedCv,
  ImportedExperience,
  ImportedProject,
} from "../cv-import";
import { getContentSettings, saveContent } from "./content";
import {
  listCertificates,
  listExperiences,
  listProjects,
  listTechnologies,
  saveCertificate,
  saveExperience,
  saveProject,
  saveTechnology,
} from "./portfolio";

type Action = "create" | "update";
export interface ImportPlan {
  profile: string[];
  skills: { shown: string[]; hidden: string[] } | null;
  experiences: { label: string; action: Action }[];
  projects: { label: string; action: Action }[];
  certificates: { label: string; action: Action }[];
}

// A CV prints links without scheme, "www." or query ("github.com/x"), so compare only host and path.
const sameLink = (value: string) =>
  /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/|$)/i.test(value)
    ? value
        .replace(/^https?:\/\/(www\.)?|^www\./i, "")
        .replace(/[?#].*$|\/+$/g, "")
        .toLowerCase()
    : value;
const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "project";
const fail = (): never => {
  throw new ApiError(400, "Data CV yang diimpor tidak valid.");
};
const str = (value: unknown, max = 600) =>
  typeof value === "string" && value.length <= max ? value.trim() : fail();
const strings = (value: unknown, max = 600) =>
  Array.isArray(value) && value.length <= 60
    ? value.map((item) => str(item, max)).filter(Boolean)
    : fail();
const rows = <T>(value: unknown, map: (row: Record<string, unknown>) => T) =>
  Array.isArray(value) && value.length <= 60
    ? value.map((row) =>
        row && typeof row === "object"
          ? map(row as Record<string, unknown>)
          : fail(),
      )
    : fail();

/** Shape check only; the save* services below validate every field again. */
export function importInput(body: Record<string, unknown>): ImportedCv {
  const cv = body.cv as Record<string, unknown> | undefined;
  if (!cv || typeof cv !== "object") fail();
  const profile = (cv!.profile ?? {}) as Record<string, unknown>;
  return {
    profile: Object.fromEntries(
      Object.entries(profile)
        .filter(([, value]) => value != null)
        .map(([name, value]) => [name, str(value)]),
    ),
    experiences: rows(cv!.experiences, (row) => ({
      company: str(row.company),
      location: str(row.location),
      position: str(row.position),
      employmentType: str(row.employmentType),
      startDate: str(row.startDate),
      endDate: row.endDate == null ? null : str(row.endDate),
      responsibilities: strings(row.responsibilities),
    })),
    projects: rows(cv!.projects, (row) => ({
      title: str(row.title),
      projectType: str(row.projectType),
      technologies: strings(row.technologies, 60),
      highlights: strings(row.highlights),
    })),
    certificates: rows(cv!.certificates, (row) => ({
      title: str(row.title),
      issuer: str(row.issuer),
      issueDate: row.issueDate == null ? null : str(row.issueDate),
      year: str(row.year),
    })),
    skills: rows(cv!.skills, (row) => ({
      category: str(row.category),
      skills: strings(row.skills, 60),
    })),
    softSkills: strings(cv!.softSkills),
    languages: rows(cv!.languages, (row) => ({
      name: str(row.name),
      proficiency: str(row.proficiency),
    })),
  };
}

const points = (items: string[], max: number) =>
  items
    .slice(0, max)
    .map((item) => compactCvText(item, CV_LIMITS.pointCharacters));

/** Skill groups as the CV builder stores them; a skill listed twice keeps its first group. */
export function groupSkills(skills: ImportedCv["skills"]) {
  const seen = new Set<string>();
  return skillCategories
    .map((group) => ({
      ...group,
      skills: skills
        .filter((row) => skillCategory(row.category) === group.key)
        .flatMap((row) => row.skills)
        .filter((name) => !seen.has(key(name)) && seen.add(key(name))),
    }))
    .filter((group) => group.skills.length);
}

/** Matches CV entries to existing records; with apply=false nothing is written. */
export async function importCv(cv: ImportedCv, apply: boolean) {
  const [content, experiences, projects, certificates, technologies] =
    await Promise.all([
      getContentSettings(),
      listExperiences(),
      listProjects(true),
      listCertificates(),
      listTechnologies(),
    ]);
  const findExperience = (row: ImportedExperience) =>
    experiences.find(
      (item) =>
        key(item.company) === key(row.company) ||
        (key(item.company).includes(key(row.company)) &&
          key(row.company).length > 3) ||
        (key(row.company).includes(key(item.company)) &&
          key(item.company).length > 3),
    );
  const findProject = (row: ImportedProject) =>
    projects.find(
      (item) =>
        key(item.title) === key(row.title) || item.slug === slugify(row.title),
    );
  const findCertificate = (row: ImportedCertificate) =>
    certificates.find((item) => key(item.title) === key(row.title));
  const action = (found: unknown): Action => (found ? "update" : "create");

  const profilePatch = Object.fromEntries(
    Object.entries(cv.profile).filter(
      ([name, value]) =>
        value &&
        name in content.profile &&
        sameLink(content.profile[name as keyof typeof content.profile]) !==
          sameLink(value),
    ),
  );
  const skillGroups = groupSkills(cv.skills);
  const shown = skillGroups.flatMap((group) => group.skills);
  const plan: ImportPlan = {
    profile: Object.keys(profilePatch),
    skills: shown.length
      ? {
          shown,
          hidden: technologies
            .filter(
              (item) =>
                item.showInSkills &&
                !shown.some((name) => key(name) === key(item.name)),
            )
            .map((item) => item.name),
        }
      : null,
    experiences: cv.experiences.map((row) => ({
      label: `${row.position} · ${row.company}`,
      action: action(findExperience(row)),
    })),
    projects: cv.projects.map((row) => ({
      label: row.title,
      action: action(findProject(row)),
    })),
    certificates: cv.certificates.map((row) => ({
      label: `${row.title} · ${row.issuer}`,
      action: action(findCertificate(row)),
    })),
  };
  if (!apply) return plan;

  // Technologies first, so saving the skill list below decides their visibility.
  const technologyIds = new Map<string, string>();
  for (const name of new Set(cv.projects.flatMap((row) => row.technologies))) {
    const group = skillGroups.find((item) => item.skills.includes(name));
    const technology = await saveTechnology({
      name,
      category: group?.title ?? "Other technologies",
    });
    technologyIds.set(name, technology.id);
  }
  await saveContent({
    ...content,
    profile: { ...content.profile, ...profilePatch },
    softSkills: cv.softSkills.length ? cv.softSkills : content.softSkills,
    languages: cv.languages.length ? cv.languages : content.languages,
    skillGroups: skillGroups.length
      ? skillGroups
      : buildSkillGroups(technologies).filter((group) => group.skills.length),
  });

  for (const row of cv.experiences) {
    const found = findExperience(row);
    const responsibilities = points(
      row.responsibilities,
      CV_LIMITS.experiencePoints,
    );
    await saveExperience(
      {
        company: row.company,
        position: row.position,
        location: row.location,
        startDate: row.startDate,
        endDate: row.endDate ?? "",
        employmentType: row.employmentType,
        responsibilities,
        // The website description is richer than CV bullets; keep it when present.
        description:
          found?.description || responsibilities.join(" ") || row.position,
      },
      found?.id,
    );
  }

  const slugs = new Set(projects.map((item) => item.slug));
  for (const row of cv.projects) {
    const found = findProject(row);
    const highlights = points(row.highlights, CV_LIMITS.projectPoints);
    const ids = [
      ...new Set([
        ...(found?.technologies.map((item) => item.technologyId) ?? []),
        ...row.technologies.map((name) => technologyIds.get(name)!),
      ]),
    ];
    if (found) {
      await saveProject(
        {
          ...found,
          displayOrder: undefined, // keep the position chosen in the admin
          projectType: row.projectType || found.projectType,
          cvHighlights: highlights.length ? highlights : found.cvHighlights,
          technologyIds: ids,
        },
        found.id,
      );
      continue;
    }
    let slug = slugify(row.title);
    for (let n = 2; slugs.has(slug); n++) slug = `${slugify(row.title)}-${n}`;
    slugs.add(slug);
    // Projects tied to a CV experience (e.g. "Internship Project, PTDI") take its year.
    const source = cv.experiences.find((item) =>
      row.projectType
        .split(/[,|]/)
        .some(
          (part) =>
            part.trim().length > 2 && item.company.includes(part.trim()),
        ),
    );
    const tech = row.technologies.join(" ").toLowerCase();
    await saveProject({
      title: row.title,
      slug,
      shortDescription: compactCvText(highlights[0] || row.title, 500),
      fullDescription: highlights.join(" ") || row.title,
      category: /flutter|dart|android|kotlin|swift/.test(tech)
        ? "Mobile Development"
        : /python|catboost|scikit|pandas|tensorflow|pytorch/.test(tech)
          ? "Machine Learning"
          : "Web Development",
      projectType: row.projectType || "Project",
      year: Number((source?.startDate ?? new Date().toISOString()).slice(0, 4)),
      cvHighlights: highlights,
      published: true,
      technologyIds: ids,
    });
  }

  for (const row of cv.certificates) {
    const found = findCertificate(row);
    await saveCertificate(
      {
        title: row.title,
        issuer: row.issuer,
        year: row.year,
        issueDate: row.issueDate ?? "",
        credentialUrl: found?.credentialUrl ?? "",
      },
      found?.id,
    );
  }
  return plan;
}
