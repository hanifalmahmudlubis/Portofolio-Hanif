import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import ProjectCarousel from "../projects/ProjectCarousel";
import BarChart from "../charts/BarChart";
import type { Project } from "@/types/project";
import { projectsByCategory, projectsByYear } from "@/lib/insights";

export default function Projects({ projects }: { projects: Project[] }) {
  const technologies = new Set(
    projects.flatMap((project) =>
      project.technologies.map(({ technology }) => technology.name),
    ),
  );
  return (
    <section id="projects" className="section">
      <Container>
        <div className="section-heading-row">
          <SectionHeading index="01" title="Selected projects" />
          <Reveal from="fade">
            <Link href="/projects" className="text-link">
              All projects <ArrowUpRight size={15} />
            </Link>
          </Reveal>
        </div>
        {projects.length ? (
          <ProjectCarousel projects={projects} />
        ) : (
          <div className="empty-state">Projects will be added soon</div>
        )}
        {!!projects.length && (
          <div className="insights">
            <Reveal
              from="up"
              className="panel flex flex-col justify-between gap-10"
            >
              <p className="panel-title">Projects shipped</p>
              <div>
                <p className="panel-number">{projects.length}</p>
                <p className="muted mt-3 text-sm">
                  {technologies.size} technologies ·{" "}
                  {projects.filter((project) => project.featured).length}{" "}
                  featured
                </p>
              </div>
            </Reveal>
            <Reveal from="up" delay={0.08} className="panel">
              <BarChart
                title="By category"
                data={projectsByCategory(projects)}
                unit={["project", "projects"]}
              />
            </Reveal>
            <Reveal from="up" delay={0.16} className="panel">
              <BarChart
                title="By year"
                data={projectsByYear(projects)}
                unit={["project", "projects"]}
              />
            </Reveal>
          </div>
        )}
      </Container>
    </section>
  );
}
