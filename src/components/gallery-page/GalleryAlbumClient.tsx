"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { GalleryFolder, GalleryImage } from "@/data/gallery";
import {
  resolveGalleryImageUrl,
  shouldBypassImageOptimization,
} from "@/lib/galleryImage";
import { CollectionHero } from "./CollectionHero";
import { CollectionLightbox } from "./CollectionLightbox";
import styles from "./GalleryAlbumClient.module.css";

interface GalleryAlbumClientProps {
  folder: GalleryFolder & { heroImages?: GalleryImage[] };
  otherFolders: GalleryFolder[];
}

interface LightboxState {
  images: GalleryImage[];
  index: number;
}

export function GalleryAlbumClient({
  folder,
  otherFolders,
}: GalleryAlbumClientProps) {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const images = folder.images;
  const heroImages =
    folder.heroImages && folder.heroImages.length > 0
      ? folder.heroImages
      : images.slice(0, 5);

  const openHeroPhoto = useCallback(
    (photo: GalleryImage) => {
      const heroSrcs = new Set(heroImages.map((img) => img.src));
      const collectionPool = [
        ...heroImages,
        ...images.filter((img) => !heroSrcs.has(img.src)),
      ];
      const idx = collectionPool.findIndex((img) => img.src === photo.src);
      setLightbox({
        images: collectionPool,
        index: idx >= 0 ? idx : 0,
      });
    },
    [heroImages, images]
  );

  const openGridPhoto = useCallback(
    (index: number) => {
      setLightbox({ images, index });
    },
    [images]
  );

  const showNext = useCallback(() => {
    setLightbox((prev) => {
      if (!prev || prev.images.length === 0) return null;
      return {
        ...prev,
        index: (prev.index + 1) % prev.images.length,
      };
    });
  }, []);

  const showPrev = useCallback(() => {
    setLightbox((prev) => {
      if (!prev || prev.images.length === 0) return null;
      return {
        ...prev,
        index: (prev.index - 1 + prev.images.length) % prev.images.length,
      };
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  return (
    <>
      <CollectionHero
        slug={folder.slug}
        title={folder.title}
        heroImages={heroImages}
        onSelectPhoto={openHeroPhoto}
      />

      <section
        className={`${styles.section} ${isVisible ? styles.visible : ""}`}
        data-site-motion="off"
      >
        <div className="container">
          {/* Album Header & Back Link */}
          <div className={styles.albumHeader}>
            <div>
              <span className={styles.countText}>
                Showing all {images.length} photos
              </span>
            </div>

            <Link href="/gallery" className={styles.backLink}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                width="16"
                height="16"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              All Collections
            </Link>
          </div>

          {/* Photos Grid */}
          <div className={styles.photoGrid}>
            {images.map((img, idx) => (
              <div
                key={`${img.src}-${idx}`}
                className={`${styles.photoCard} ${styles.revealCard}`}
                style={{ transitionDelay: `${80 + (idx % 6) * 60}ms` }}
                onClick={() => openGridPhoto(idx)}
                role="button"
                tabIndex={0}
                aria-label={`View photo ${idx + 1} enlarged`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openGridPhoto(idx);
                  }
                }}
              >
                <Image
                  src={resolveGalleryImageUrl(img.src)}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw"
                  unoptimized={shouldBypassImageOptimization(img.src)}
                  className={styles.photoImage}
                />

                <div className={styles.hoverOverlay}>
                  <span className={styles.zoomPill}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      width="14"
                      height="14"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                      <path d="M11 8v6" />
                      <path d="M8 11h6" />
                    </svg>
                    Enlarge Photo
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Lightbox Modal (shared between hero wall & photo grid) */}
          <CollectionLightbox
            images={lightbox?.images ?? images}
            activeIndex={lightbox ? lightbox.index : null}
            onClose={closeLightbox}
            onPrev={showPrev}
            onNext={showNext}
          />

          {/* Other Collections Navigation */}
          {otherFolders.length > 0 && (
            <div className={styles.otherAlbums}>
              <h3 className={styles.otherAlbumsHeading}>
                Browse Other Collections
              </h3>
              <div className={styles.miniAlbumsGrid}>
                {otherFolders.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/gallery/${item.slug}`}
                    className={styles.miniCard}
                  >
                    <div className={styles.miniThumbWrap}>
                      <Image
                        src={resolveGalleryImageUrl(item.coverImage)}
                        alt={item.title}
                        fill
                        sizes="72px"
                        unoptimized={shouldBypassImageOptimization(item.coverImage)}
                        className={styles.miniThumb}
                      />
                    </div>
                    <div className={styles.miniInfo}>
                      <span className={styles.miniTitle}>{item.title}</span>
                      <span className={styles.miniCount}>
                        {item.images.length} Photos
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
