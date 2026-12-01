import test from "node:test";
import assert from "node:assert/strict";
import { parseCv, pdfLines, type PdfTextItem } from "../src/lib/cv-import";

// Layout mirrors a real exported CV: headings centred, bullets indented
// (glyphs not extracted), wrapped lines, words split into separate items.
const at = (y: number, x: number, text: string): PdfTextItem => ({
  x,
  y,
  text,
});
const page = [
  at(800, 220, "JANE DOE"),
  at(780, 140, "jane@example.test"),
  at(780, 300, "| +62812-0000-0000 | Medan, Sumatera Utara"),
  at(764, 140, "www.linkedin.com/in/jane"),
  at(764, 350, "|"),
  at(764, 356, "https:// github.com/jane"),
  at(748, 250, "https://jane.example.test/"),
  at(720, 270, "PROFIL"),
  at(700, 24, "Engineer building reliable web"),
  at(686, 24, "and mobile products."),
  at(660, 255, "EXPERIENCE"),
  at(640, 28, "Example Corp (EC) - Bandung, Indonesia"),
  at(640, 460, "Sep 2026 - Present"),
  at(625, 28, "Programmer,"),
  at(625, 95, "Internship"),
  at(610, 44, "Built internal apps across mobile and web,"),
  at(598, 44, "working in a GitLab workflow."),
  at(585, 44, "Integrate"),
  at(585, 95, "Keycloak SSO."),
  at(560, 28, "City Office - Medan, Indonesia"),
  at(560, 460, "Jan 2024 - Feb 2024"),
  at(545, 28, "Web Development, Internship"),
  at(530, 44, "Maintained the website."),
  at(500, 260, "PROJECTS"),
  at(480, 28, "AVIORA"),
  at(480, 73, "–"),
  at(480, 82, "HR System"),
  at(
    465,
    28,
    "Internship Project, EC | Flutter, Dart, Keycloak SSO (OAuth 2.0, OIDC)",
  ),
  at(450, 44, "Developed approval workflows."),
  at(430, 28, "Clinic App"),
  at(415, 28, "Academic Project | Flutter"),
  at(400, 44, "Built a clinic app."),
  at(370, 240, "CERTIFICATIONS"),
  at(350, 28, "Cloud Basics"),
  at(350, 184, "–"),
  at(350, 197, "Dicoding Indonesia"),
  at(350, 525, "Mar 2024"),
  at(320, 275, "SKILLS"),
  at(300, 28, "Hard Skills"),
  at(300, 85, ":"),
  at(285, 43, "Programming & Web: PHP, Laravel"),
  at(270, 43, "Tools & DevOps: Git, GitLab (CI/CD)"),
  at(255, 28, "Soft Skills"),
  at(255, 81, ": Teamwork, Leadership"),
  at(240, 28, "Languages"),
  at(240, 86, ":"),
  at(225, 43, "Indonesian: Native"),
];

test("parses a CV PDF layout into portfolio content", () => {
  const cv = parseCv(pdfLines([page]));
  assert.deepEqual(cv.profile, {
    email: "jane@example.test",
    phone: "+62812-0000-0000",
    location: "Medan, Sumatera Utara",
    linkedinUrl: "https://www.linkedin.com/in/jane",
    githubUrl: "https://github.com/jane",
    portfolioUrl: "https://jane.example.test/",
    summary: "Engineer building reliable web and mobile products.",
  });
  assert.deepEqual(cv.experiences[0], {
    company: "Example Corp (EC)",
    location: "Bandung, Indonesia",
    position: "Programmer",
    employmentType: "Internship",
    startDate: "2026-09",
    endDate: null,
    responsibilities: [
      "Built internal apps across mobile and web, working in a GitLab workflow.",
      "Integrate Keycloak SSO.",
    ],
  });
  assert.equal(cv.experiences[1].endDate, "2024-02");
  assert.deepEqual(cv.projects[0], {
    title: "AVIORA – HR System",
    projectType: "Internship Project, EC",
    technologies: ["Flutter", "Dart", "Keycloak SSO (OAuth 2.0, OIDC)"],
    highlights: ["Developed approval workflows."],
  });
  assert.equal(cv.projects[1].title, "Clinic App");
  assert.deepEqual(cv.certificates, [
    {
      title: "Cloud Basics",
      issuer: "Dicoding Indonesia",
      issueDate: "2024-03",
      year: "2024",
    },
  ]);
  assert.deepEqual(cv.skills, [
    { category: "Programming & Web", skills: ["PHP", "Laravel"] },
    { category: "Tools & DevOps", skills: ["Git", "GitLab (CI/CD)"] },
  ]);
  assert.deepEqual(cv.softSkills, ["Teamwork", "Leadership"]);
  assert.deepEqual(cv.languages, [
    { name: "Indonesian", proficiency: "Native" },
  ]);
});

test("reads bullet glyphs and the site's own CV wording", () => {
  const cv = parseCv([
    { x: 250, text: "EXPERIENCES" },
    { x: 28, text: "Acme - Medan Oct 2024 - Now" },
    { x: 28, text: "Engineer, Full-time" },
    { x: 28, text: "• Shipped APIs" },
    { x: 28, text: "• Improved reliability." },
    { x: 28, text: "Live demo" },
  ]);
  assert.deepEqual(cv.experiences[0].responsibilities, [
    "Shipped APIs",
    "Improved reliability.",
  ]);
  assert.equal(cv.experiences[0].endDate, null);
  assert.equal(cv.projects.length, 0);
});

test("a project without technologies keeps its type line", () => {
  const cv = parseCv([
    { x: 250, text: "PROJECTS" },
    { x: 28, text: "Clinic App" },
    { x: 28, text: "Academic Project" },
    { x: 44, text: "Built a clinic app." },
    { x: 28, text: "Portfolio" },
    { x: 28, text: "Personal Project | Next.js" },
  ]);
  assert.deepEqual(
    cv.projects.map(({ title, projectType }) => [title, projectType]),
    [
      ["Clinic App", "Academic Project"],
      ["Portfolio", "Personal Project"],
    ],
  );
});
