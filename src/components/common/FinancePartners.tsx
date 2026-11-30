"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ActionButton } from "@/components/buttons";
import { playMobileFinanceMotion } from "./financeMobileMotion";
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
      { threshold: window.matchMedia("(max-width: 960px)").matches ? 0.06 : 0.15 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = financeRef.current;
    const mobile = window.matchMedia("(max-width: 960px) and (prefers-reduced-motion: no-preference)");
    if (!isFinanceVisible || !section || !mobile.matches || !section.animate) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    const width = window.innerWidth;
    const cancel = () => {
      cancelled = true;
      stop?.();
    };
    const onResize = () => {
      if (window.innerWidth !== width) cancel();
    };

    void document.fonts.ready.then(() => {
      if (!cancelled && mobile.matches) stop = playMobileFinanceMotion(section);
    });

    mobile.addEventListener("change", cancel);
    window.addEventListener("resize", onResize);
    return () => {
      mobile.removeEventListener("change", cancel);
      window.removeEventListener("resize", onResize);
      cancel();
    };
  }, [isFinanceVisible]);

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

        <div className={styles.mobilePartnersStage}>
          <div className={`${styles.imgCard} ${styles.mobileFeatured}`}>
            <Image
              src="/banks/middle.png"
              alt="Commercial bank building with a Himalayan backdrop"
              fill
              sizes="(max-width: 540px) 44vw, 224px"
              className={styles.partnerImg}
            />
          </div>

          <ul className={styles.mobileBankCards} aria-label="Banks">
            {[
              { image: "sbi.webp", name: "Nepal SBI Bank" },
              { image: "nabil.webp", name: "Nabil Bank" },
              { image: "nmb.webp", name: "Nepal M Bank" },
              { image: "nimb.webp", name: "Nepal Investment Mega Bank" },
            ].map(({ image, name }) => (
              <li key={image} className={styles.mobileBankSlot}>
                <div className={styles.imgCard}>
                  <Image
                    src={`/banks/${image}`}
                    alt={name}
                    fill
                    sizes="(max-width: 580px) 23vw, 130px"
                    className={styles.partnerImg}
                  />
                </div>
              </li>
            ))}
          </ul>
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
            <span className={styles.mobileLineSource}>
              Trusted Banking &amp; Financing Partners
            </span>
            <span className={styles.mobileLineOverlay} aria-hidden="true" />
          </h2>

          <p className={styles.financeDescription}>
            <span className={`${styles.mobileLineSource} ${styles.mobileDescription}`}>
              Explore home loans for your township property through Nepal SBI Bank,
              Nabil Bank, Nepal M Bank (NMB), and Nepal Investment Mega Bank (NIMB).
            </span>
            <span className={styles.desktopDescription}>
              Our residential townships are pre-approved for retail home
              loans through Nepal&apos;s leading commercial banks,
              including Nabil Bank, Nepal SBI Bank, NMB Bank, and Nepal
              Investment Mega Bank (NIMB), offering flexible financing
              options with repayment terms of up to 25 years.
            </span>
            <span className={styles.mobileLineOverlay} aria-hidden="true" />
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