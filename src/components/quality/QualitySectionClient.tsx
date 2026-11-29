"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { ActionButton } from "@/components/buttons";
import type { QualityTechItem } from "@/data/quality";
import styles from "./QualitySection.module.css";

interface Diagram {
  lines: string[];
  circles?: [number, number, number][];
}

const diagrams: Record<string, Diagram> = {
  "quadra-core": { lines: ["M14 14h24v24H14zM50 14h24v24H50zM14 50h24v24H14zM50 50h24v24H50z", "M44 7v74M7 44h74"] },
  "l-columns": { lines: ["M22 14h18v37h28v17H22z", "M22 14l10-7h18v35h28v17l-10 9M40 51l10-9M68 51l10-9"] },
  "aluminium-formwork": { lines: ["M15 13h58v54H15zM29 13v54m15-54v54m15-54v54M15 30h58M15 49h58", "M10 73h68"] },
  "smart-site-safety": { lines: ["M19 40a25 25 0 0 1 50 0M26 40a18 18 0 0 1 36 0M35 40a9 9 0 0 1 18 0", "M44 42v10m-14 0h28v16H30z"] },
  "seismic-design": { lines: ["M18 15h52v51H18zM18 37h52m-37-22v51m22-51v51", "M7 72h16l7-9 8 13 10-10 7 6h25"] },
  "shear-walls": { lines: ["M21 19h32v49H21zM53 19l12-9v49l-12 9M21 19l12-9h32M31 19v49m12-49v49", "M8 41h11m-5-5 5 5-5 5m54-5h12m-5-5 5 5-5 5"] },
  "moisture-waterproofing": { lines: ["M12 45L44 26l32 19M20 42v26h48V42", "M16 50L44 33l28 17M24 61h40", "M28 12v10m-2.5-2.5L28 22l2.5-2.5M44 9v10m-2.5-2.5L44 19l2.5-2.5M60 12v10m-2.5-2.5L60 22l2.5-2.5"] },
  "material-testing": { lines: ["M16 68h56M22 16h44M22 16v52M66 16v52M26 26h36M26 58h36", "M34 35h18v18H34zM34 35l7-6h18v18l-7 6M52 35l7-6", "M44 9v15m-3.5-3.5L44 24l3.5-3.5M44 74V60m-3.5 3.5L44 60l3.5 3.5"] },
};

function QualityDrawing({ id }: { id: string }) {
  const diagram = diagrams[id];
  if (!diagram) return null;

  return (
    <svg className={styles.drawing} viewBox="0 0 88 80" aria-hidden="true" focusable="false">
      {diagram.lines.map((line) => <path key={line} d={line} pathLength={1} />)}
      {diagram.circles?.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} pathLength={1} />
      ))}
    </svg>
  );
}

interface QualitySectionClientProps {
  smallHeading: string;
  boldDescription: string;
  cta?: { label: string; href: string };
  technologies: QualityTechItem[];
  showInnovations: boolean;
}

export function QualitySectionClient({
  smallHeading, boldDescription, cta, technologies, showInnovations,
}: QualitySectionClientProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.setAttribute("data-shown", "");
        observer.unobserve(target);
      });
    }, { threshold: 0.15 });

    section.setAttribute("data-motion", "");
    section.querySelectorAll("[data-enter]").forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      section.removeAttribute("data-motion");
    };
  }, []);

  return (
    <section ref={sectionRef} data-site-motion="off" className={styles.section} aria-labelledby={headingId}>
      <div className={`container ${styles.frame}`}>
        <div className={styles.intro} data-enter>
          <h2 id={headingId}>{smallHeading}</h2>
          <div className={styles.introCopy}>
            <p>{boldDescription}</p>
            {cta && <ActionButton className={styles.action} text={cta.label} href={cta.href} />}
          </div>
        </div>
        <ul className={styles.grid} role="list">
          {technologies.map((tech, index) => (
            <li className={styles.card} key={tech.id}>
              <div
                className={styles.cardBody}
                data-enter
                style={{ "--quality-delay": `${(index % 4) * 70}ms` } as CSSProperties}
              >
                <QualityDrawing id={tech.id} />
                <h3>{tech.shortTitle}</h3>
                <p>{showInnovations ? tech.summary : tech.shortSummary ?? tech.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
