"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { AboutStat } from "@/data/about";
import { StatCounter } from "../StatCounter";
import styles from "./AboutSection.module.css";

const drawings: Record<AboutStat["icon"], ReactNode> = {
  home: (
    <>
      <path pathLength={1} d="M.6 7.5 4.4 3.2 8.2 7.5V21M.6 7.5V21" />
      <path pathLength={1} d="M8.2 7.5 12 3.2l3.8 4.3V21" />
      <path pathLength={1} d="m15.8 7.5 3.8-4.3 3.8 4.3v5.7m0 1.6V21" />
      <path pathLength={1} d="M.45 21h23.1M2.95 21v-5.35h3V21m4.55 0v-5.35h3V21m4.55 0v-5.35h3V21" />
      <path pathLength={1} d="M2.95 9.9h3v3.2h-3zM4.45 9.9v3.2m-1.5-1.6h3" />
      <path pathLength={1} d="M10.5 9.9h3v3.2h-3zM12 9.9v3.2m-1.5-1.6h3" />
      <path pathLength={1} d="M18.05 9.9h3v3.2h-3zM19.55 9.9v3.2m-1.5-1.6h3" />
    </>
  ),
  trust: (
    <>
      <rect pathLength={1} x="7.15" y="1.55" width="11.2" height="2.35" />
      <path pathLength={1} d="M8.15 3.9v18.55m9.2-18.55v10.7m0 4.1v3.75" />
      <path pathLength={1} d="M17.35 7.55h6.2v14.9M.6 22.45h22.95M11.2 22.45v-4.55H14v4.55" />
      <path
        pathLength={1}
        d="M4.3 16.6H3.25a2.45 2.45 0 0 1-1.1-4.64v-.4a2.15 2.15 0 0 1 4.3 0v.4a2.45 2.45 0 0 1-1.1 4.64H4.3m0 5.85V12m0 2.7.75-.75"
      />
      <path pathLength={1} d="M10.25 6.15h5v3.35h-5zM12.75 6.15V9.5m-2.5 1.8h5v3.76h-5zm2.5 0v3.76" />
      <path pathLength={1} d="M19.4 9.4h2.1v11.3h-2.1zM19.4 12.55h2.1m-2.1 3.85h2.1" />
    </>
  ),
  calendar: (
    <>
      <rect pathLength={1} x="2.8" y="5.1" width="18.4" height="16.1" rx="1.4" />
      <path pathLength={1} d="M7.4 2.8v4.4m9.2-4.4v4.4M2.8 9.25h18.4" />
      <path pathLength={1} d="M6.1 12.5h2m2.9 0h2m2.9 0h2M6.1 15.7h2m7.8 0h2M6.1 18.7h2m2.9 0h2" />
      <rect pathLength={1} x="10.7" y="14.45" width="2.6" height="2.5" rx=".35" />
    </>
  ),
  employees: (
    <>
      <circle pathLength={1} cx="12" cy="7.2" r="2.6" />
      <path pathLength={1} d="M7.2 20.5v-2.2a4.8 4.8 0 0 1 9.6 0v2.2M10.4 13.7l1.6 2.1 1.6-2.1M12 15.8v4.7" />
      <circle pathLength={1} cx="5.2" cy="9.6" r="1.9" />
      <path pathLength={1} d="M1.8 20.5v-1.8a3.4 3.4 0 0 1 5.4-2.7" />
      <circle pathLength={1} cx="18.8" cy="9.6" r="1.9" />
      <path pathLength={1} d="M22.2 20.5v-1.8a3.4 3.4 0 0 0-5.4-2.7M1.2 20.5h21.6" />
    </>
  ),
  countries: (
    <>
      <circle pathLength={1} cx="12" cy="12" r="9.5" />
      <ellipse pathLength={1} cx="12" cy="12" rx="4.2" ry="9.5" />
      <path pathLength={1} d="M2.5 12h19M4.2 7.2h15.6M4.2 16.8h15.6M12 2.5v19" />
      <path
        pathLength={1}
        d="M8.5 11.4c-1.2-1.4-1.8-2.3-1.8-3.1a1.8 1.8 0 1 1 3.6 0c0 .8-.6 1.7-1.8 3.1Z"
        fill="var(--color-bg)"
      />
      <path
        pathLength={1}
        d="M15.8 15.2c-1.2-1.4-1.8-2.3-1.8-3.1a1.8 1.8 0 1 1 3.6 0c0 .8-.6 1.7-1.8 3.1Z"
        fill="var(--color-bg)"
      />
      <circle data-about-dot="" cx="8.5" cy="8.3" r=".55" fill="currentColor" stroke="none" />
      <circle data-about-dot="" cx="15.8" cy="12.1" r=".55" fill="currentColor" stroke="none" />
    </>
  ),
};

const strokeWidths: Record<AboutStat["icon"], number> = {
  home: 0.38,
  trust: 0.38,
  calendar: 0.38,
  employees: 0.5,
  countries: 0.45,
};

export function AboutStats({ stats }: { stats: AboutStat[] }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!grid.current || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    const icons = grid.current.querySelectorAll<HTMLElement>(`.${styles.statIcon}`);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < 0.6) continue;
        target.setAttribute("data-about-icon", "drawing");
        observer.unobserve(target);
      }
    }, { threshold: 0.6 });

    for (const icon of icons) {
      if (icon.getBoundingClientRect().top >= window.innerHeight) {
        icon.setAttribute("data-about-icon", "waiting");
      }
      observer.observe(icon);
    }

    return () => {
      observer.disconnect();
      icons.forEach(icon => icon.removeAttribute("data-about-icon"));
    };
  }, []);

  return (
    <div ref={grid} className={styles.statsGrid}>
      {stats.map((stat, index) => (
        <div key={stat.id} className={styles.statCard}>
          <span
            className={styles.statIcon}
            style={{ "--about-icon-delay": `${index * 55}ms` } as CSSProperties}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidths[stat.icon]}
              strokeLinecap="round"
              strokeLinejoin="round"
              focusable="false"
            >
              {drawings[stat.icon]}
            </svg>
          </span>
          <div className={styles.statText}>
            <StatCounter
              target={stat.value}
              suffix={stat.suffix}
              className={styles.statValue}
            />
            <p className={styles.statLabel}>{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
