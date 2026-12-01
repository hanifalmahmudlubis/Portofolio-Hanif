import { normalizeMonth } from "./dates";
import type { PublicProfile } from "../types/cv";
export const DEFAULT_INTRO_IMAGE = "/profile.jpg";
/** Background-free version of the default portrait, used by the 3D hero. */
export const DEFAULT_INTRO_CUTOUT = "/profile-cutout.png";
export const site = {
  name: "Hanif Al Mahmud Lubis",
  email: "hanifalmahmud2905@gmail.com",
  github: "https://github.com/hanifalmahmudlubis?tab=repositories",
  linkedin: "https://www.linkedin.com/in/hanifalmahmudlubis/",
};
export const initialPublicProfile: PublicProfile = {
  fullName: site.name,
  professionalTitle: "Software Engineering Graduate",
  shortBio:
    "Building practical solutions through web, mobile, and machine learning",
  location: "Medan, Indonesia",
  email: site.email,
  githubUrl: site.github,
  linkedinUrl: site.linkedin,
  educationLine: "A graduate of Politeknik Negeri Medan",
};
export function formatMonth(value: string) {
  const month = normalizeMonth(value);
  return month
    ? new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${month}-01T00:00:00Z`))
    : value;
}
export function toMonthInput(value: string | null) {
  return value ? normalizeMonth(value) || "" : "";
}
