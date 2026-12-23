import Link from "next/link";
import type { Project } from "@/types/project";
import { initials, projectCover } from "@/lib/project-cover";
import BrowserFrame from "./BrowserFrame";
export default function ProjectCard({
  project,
  number,
}: {
  project: Project;
  number: number;
}) {
  return (
    <article className="project-card">
      <BrowserFrame
        src={projectCover(project)}
        alt=""
        url={`/projects/${project.slug}`}
        sizes="(max-width: 767px) 80vw, 440px"
        fallback={initials(project.title)}
      />
      <div className="project-card-content">
        <div className="project-meta">
          <span className="project-number" aria-hidden="true">
            {String(number).padStart(2, "0")}
          </span>
          <span className="project-category">{project.category}</span>
          <span className="project-year">{project.year}</span>
        </div>
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`View project: ${project.title}`}
          className="project-title-link"
          title={project.title}
        >
          <h3 className="project-title">{project.title}</h3>
        </Link>
      </div>
    </article>
  );
}
