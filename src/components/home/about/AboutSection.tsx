import { aboutSectionData } from "@/data/about";
import { AboutStats } from "./AboutStats";
import { RevealTextLines } from "./RevealTextLines";
import styles from "./AboutSection.module.css";

export function AboutSection() {
  const { eyebrow, descriptionLines, stats } = aboutSectionData;

  return (
    <section className={styles.section} aria-labelledby="about-heading">
      <div className={`container ${styles.grid}`}>
        {/* Left Column: About */}
        <div className={styles.leftCol}>
          <h2 id="about-heading" className={styles.eyebrow}>
            {eyebrow}
          </h2>
        </div>

        {/* Right Column: Line-by-Line Reveal Description + Stats */}
        <div className={styles.rightCol}>
          <RevealTextLines lines={descriptionLines} />

          <AboutStats stats={stats} />
        </div>
      </div>
    </section>
  );
}