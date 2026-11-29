"use client";

import { StatCounter } from "@/components/home/StatCounter";
import { useEffect, useRef, useState } from "react";
import { qualitySectionData } from "@/data/quality";
import styles from "./QualityOverview.module.css";

const KEY_BENCHMARKS: { value: string; label: string; target?: number; prefix?: string; suffix?: string }[] = [
  { value: "4", target: 4, label: "Quadra-Core Load Areas" },
  { value: "L", label: "L-Shaped Load-Bearing Columns" },
  { value: "RCC", label: "Reinforced Concrete Frames and Shear Walls" },
  { value: "IoT", label: "Connected Site Safety Sensors" },
];

export function QualityOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef} data-site-motion="off"
      className={`${styles.section} ${isVisible ? styles.visible : ""}`}
      aria-labelledby="quality-overview-heading"
    >
      <div className="container">
        {/* Header: Eyebrow + Bold Heading */}
        <div className={`${styles.header} ${styles.revealItem}`}>
          <span className={styles.eyebrow}>
            {qualitySectionData.smallHeading}
          </span>
          <h2 id="quality-overview-heading" className={styles.heading}>
            Structural Design and Site Safety
          </h2>
        </div>

        {/* 2-Column Split: Text (Left) & Stats 2x2 Grid (Right) - Matches About page */}
        <div className={styles.contentSplit}>
          <div
            className={`${styles.paragraphsCol} ${styles.revealItem}`}
            style={{ transitionDelay: "150ms" }}
          >
            <p className={styles.lead}>
              Quadra-Core foundations distribute loads across four central areas. L-shaped columns at key load-bearing points help manage vertical and horizontal forces and make better use of interior space.
            </p>
            <p className={styles.paragraph}>
              Aluminium formwork helps teams cast concrete uniformly. Connected wearables and sensors support site safety, while reinforced concrete frames, shear walls and seismic bands improve stability during earthquakes.
            </p>
          </div>

          {/* Right: Stats 2x2 Grid like About Page */}
          <div className={styles.statsGrid}>
            {KEY_BENCHMARKS.map((item, idx) => (
              <article
                key={idx}
                className={`${styles.statCard} ${styles.revealItem}`}
                style={{ transitionDelay: `${200 + idx * 80}ms` }}
              >
                {item.target === undefined ? (
                  <span className={styles.statValue}>{item.value}</span>
                ) : (
                  <StatCounter target={item.target} prefix={item.prefix} suffix={item.suffix} className={styles.statValue} />
                )}
                <h3 className={styles.statLabel}>{item.label}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
