"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import type { journeyData } from "@/data/journey";
import styles from "./JourneySection.module.css";

export function JourneySectionClient({
  headingLine1,
  headingLine2,
  foundingYear,
  milestones,
}: typeof journeyData) {
  const headingId = useId();
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!track.current || !("IntersectionObserver" in window)) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const circles = track.current.querySelectorAll("[data-journey-circle]");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < 0.5) {
          target.setAttribute("data-journey-circle", "waiting");
          continue;
        }
        target.setAttribute("data-journey-circle", "drawing");
        observer.unobserve(target);
      }
    }, { threshold: 0.5 });

    circles.forEach(circle => observer.observe(circle));
    return () => {
      observer.disconnect();
      circles.forEach(circle => circle.setAttribute("data-journey-circle", ""));
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby={headingId} data-site-motion="off">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <h2 id={headingId} className={styles.heading}>
            {headingLine1} <span>{headingLine2}</span>
          </h2>
          <p className={styles.badge}>Building since <strong>{foundingYear}</strong></p>
        </div>

        <p className={styles.scrollHint}>
          Scroll for more <span aria-hidden="true">→</span>
        </p>

        <ol ref={track} className={styles.track} role="list" aria-label="Journey milestones" tabIndex={0}>
          {milestones.map((milestone, index) => (
            <li
              key={milestone.period}
              className={styles.circle}
              data-journey-circle
              style={{ "--journey-step": index } as CSSProperties}
            >
              <svg className={styles.outline} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
                <circle className={styles.outlineStroke} cx="120" cy="120" r="119" pathLength={1} />
                <circle className={styles.hoverArc} cx="120" cy="120" r="119" pathLength={1} />
              </svg>
              <div className={styles.copy}>
                <p className={styles.period}>{milestone.period}</p>
                <h3>{milestone.title}</h3>
                <p>{milestone.text}</p>
              </div>
            </li>
          ))}
        </ol>

      </div>
    </section>
  );
}
