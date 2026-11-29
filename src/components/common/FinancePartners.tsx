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
      ref={financeRef}
      data-site-motion="off"
      className={`${styles.financeSection} ${isFinanceVisible ? styles.financeVisible : ""
        }`}
      aria-labelledby="finance-heading"
    >
      <div className={styles.financeWrapper}>
        {/* Vertical Grid Lines & Ghost Tiles Backdrop */}
        <div
          className={styles.financeGridBackdrop}
          aria-hidden="true"
        >
          <div className={styles.gridLineTrack}>
            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>

            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div
                className={`${styles.gridLine} ${styles.hasAccentMark}`}
              />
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
              <div
                className={`${styles.gridLine} ${styles.hasAccentMarkRight}`}
              />
            </div>

            <div className={styles.gridLineCol}>
              <div className={styles.ghostTile} />
              <div className={styles.gridLine} />
            </div>
          </div>
        </div>

        {/* Desktop 7-Column Arched Stage */}
        <div className={styles.desktopPartnersStage}>
          {/* Col 1: Two Stacked Cards */}
          <div className={styles.cardColDouble}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/1.webp"
                alt=""
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>

            <div className={styles.imgCard}>
              <Image
                src="/banks/2.webp"
                alt=""
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 2: Nepal SBI Bank */}
          <div
            className={`${styles.cardColSingle} ${styles.colOffsetDown}`}
          >
            <div className={styles.imgCard}>
              <Image
                src="/banks/sbi.webp"
                alt="Nepal SBI Bank logo with Himalayan landscape"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 3: NMB Bank */}
          <div
            className={`${styles.cardColSingle} ${styles.colOffsetUp}`}
          >
            <div className={styles.imgCard}>
              <Image
                src="/banks/nmb.webp"
                alt="NMB Bank logo with Nepal green landscape"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 4: Center Bank Building */}
          <div
            className={`${styles.cardColSingle} ${styles.colOffsetPeak}`}
          >
            <div className={styles.imgCard}>
              <Image
                src="/banks/middle.png"
                alt="Modern commercial bank building with Himalayan landscape"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 5: Nepal Investment Mega Bank */}
          <div
            className={`${styles.cardColSingle} ${styles.colOffsetUp}`}
          >
            <div className={styles.imgCard}>
              <Image
                src="/banks/nimb.webp"
                alt="Nepal Investment Mega Bank (NIMB) logo with Nepal landscape"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 6: Nabil Bank */}
          <div
            className={`${styles.cardColSingle} ${styles.colOffsetDown}`}
          >
            <div className={styles.imgCard}>
              <Image
                src="/banks/nabil.webp"
                alt="Nabil Bank logo with Himalayan landscape"
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Col 7: Two Stacked Cards */}
          <div className={styles.cardColDouble}>
            <div className={styles.imgCard}>
              <Image
                src="/banks/8.webp"
                alt=""
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>

            <div className={styles.imgCard}>
              <Image
                src="/banks/9.webp"
                alt=""
                fill
                sizes="14vw"
                className={styles.partnerImg}
              />
            </div>
          </div>
        </div>

        {/* Mobile 2-Row Up-Down Waves */}
        <div
          className={styles.mobilePartnersStage}
          aria-hidden="true"
        >
          {/* Row 1: Five Cards */}
          <div className={styles.mobileRowTop}>
            <div
              className={`${styles.imgCard} ${styles.colOffsetDown}`}
            >
              <Image
                src="/banks/1.webp"
                alt=""
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetUp}`}
            >
              <Image
                src="/banks/2.webp"
                alt=""
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetPeak}`}
            >
              <Image fill
                src="/banks/middle.png"
                alt="Modern commercial bank building with Himalayan landscape"
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetUp}`}
            >
              <Image
                src="/banks/8.webp"
                alt="Bank logo with Nepal green landscape"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetDown}`}
            >
              <Image
                src="/banks/9.webp"
                alt="Modern commercial bank building with Himalayan landscape"
                fill
                sizes="18vw"
                className={styles.partnerImg}
              />
            </div>
          </div>

          {/* Row 2: Four Cards */}
          <div className={styles.mobileRowBottom}>
            <div
              className={`${styles.imgCard} ${styles.colOffsetUp}`}
            >
              <Image
                src="/banks/nimb.webp"
                alt="Nepal Investment Mega Bank (NIMB) logo with Nepal landscape"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetDown}`}
            >
              <Image
                src="/banks/nabil.webp"
                alt="Nabil Bank logo with Himalayan landscape"
                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetUp}`}
            >
              <Image
                src="/banks/sbi.webp"
                alt="Nepal SBI Bank logo with Himalayan landscape"

                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>

            <div
              className={`${styles.imgCard} ${styles.colOffsetDown}`}
            >
              <Image
                src="/banks/nmb.webp"
                alt="NMB Bank logo with Nepal green landscape"

                fill
                sizes="20vw"
                className={styles.partnerImg}
              />
            </div>
          </div>
        </div>

        {/* Centered Content Below Floating Cards */}
        <div className={styles.financeBottomContent}>
          <span className={styles.financePill}>
            Finance Partners
          </span>

          <h2
            id="finance-heading"
            className={styles.financeHeading}
          >
            Trusted Banking &amp; Financing Partners
          </h2>

          <p className={styles.financeDescription}>
            Our residential townships are pre-approved for retail home
            loans through Nepal&apos;s leading commercial banks,
            including Nabil Bank, Nepal SBI Bank, NMB Bank, and Nepal
            Investment Mega Bank (NIMB), offering flexible financing
            options with repayment terms of up to 25 years.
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