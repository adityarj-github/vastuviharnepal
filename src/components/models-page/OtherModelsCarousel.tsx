"use client";

import TiltedCard from "@/components/animation/TiltedCard";

import { motionInterval, motionScrollBehavior } from "@/components/animation/motionPreference";
import { useEffect, useId, useRef, useState, useCallback } from "react";
import { ModelCardImage } from "./ModelCardImage";
import Link from "next/link";
import { projectsList, type ProjectItem } from "@/data/projects";
import styles from "./OtherModelsCarousel.module.css";

interface OtherModelsCarouselProps {
  currentSlug?: string;
  projects?: ProjectItem[];
  citySlug?: string;
  title?: string;
  subtitle?: string;
}

export function OtherModelsCarousel({
  currentSlug,
  projects = projectsList,
  citySlug,
  title = "Other Models to Explore",
  subtitle = "Discover alternative layout plans, duplex bungalows, and customizable spaces across Nepal.",
}: OtherModelsCarouselProps) {
  const headingId = useId();
  const trackId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Filter out the current model if a slug is provided
  const relevantProjects = currentSlug
    ? projects.filter((p) => p.slug !== currentSlug)
    : projects;

  const scrollNext = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const scrollAmount = card ? card.offsetWidth + gap : el.clientWidth;

    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 15) {
      el.scrollTo({ left: 0, behavior: motionScrollBehavior() });
    } else {
      el.scrollBy({ left: scrollAmount, behavior: motionScrollBehavior() });
    }
  }, []);

  const scrollPrev = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const scrollAmount = card ? card.offsetWidth + gap : el.clientWidth;

    if (el.scrollLeft <= 15) {
      el.scrollTo({ left: el.scrollWidth, behavior: motionScrollBehavior() });
    } else {
      el.scrollBy({ left: -scrollAmount, behavior: motionScrollBehavior() });
    }
  }, []);

  // Autoscroll interval
  useEffect(() => {
    if (isPaused || citySlug) return;

    return motionInterval(scrollNext, 3800);
  }, [citySlug, isPaused, scrollNext]);

  return (
    <section
      className={styles.section}
      aria-labelledby={headingId}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          {!citySlug && (
            <div className={styles.eyebrowWrap}>
              <span>Residence Collection</span>
            </div>
          )}
          <h2 id={headingId} className={styles.heading} data-site-reveal={citySlug ? "text" : undefined}>
            {title}
          </h2>
          {subtitle && <p className={styles.subheading} data-site-reveal={citySlug ? "text" : undefined}>{subtitle}</p>}
        </div>

        {/* Carousel Navigation Buttons */}
        <div className={styles.navControls}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={scrollPrev}
            aria-controls={trackId}
            aria-label="Previous model"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className={styles.navBtn}
            onClick={scrollNext}
            aria-controls={trackId}
            aria-label="Next model"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Track */}
      <div className={styles.trackContainer}>
        <div id={trackId} ref={trackRef} className={styles.track}>
          {relevantProjects.map((item) => {
            const modelType = item.modelTypes[0];
            const thumbnail = item.gallery[0] ?? "/simplex/model-simplex-wide.webp";
            const planRows = citySlug ? item.masterplan?.[citySlug] : undefined;
            const plan = planRows?.[0];
            const bedrooms = modelType?.stats.find((stat) => stat.label === "Bedrooms")?.value;
            const badge = plan
              ? [bedrooms && `${bedrooms} BHK`, plan.floors].filter(Boolean).join(" · ")
              : modelType?.modelName ?? "Bungalow";
            let modelDetails = item.price ?? "Pricing on Request";
            if (planRows?.length) {
              const count = planRows.reduce((total, row) => total + row.count, 0);
              const areas = planRows.map((row) => row.builtUpArea);
              const min = Math.min(...areas);
              const max = Math.max(...areas);
              const builtUpArea = min === max
                ? min.toLocaleString("en-US")
                : `${min.toLocaleString("en-US")}–${max.toLocaleString("en-US")}`;
              modelDetails = `${count} planned · ${builtUpArea} sq ft built-up`;
            }

            return (
              <div key={item.slug} className={styles.card}>
                <Link
                  href={`/models/${item.slug}`}
                  className={styles.cardLink}
                >
                  <TiltedCard
                    containerWidth="100%"
                    containerHeight="100%"
                    imageWidth="100%"
                    imageHeight="100%"
                    radius={24}
                    rotateAmplitude={10}
                    scaleOnHover={1.03}
                    glare={0}
                    shadow={0}
                    showTooltip={false}
                    intro={false}
                    className={styles.tiltedCard}
                  >
                    <div className={styles.cardInner}>
                      <div className={styles.cardBody}>
                        <div className={styles.headerRow}>
                          <div className={styles.info}>
                            <h3 className={styles.title}>{item.name}</h3>
                            <span className={styles.price}>
                              {modelDetails}
                            </span>
                          </div>

                          <span className={styles.arrowCircle} aria-hidden="true">
                            <svg
                              viewBox="0 0 24 24"
                              width="16"
                              height="16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M7 17 17 7" />
                              <path d="M7 7h10v10" />
                            </svg>
                          </span>
                        </div>
                      </div>

                      <ModelCardImage
                        src={thumbnail}
                        alt={item.name}
                        sizes="(max-width: 768px) 85vw, 340px"
                        className={styles.imageWrap}
                        imageClassName={styles.image}
                      >
                        <span className={styles.badge}>{badge}</span>
                      </ModelCardImage>
                    </div>
                  </TiltedCard>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
