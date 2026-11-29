"use client";

import { useMemo } from "react";
import { amenitiesData } from "@/data/amenities";
import { LogoMarquee, type LogoMarqueeItem } from "@/components/ui/logo-marquee";
import styles from "./AmenitiesMarquee.module.css";

export function AmenitiesMarquee() {
  const marqueeItems: LogoMarqueeItem[] = useMemo(
    () =>
      amenitiesData.map((item) => {
        const Icon = item.icon;
        return {
          id: item.id,
          label: item.name,
          icon: <Icon className={styles.icon} size={20} strokeWidth={1.75} />,
        };
      }),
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
