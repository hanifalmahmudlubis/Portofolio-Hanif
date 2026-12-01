// Parses a CV PDF laid out like the one this site exports (PROFIL, EDUCATION, EXPERIENCE,
// PROJECTS, CERTIFICATIONS, SKILLS) into portfolio content. Pure: no PDF or DB access.
import { normalizeMonth } from "./dates";

export interface PdfTextItem {
  text: string;
  x: number;
  y: number;
}
export interface CvLine {
  text: string;
  x: number;
}
export interface ImportedExperience {
  company: string;
  location: string;
  position: string;
  employmentType: string;
  startDate: string;
  endDate: string | null;
  responsibilities: string[];
}
export interface ImportedProject {
  title: string;
  projectType: string;
  technologies: string[];
  highlights: string[];
}
export interface ImportedCertificate {
  title: string;
  issuer: string;
  issueDate: string | null;
  year: string;
}
export interface ImportedCv {
  profile: {
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    summary?: string;
  };
  experiences: ImportedExperience[];
  projects: ImportedProject[];
  certificates: ImportedCertificate[];
  skills: { category: string; skills: string[] }[];
  softSkills: string[];
  languages: { name: string; proficiency: string }[];
}

/** Joins text items sharing a baseline into lines, top to bottom, page by page. */
export function pdfLines(pages: PdfTextItem[][]): CvLine[] {
  return pages.flatMap((items) => {
    const rows: PdfTextItem[][] = [];
    for (const item of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
      const row = rows.find((r) => Math.abs(r[0].y - item.y) < 2);
      if (row) row.push(item);
      else rows.push([item]);
    }
    return rows.map((row) => {
      row.sort((a, b) => a.x - b.x);
      return {
        x: row[0].x,
        text: row
          .map((item) => item.text.trim())
          .join(" ")
          .replace(/\s+/g, " ")
          .replace(/\s+([:,])/g, "$1"),
      };
    });
  });
}

const sections: [string, RegExp][] = [
  ["profile", /^(PROFIL|PROFILE|SUMMARY|RINGKASAN|TENTANG SAYA)$/],
  ["education", /^(EDUCATION|PENDIDIKAN)$/],
  ["experience", /^(EXPERIENCES?|WORK EXPERIENCE|PENGALAMAN( KERJA)?)$/],
  ["projects", /^(PROJECTS?|PROYEK|PROJEK)$/],
  ["certificates", /^(CERTIFICATIONS?|CERTIFICATES?|SERTIFIKAT|SERTIFIKASI)$/],
  ["skills", /^(SKILLS?|KEAHLIAN|KETERAMPILAN)$/],
];
const month = "[A-Za-z]{3,9}\\.? \\d{4}";
const rangeAtEnd = new RegExp(
  `\\s*(${month})\\s*[-–—]\\s*(${month}|Present|Now|Current|Sekarang)$`,
  "i",
);
const monthAtEnd = new RegExp(`\\s+(${month}|\\d{4})$`);
const bulletMark = /^[•●▪◦·*-]\s*/;
const toMonth = (value: string) => normalizeMonth(value.replace(".", ""));
/** Split on the last separator, e.g. "PT A - B - Bandung" → ["PT A - B", "Bandung"]. */
function splitLast(value: string, separator: RegExp): [string, string] {
  const matches = [...value.matchAll(separator)];
  const last = matches.at(-1);
  if (last?.index === undefined) return [value.trim(), ""];
  return [
    value.slice(0, last.index).trim(),
    value.slice(last.index + last[0].length).trim(),
  ];
}
const list = (value: string) =>
  value
    .split(/,(?![^(]*\))/) // keep "Keycloak SSO (OAuth 2.0, OIDC)" together
    .map((item) => item.trim())
    .filter(Boolean);

interface Block {
  head: string[];
  bullets: string[];
}
/** Groups a section into entries: heading lines followed by bullet lines. */
function blocks(
  lines: CvLine[],
  startsEntry: (line: CvLine, current: Block) => boolean,
) {
  const left = Math.min(...lines.map((line) => line.x));
  const result: Block[] = [];
  let previous: "head" | "bullet" = "head";
  for (const line of lines) {
    const marked = bulletMark.test(line.text);
    const text = line.text.replace(bulletMark, "");
    const indented = marked || line.x > left + 8;
    if (!indented && (!result.length || startsEntry(line, result.at(-1)!))) {
      result.push({ head: [text], bullets: [] });
      previous = "head";
      continue;
    }
    const block = result.at(-1)!;
    if (!indented) block.head.push(text);
    // A wrapped bullet continues until a line ends a sentence.
    else if (
      !marked &&
      previous === "bullet" &&
      block.bullets.length &&
      !/[.!?]$/.test(block.bullets.at(-1)!)
    )
      block.bullets[block.bullets.length - 1] += ` ${text}`;
    else block.bullets.push(text);
    previous = indented ? "bullet" : "head";
  }
  return result;
}

export function parseCv(lines: CvLine[]): ImportedCv {
  const grouped: Record<string, CvLine[]> = { header: [] };
  let current = "header";
  for (const line of lines) {
    const section = sections.find(([, pattern]) =>
      pattern.test(line.text.trim().toUpperCase()),
    );
    // A heading is a short, all-caps line.
    if (section && line.text === line.text.toUpperCase()) {
      current = section[0];
      grouped[current] = [];
    } else if (line.text.trim() && line.text !== "Live demo")
      grouped[current].push(line);
  }
  const cv: ImportedCv = {
    profile: {},
    experiences: [],
    projects: [],
    certificates: [],
    skills: [],
    softSkills: [],
    languages: [],
  };

  const header = grouped.header.map((line) => line.text);
  const all = header.join(" | ");
  cv.profile.email = /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(all)?.[0];
  cv.profile.phone = /\+?\d[\d\s-]{8,}\d/.exec(all)?.[0].trim();
  for (const part of all.split("|").map((p) => p.trim().replace(/\s+/g, ""))) {
    if (!part || part.includes("@") || /^\+?[\d-]+$/.test(part)) continue;
    if (/[a-z0-9-]+\.[a-z]{2,}/i.test(part) && !/\s/.test(part)) {
      const url = /^https?:/i.test(part) ? part : `https://${part}`;
      if (/linkedin\.com/i.test(url)) cv.profile.linkedinUrl = url;
      else if (/github\.com/i.test(url)) cv.profile.githubUrl = url;
      else cv.profile.portfolioUrl = url;
    }
  }
  const location = all
    .split("|")
    .map((p) => p.trim())
    .find(
      (p, index) =>
        index > 0 &&
        /^[A-Za-z][A-Za-z .'-]+,\s*[A-Za-z .'-]+$/.test(p) &&
        !p.includes("."),
    );
  if (location) cv.profile.location = location;
  if (grouped.profile?.length)
    cv.profile.summary = grouped.profile.map((line) => line.text).join(" ");

  for (const { head, bullets } of blocks(grouped.experience ?? [], (line) =>
    rangeAtEnd.test(line.text),
  )) {
    const range = rangeAtEnd.exec(head[0]);
    const start = range && toMonth(range[1]);
    if (!range || !start) continue;
    const [company, location] = splitLast(
      head[0].replace(rangeAtEnd, ""),
      /\s[-–]\s/g,
    );
    const [position, employmentType] = splitLast(
      head.slice(1).join(" "),
      /,\s*/g,
    );
    cv.experiences.push({
      company,
      location,
      position: position || employmentType,
      employmentType: position ? employmentType : "",
      startDate: start,
      endDate: toMonth(range[2]),
      responsibilities: bullets,
    });
  }

  // A project heading is its title, then a "Type | tech, tech" line (just "Type"
  // when it lists no technologies).
  for (const { head, bullets } of blocks(
    grouped.projects ?? [],
    (line, current) =>
      !line.text.includes("|") &&
      (current.bullets.length > 0 || current.head.length > 1),
  )) {
    const meta =
      head.find((line) => line.includes("|")) ??
      (head.length > 1 ? head.at(-1)! : "");
    const title = head
      .filter((line) => line !== meta)
      .join(" ")
      .trim();
    if (!title) continue;
    const [projectType, technologies] = meta
      ? splitLast(meta, /\s\|\s/g)
      : ["", ""];
    cv.projects.push({
      title,
      projectType,
      technologies: list(technologies),
      highlights: bullets,
    });
  }

  for (const line of grouped.certificates ?? []) {
    const date = monthAtEnd.exec(line.text);
    const [title, issuer] = splitLast(
      line.text.replace(monthAtEnd, ""),
      /\s[–—-]\s/g,
    );
    if (!title || !issuer) continue;
    const issueDate = date ? toMonth(date[1]) : null;
    const year = issueDate?.slice(0, 4) ?? date?.[1] ?? "";
    if (/^\d{4}$/.test(year))
      cv.certificates.push({ title, issuer, issueDate, year });
  }

  let mode: "hard" | "languages" = "hard";
  for (const line of grouped.skills ?? []) {
    const text = line.text.replace(bulletMark, "");
    const colon = text.indexOf(":");
    const label = colon < 0 ? text : text.slice(0, colon);
    const value = colon < 0 ? "" : text.slice(colon + 1);
    const name = label.trim().toLowerCase();
    if (/^hard skills?|^technical skills?|^keahlian teknis/.test(name)) {
      mode = "hard";
      continue;
    }
    if (/^soft skills?/.test(name)) {
      cv.softSkills = list(value);
      continue;
    }
    if (/^languages?$|^bahasa$/.test(name)) {
      mode = "languages";
      continue;
    }
    if (!value.trim()) continue;
    if (mode === "languages")
      cv.languages.push({ name: label.trim(), proficiency: value.trim() });
    else cv.skills.push({ category: label.trim(), skills: list(value) });
  }
  return cv;
}
