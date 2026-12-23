"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/types/project";
import ProjectCard from "./ProjectCard";

const middle = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2;

/** Horizontal project slider: three sharp cards on desktop, one on smaller screens. */
export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; active: number } | null>(null);
  const dragged = useRef(false);
  // Null until measured, so every card stays sharp without JavaScript.
  const [view, setView] = useState<{ active: number; shown: number } | null>(
    null,
  );
  const active = view?.active ?? 0;
  const side = ((view?.shown ?? 1) - 1) / 2;
  const last = projects.length - 1;
  const first = Math.min(side, last);
  const end = Math.max(last - side, first);

  function nearest() {
    const list = track.current!;
    const center = list.scrollLeft + list.clientWidth / 2;
    const distances = [...list.children].map((card) =>
      Math.abs(middle(card as HTMLElement) - center),
    );
    return distances.indexOf(Math.min(...distances));
  }
  function goTo(index: number, behavior: ScrollBehavior = "auto") {
    const list = track.current!;
    const card = list.children[index] as HTMLElement | undefined;
    if (card)
      list.scrollTo({ left: middle(card) - list.clientWidth / 2, behavior });
  }

  useEffect(() => {
    const list = track.current!;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = { active: nearest(), shown: desktop.matches ? 3 : 1 };
        setView((current) =>
          current?.active === next.active && current.shown === next.shown
            ? current
            : next,
        );
      });
    };
    // Back from a project returns to the card that was opened.
    const opened = new URLSearchParams(window.location.search).get("project");
    const index = [...list.children].findIndex(
      (card) => (card as HTMLElement).dataset.slug === opened,
    );
    if (index >= 0) {
      goTo(index, "instant");
      root.current!.scrollIntoView({ block: "center", behavior: "instant" });
    }
    const resize = new ResizeObserver(sync);
    resize.observe(list);
    list.addEventListener("scroll", sync, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      list.removeEventListener("scroll", sync);
    };
  }, []);

  function release(x: number) {
    const start = drag.current;
    drag.current = null;
    if (!start || !dragged.current) return;
    delete track.current!.dataset.dragging;
    const target = nearest();
    const moved = start.x - x;
    goTo(
      target === start.active && Math.abs(moved) > 40
        ? Math.min(Math.max(target + Math.sign(moved), first), end)
        : target,
    );
  }

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label="Project list"
      className="carousel"
    >
      <ul
        ref={track}
        className="carousel-track"
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          dragged.current = false;
          // Touch and trackpads already scroll natively.
          if (event.pointerType === "mouse" && event.button === 0)
            drag.current = {
              x: event.clientX,
              left: event.currentTarget.scrollLeft,
              active: nearest(),
            };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const moved = event.clientX - drag.current.x;
          if (!dragged.current) {
            if (Math.abs(moved) < 6) return;
            dragged.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.dataset.dragging = "";
          }
          event.currentTarget.scrollLeft = drag.current.left - moved;
        }}
        onPointerUp={(event) => release(event.clientX)}
        onPointerCancel={(event) => release(event.clientX)}
        onPointerLeave={() => {
          if (!dragged.current) drag.current = null;
        }}
        onClickCapture={(event) => {
          if (dragged.current) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          const slug = (event.target as HTMLElement).closest("li")?.dataset
            .slug;
          if (slug)
            window.history.replaceState(
              null,
              "",
              `${window.location.pathname}?project=${encodeURIComponent(slug)}`,
            );
        }}
      >
        {projects.map((project, index) => {
          const distance = Math.abs(index - active);
          return (
            <li
              key={project.id}
              data-slug={project.slug}
              data-place={
                !view || distance === 0
                  ? "center"
                  : distance <= side
                    ? "side"
                    : "far"
              }
            >
              <ProjectCard project={project} number={index + 1} />
            </li>
          );
        })}
      </ul>
      {projects.length > (view?.shown ?? 1) && (
        <nav className="carousel-nav" aria-label="Browse projects">
          <button
            type="button"
            className="icon-button"
            aria-label="Previous projects"
            disabled={active <= first}
            onClick={() => goTo(Math.max(active - (view?.shown ?? 1), first))}
          >
            <ArrowLeft size={18} />
          </button>
          <p className="carousel-count" aria-live="polite">
            {side ? `${active - side + 1}–${active + side + 1}` : active + 1} /{" "}
            {projects.length}
          </p>
          <div className="carousel-numbers">
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                aria-label={`Show project ${index + 1}: ${project.title}`}
                aria-current={Math.abs(index - active) <= side || undefined}
                onClick={() => goTo(Math.min(Math.max(index, first), end))}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Next projects"
            disabled={active >= end}
            onClick={() => goTo(Math.min(active + (view?.shown ?? 1), end))}
          >
            <ArrowRight size={18} />
          </button>
        </nav>
      )}
    </div>
  );
}
