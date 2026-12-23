"use client";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Project } from "@/types/project";
import ProjectCarousel from "./ProjectCarousel";
export default function ProjectGrid({
  projects,
  searchable = false,
}: {
  projects: Project[];
  searchable?: boolean;
}) {
  const [category, setCategory] = useState("All projects");
  const [query, setQuery] = useState("");
  /** A new filter starts at the first card, not at the last opened project. */
  function forgetOpened() {
    if (window.location.search)
      window.history.replaceState(null, "", window.location.pathname);
  }
  const categories = [
    "All projects",
    ...new Set(projects.map((project) => project.category)),
  ];
  const filtered = useMemo(
    () =>
      projects.filter(
        (project) =>
          (category === "All projects" || project.category === category) &&
          `${project.title} ${project.shortDescription} ${project.technologies.map((item) => item.technology.name).join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [projects, category, query],
  );
  return (
    <div>
      <div className="project-toolbar">
        <div className="project-filters" aria-label="Filter projects">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => {
                setCategory(item);
                forgetOpened();
              }}
              aria-pressed={category === item}
              className="project-filter"
            >
              {item}
            </button>
          ))}
        </div>
        {searchable && (
          <label className="relative min-w-[260px]">
            <Search size={15} className="absolute left-4 top-4 text-mute" />
            <input
              className="input !rounded-full !pl-11"
              aria-label="Search projects"
              placeholder="Search projects or technologies…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                forgetOpened();
              }}
            />
          </label>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {filtered.length} projects found
      </p>
      {filtered.length ? (
        <ProjectCarousel projects={filtered} />
      ) : (
        <div className="empty-state">
          <p>No projects found.</p>
          {(query || category !== "All projects") && (
            <button
              className="mt-4 text-sm font-semibold text-brand underline underline-offset-4"
              onClick={() => {
                setQuery("");
                setCategory("All projects");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
