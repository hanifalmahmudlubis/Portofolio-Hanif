import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
        <p className="project-description">{project.shortDescription}</p>
        {!!project.technologies.length && (
          <div className="project-technologies">
            {project.technologies.slice(0, 3).map(({ technology }) => (
              <span key={technology.id} className="tag">
                {technology.name}
              </span>
            ))}
          </div>
        )}
        <div className="project-card-footer">
          <span>{project.projectType}</span>
          <span className="project-open" aria-hidden="true">
            View project <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </article>
  );
}
