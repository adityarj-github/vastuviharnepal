"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ActionButton, IconButton } from "@/components/buttons";
import buttonStyles from "@/components/buttons/Buttons.module.css";
import type { ProjectItem } from "@/data/projects";
import { ModelCardImage } from "../models-page/ModelCardImage";
import styles from "./ExploreHomes.module.css";

let hoverPreference: MediaQueryList | undefined;

export function HomeModelFrame({ project, children, radius, amplitude }: {
  project: ProjectItem;
  children: ReactNode;
  radius: number;
  amplitude: number;
}) {
  const bounds = useRef<DOMRect | null>(null);

  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    hoverPreference ??= window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!hoverPreference.matches) return;

    const card = event.currentTarget;
    const rect = bounds.current ??= card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    card.style.setProperty("--model-tilt-x", `${(1 - 2 * y) * amplitude}deg`);
    card.style.setProperty("--model-tilt-y", `${(2 * x - 1) * amplitude}deg`);
    if (!card.hasAttribute("data-model-tilt")) card.setAttribute("data-model-tilt", "");
  }

  function release(event: PointerEvent<HTMLElement>) {
    bounds.current = null;
    event.currentTarget.removeAttribute("data-model-tilt");
  }

  return (
    <figure className={`${styles.tiltedCard} ${styles.modelFrame}`}
      onPointerEnter={tilt} onPointerMove={tilt} onPointerLeave={release} onPointerCancel={release}>
      <Link
        href={`/models/${project.slug}`}
        aria-label={`Explore ${project.name}`}
        prefetch={false}
        className={styles.modelFrameInner}
        style={{ borderRadius: radius }}
      >
        {children}
      </Link>
    </figure>
  );
}

export function ShowcaseArrow({ previous = false }: { previous?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={previous ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
    </svg>
  );
}

export function ModelCardArrow() {
  return (
    <span className={`${buttonStyles.iconBtn} ${styles.modelArrow}`} aria-hidden="true">
      <span className={buttonStyles.iconBtnSvg}>
        <ShowcaseArrow />
      </span>
    </span>
  );
}

export function ExploreHomesShowcase({ projects }: { projects: ProjectItem[] }) {
  const count = projects.length;
  const visibleCount = Math.min(count, 5);
  const middle = Math.floor(visibleCount / 2);
  const [active, setActive] = useState(middle);

  if (!count) return null;

  const wrap = (index: number) => (index + count) % count;
  const current = wrap(active);

  return (
    <div className={styles.showcase}>
      <div className={styles.stage} id="home-model-showcase">
        {Array.from({ length: visibleCount }, (_, index) => {
          const offset = index - middle;
          const depth = Math.abs(offset);
          const project = projects[wrap(current + offset)];
          const label = project.modelTypes[0]?.modelName;

          return (
            <article
              className={styles.showcaseCard}
              key={project.slug}
              data-slot={offset}
              style={{ "--slot": offset, "--scale": 1 - depth * 0.06, "--layer": 3 - depth } as CSSProperties}
            >
              <HomeModelFrame project={project} radius={22} amplitude={6}>
                <div className={styles.showcaseFace}>
                  <ModelCardImage
                    src={project.gallery[0]} alt={project.name}
                    sizes="(max-width: 1900px) 24vw, 448px"
                    className={styles.showcasePhoto} imageClassName={styles.image}
                  />
                  {label && <span className={styles.badge}>{label}</span>}
                  <div className={styles.showcaseDetails}>
                    <div className={styles.cardTitle}>
                      <h3 className={styles.name}>{project.name}</h3>
                      <span className={styles.price}>{project.price ?? "Price on Request"}</span>
                    </div>
                    <ModelCardArrow />
                  </div>
                </div>
              </HomeModelFrame>
            </article>
          );
        })}
      </div>

      <div className={styles.showcaseControls}>
        {count > 1 && (
          <IconButton
            className={styles.showcaseArrow}
            ariaLabel="Previous model"
            aria-controls="home-model-showcase"
            icon={<ShowcaseArrow previous />}
            onClick={() => setActive((index) => wrap(index - 1))}
          />
        )}
        <ActionButton text="Explore Models" href="/models" />
        {count > 1 && (
          <IconButton
            className={styles.showcaseArrow}
            ariaLabel="Next model"
            aria-controls="home-model-showcase"
            icon={<ShowcaseArrow />}
            onClick={() => setActive((index) => wrap(index + 1))}
          />
        )}
      </div>
      <p className="sr-only" aria-live="polite">{projects[current].name}, model {current + 1} of {count}</p>
    </div>
  );
}
