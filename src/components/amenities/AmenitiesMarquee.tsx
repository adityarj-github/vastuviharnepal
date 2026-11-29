"use client";

import { useMemo } from "react";
import { amenitiesData } from "@/data/amenities";
import { LogoMarquee, type LogoMarqueeItem } from "@/components/ui/logo-marquee";
import styles from "./AmenitiesMarquee.module.css";

export function AmenitiesMarquee() {
  const marqueeItems: LogoMarqueeItem[] = useMemo(
    () =>
      amenitiesData.map((item) => ({
        id: item.id,
        label: item.name,
        icon: (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.iconSrc}
            alt=""
            width={22}
            height={22}
            className={styles.icon}
            loading="eager"
            decoding="async"
          />
        ),
      })),
    []
  );

  return (
    <section className={styles.section} aria-label="Township Amenities">
      <LogoMarquee
        items={marqueeItems}
        speed={46}
        speedOnHover={16}
        gap={48}
        ariaLabel="Township Amenities"
      />
    </section>
  );
}
