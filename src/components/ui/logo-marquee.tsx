"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import useMeasure from "react-use-measure";
import styles from "./logo-marquee.module.css";

export interface LogoMarqueeItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface LogoMarqueeProps {
  items: LogoMarqueeItem[];
  /** Scrolling speed in pixels per second */
  speed?: number;
  /** Scrolling speed in pixels per second while hovered */
  speedOnHover?: number;
  /** Gap between marquee items in pixels */
  gap?: number;
  /** Accessible label for the marquee region */
  ariaLabel?: string;
  className?: string;
}

const emptySubscribe = () => () => {};

export function LogoMarquee({
  items,
  speed = 46,
  speedOnHover = 16,
  gap = 48,
  ariaLabel = "Amenities Marquee",
  className,
}: LogoMarqueeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loopKey, setLoopKey] = useState(0);
  const hasMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const translation = useMotionValue(0);
  const [measureRef, { width }] = useMeasure();
  const prefersReducedMotion = useReducedMotion();

  const currentSpeed =
    isHovered && speedOnHover !== undefined ? speedOnHover : speed;

  useEffect(() => {
    if (prefersReducedMotion || width <= 0 || currentSpeed <= 0) {
      translation.set(0);
      return;
    }

    // Track renders 2 identical sets separated by `gap`, so one full cycle is half of (width + gap).
    const contentSize = (width + gap) / 2;
    if (contentSize <= 0) return;

    const current = translation.get();
    let controls: ReturnType<typeof animate> | undefined;

    if (isTransitioning) {
      const remainingDistance = Math.abs(-contentSize - current);
      const transitionDuration = remainingDistance / currentSpeed;

      controls = animate(translation, [current, -contentSize], {
        ease: "linear",
        duration: transitionDuration,
        onComplete: () => {
          setIsTransitioning(false);
          setLoopKey((prev) => prev + 1);
        },
      });
    } else {
      controls = animate(translation, [0, -contentSize], {
        ease: "linear",
        duration: contentSize / currentSpeed,
        repeat: Infinity,
        repeatType: "loop",
        repeatDelay: 0,
      });
    }

    return () => {
      controls?.stop();
    };
  }, [
    loopKey,
    currentSpeed,
    width,
    gap,
    isTransitioning,
    prefersReducedMotion,
    translation,
  ]);

  const handleHoverStart = () => {
    if (prefersReducedMotion || speedOnHover === undefined) return;
    setIsTransitioning(true);
    setIsHovered(true);
  };

  const handleHoverEnd = () => {
    if (prefersReducedMotion || speedOnHover === undefined) return;
    setIsTransitioning(true);
    setIsHovered(false);
  };

  const rootClassName = className
    ? `${styles.viewport} ${className}`
    : styles.viewport;

  if (hasMounted && prefersReducedMotion) {
    return (
      <div className={rootClassName} role="region" aria-label={ariaLabel}>
        <ul className={styles.reducedList}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.iconWrap} aria-hidden="true">
                {item.icon}
              </span>
              <span className={styles.label}>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      className={rootClassName}
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={handleHoverStart}
      onMouseLeave={handleHoverEnd}
    >
      <motion.div
        ref={measureRef}
        className={styles.track}
        style={{
          x: translation,
          gap: `${gap}px`,
        }}
      >
        {items.map((item) => (
          <div key={item.id} className={styles.item}>
            <span className={styles.iconWrap} aria-hidden="true">
              {item.icon}
            </span>
            <span className={styles.label}>{item.label}</span>
          </div>
        ))}
        {items.map((item) => (
          <div key={`${item.id}-dup`} className={styles.item} aria-hidden="true">
            <span className={styles.iconWrap}>{item.icon}</span>
            <span className={styles.label}>{item.label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
