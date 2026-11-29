"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ActionButton } from "@/components/buttons";
import styles from "./FinancePartners.module.css";

export function FinancePartners() {
  const financeRef = useRef<HTMLElement>(null);
  const [isFinanceVisible, setIsFinanceVisible] = useState(false);

  useEffect(() => {
    const el = financeRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsFinanceVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsFinanceVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={financeRef} data-site-motion="off"
      className={`${styles.financeSection} ${isFinanceVisible ? styles.financeVisible : ""}`}
      aria-labelledby="finance-heading"
    >
      <div className={styles.financeWrapper}>
        {/* Subtle Vertical Grid Lines & Ghost Tiles Backdrop matching Reference Image 1 */}
        <div className={styles.financeGridBackdrop} aria-hidden="true">
          <div className={styles.gridLineTrack}>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={`${styles.gridLine} ${styles.hasAccentMark}`} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={`${styles.gridLine} ${styles.hasAccentMarkRight}`} />
            </div>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
          </div>
        </div>

        {/* Desktop 7-Column Arched Stage */}
        <div className={styles.desktopPartnersStage}>
          {/* Col 1: 2 Cards Stacked */}
          <div className={styles.cardColDouble}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/1.webp"
                alt="Banking Partner 1"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={styles.imgCard}>
              <Image
                src="/banks/2.webp"
                alt="Banking Partner 2"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 2: 1 Card (Offset Down) */}
          <div className={`${styles.cardColSingle} ${styles.colOffsetDown}`}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/3.webp"
                alt="Banking Partner 3"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 3: 1 Card (Offset Up) */}
          <div className={`${styles.cardColSingle} ${styles.colOffsetUp}`}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/4.webp"
                alt="Banking Partner 4"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 4: 1 Card (Peak Top Center) */}
          <div className={`${styles.cardColSingle} ${styles.colOffsetPeak}`}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/5.webp"
                alt="Banking Partner 5"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 5: 1 Card (Offset Up) */}
          <div className={`${styles.cardColSingle} ${styles.colOffsetUp}`}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/6.webp"
                alt="Banking Partner 6"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 6: 1 Card (Offset Down) */}
          <div className={`${styles.cardColSingle} ${styles.colOffsetDown}`}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/7.webp"
                alt="Banking Partner 7"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 7: 2 Cards Stacked */}
          <div className={styles.cardColDouble}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/8.webp"
                alt="Banking Partner 8"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={styles.imgCard}>
              <Image
                src="/banks/9.webp"
                alt="Banking Partner 9"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>
        </div>

        {/* Mobile 2-Row Up-Down Waves */}
        <div className={styles.mobilePartnersStage} aria-hidden="true">
          {/* Row 1: 5 Cards (Down, Up, Peak, Up, Down) */}
          <div className={styles.mobileRowTop}>
            <div className={`${styles.imgCard} ${styles.colOffsetDown}`}>
              <Image
                src="/banks/1.webp"
                alt="Banking Partner 1"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetUp}`}>
              <Image
                src="/banks/2.webp"
                alt="Banking Partner 2"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetPeak}`}>
              <Image
                src="/banks/3.webp"
                alt="Banking Partner 3"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetUp}`}>
              <Image
                src="/banks/4.webp"
                alt="Banking Partner 4"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetDown}`}>
              <Image
                src="/banks/5.webp"
                alt="Banking Partner 5"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Row 2: 4 Cards (Up, Down, Up, Down) */}
          <div className={styles.mobileRowBottom}>
            <div className={`${styles.imgCard} ${styles.colOffsetUp}`}>
              <Image
                src="/banks/6.webp"
                alt="Banking Partner 6"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetDown}`}>
              <Image
                src="/banks/7.webp"
                alt="Banking Partner 7"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetUp}`}>
              <Image
                src="/banks/8.webp"
                alt="Banking Partner 8"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>
            <div className={`${styles.imgCard} ${styles.colOffsetDown}`}>
              <Image
                src="/banks/9.webp"
                alt="Banking Partner 9"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>
          </div>
        </div>

        {/* Centered Content Below Floating Cards */}
        <div className={styles.financeBottomContent}>
          <span className={styles.financePill}>Finance Partners</span>
          <h2 id="finance-heading" className={styles.financeHeading}>
            Trusted Banking &amp; Financing Partners
          </h2>
          <p className={styles.financeDescription}>
            Our residential townships are pre-approved for retail home loans across Nepal&apos;s
            leading commercial banks with up to 25-year flexible terms.
          </p>
          <div className={styles.financeCtaWrap}>
            <ActionButton
              text="Ask About Financing"
              href="/contact/site"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
