"use client";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/types/project";
import InView from "../ui/InView";
import ProjectCard from "./ProjectCard";

const middle = (card: HTMLElement) => card.offsetLeft + card.offsetWidth / 2;
const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high);

const cardsOf = (list: HTMLElement) => [...list.children] as HTMLElement[];
function nearestCard(list: HTMLElement) {
  const center = list.scrollLeft + list.clientWidth / 2;
  const distances = cardsOf(list).map((card) =>
    Math.abs(middle(card) - center),
  );
  return distances.indexOf(Math.min(...distances));
}
function center(
  list: HTMLElement,
  index: number,
  behavior: ScrollBehavior = "auto",
) {
  const card = cardsOf(list)[clamp(index, 0, list.children.length - 1)];
  if (card)
    list.scrollTo({ left: middle(card) - list.clientWidth / 2, behavior });
}

/**
 * Project slider. Scrolling stays native; each card gets its distance from the
 * center as `--d` (-1 to 1), which the stylesheet turns into size, blur and motion.
 */
export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; active: number } | null>(null);
  const dragged = useRef(false);
  const [active, setActive] = useState(0);

  const cards = () => cardsOf(track.current!);
  const nearest = () => nearestCard(track.current!);
  const goTo = (index: number) => center(track.current!, index);

  useEffect(() => {
    const list = track.current!;
    let frame = 0;
    const paint = () => {
      const middleOfView = list.scrollLeft + list.clientWidth / 2;
      for (const card of cardsOf(list)) {
        const distance = (middle(card) - middleOfView) / card.offsetWidth;
        card.style.setProperty("--d", clamp(distance, -1, 1).toFixed(3));
      }
      setActive(nearestCard(list));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    // Back from a project returns to the card that was opened.
    const slug = new URLSearchParams(window.location.search).get("project");
    const opened = cardsOf(list).findIndex(
      (card) => card.dataset.slug === slug,
    );
    // Desktop opens on the second card, so both sides are filled.
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    center(
      list,
      opened >= 0 ? opened : wide && projects.length > 2 ? 1 : 0,
      "instant",
    );
    if (opened >= 0)
      root.current!.scrollIntoView({ block: "center", behavior: "instant" });
    paint();
    const resize = new ResizeObserver(schedule);
    resize.observe(list);
    list.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      list.removeEventListener("scroll", schedule);
    };
  }, [projects]);

  function release(x: number) {
    const start = drag.current;
    drag.current = null;
    if (!start || !dragged.current) return;
    delete track.current!.dataset.dragging;
    const target = nearest();
    const moved = start.x - x;
    goTo(
      target === start.active && Math.abs(moved) > 40
        ? target + Math.sign(moved)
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
      onKeyDown={(event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        const card = step && cards()[active + step];
        if (!card) return;
        event.preventDefault();
        card.querySelector("a")?.focus({ preventScroll: true });
        goTo(active + step);
      }}
    >
      <InView className="carousel-stage">
        <ul
          ref={track}
          className="carousel-track"
          onDragStart={(event) => event.preventDefault()}
          onFocus={(event) => {
            const card = event.target.closest("li");
            if (card && event.target.matches(":focus-visible"))
              goTo(cards().indexOf(card));
          }}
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
            const card = (event.target as HTMLElement).closest("li");
            const index = card ? cards().indexOf(card) : -1;
            // A side card comes to the center first; keyboard clicks have no detail.
            const beside = index !== active && event.detail > 0;
            if (dragged.current || !card || beside) {
              event.preventDefault();
              event.stopPropagation();
              if (!dragged.current && card) goTo(index);
              return;
            }
            window.history.replaceState(
              null,
              "",
              `${window.location.pathname}?project=${encodeURIComponent(card.dataset.slug!)}`,
            );
          }}
        >
          {projects.map((project, index) => (
            <li
              key={project.id}
              data-slug={project.slug}
              data-active={index === active || undefined}
            >
              <div className="carousel-card">
                <ProjectCard project={project} number={index + 1} />
              </div>
            </li>
          ))}
        </ul>
      </InView>
      <p className="sr-only" aria-live="polite">
        Project {active + 1} of {projects.length}
      </p>
    </div>
  );
}
