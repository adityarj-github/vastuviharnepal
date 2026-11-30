"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import commonStyles from "@/components/admin/AdminCommon.module.css";
import galleryStyles from "@/components/admin/AdminGallery.module.css";
import {
  resolveGalleryImageUrl,
  shouldBypassImageOptimization,
} from "@/lib/galleryImage";

export interface HeroImageDraft {
  id?: string;
  src: string;
  alt: string;
}

const MAX_HERO_IMAGES = 5;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp|gif)$/i;

const FRAME_POSITION_LABELS = [
  "Left Top",
  "Left Bottom",
  "Center Large Frame",
  "Right Top",
  "Right Bottom",
] as const;

interface HeroImagesManagerProps {
  folderTitle: string;
  images: HeroImageDraft[];
  onChange: (next: HeroImageDraft[]) => void;
  disabled?: boolean;
  onSave?: () => Promise<void>;
  isSaving?: boolean;
  hasUnsavedChanges?: boolean;
}

export function HeroImagesManager({
  folderTitle,
  images,
  onChange,
  disabled = false,
  onSave,
  isSaving = false,
  hasUnsavedChanges = false,
}: HeroImagesManagerProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const validateFile = (file: File): string | null => {
    if (file.size === 0) {
      return `"${file.name}" is empty.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `"${file.name}" exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`;
    }
    const mimeOk = file.type ? ALLOWED_MIME_TYPES.has(file.type.toLowerCase()) : false;
    const extOk = ALLOWED_EXT_REGEX.test(file.name);
    if (!mimeOk && !extOk) {
      return `"${file.name}" is not a supported image format. Allowed: JPG, PNG, WEBP, GIF.`;
    }
    return null;
  };

  const uploadSingleFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "gallery");

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.url) {
      throw new Error(data?.error || `Failed to upload "${file.name}".`);
    }
    return data.url as string;
  };

  const handleAddFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setErrorMsg(null);
    const remainingSlots = MAX_HERO_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`Maximum ${MAX_HERO_IMAGES} hero images allowed per collection.`);
      e.target.value = "";
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    const skippedCount = fileList.length - files.length;

    for (const file of files) {
      const validationError = validateFile(file);
      if (validationError) {
        setErrorMsg(validationError);
        e.target.value = "";
        return;
      }
    }

    try {
      setIsUploading(true);
      const uploaded: HeroImageDraft[] = [];
      const titlePrefix = folderTitle.trim() || "Collection";

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await uploadSingleFile(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
        uploaded.push({
          src: url,
          alt: `${titlePrefix} - ${cleanName || `Hero ${images.length + i + 1}`}`,
        });
      }

      onChange([...images, ...uploaded]);
      if (skippedCount > 0) {
        setErrorMsg(
          `Only ${remainingSlots} slot(s) were available; ${skippedCount} extra file(s) were skipped.`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to upload hero image.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleReplaceFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetIdx = replaceIndex;
    setReplaceIndex(null);
    e.target.value = "";

    if (!file || targetIdx === null || !images[targetIdx]) return;

    setErrorMsg(null);
    const validationError = validateFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    try {
      setIsUploading(true);
      const url = await uploadSingleFile(file);
      const titlePrefix = folderTitle.trim() || "Collection";
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
      const next = images.map((item, idx) =>
        idx === targetIdx
          ? {
              ...item,
              src: url,
              alt: item.alt || `${titlePrefix} - ${cleanName || `Hero ${idx + 1}`}`,
            }
          : item
      );
      onChange(next);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to replace hero image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = (idx: number) => {
    const label = FRAME_POSITION_LABELS[idx] ?? `Position ${idx + 1}`;
    if (
      !confirm(
        `Remove the hero image from "${label}"? Regular collection photographs will not be affected.`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    onChange(images.filter((_, i) => i !== idx));
  };

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= images.length || fromIdx === toIdx) return;
    const next = [...images];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange(next);
  };

  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    if (dragOverIndex !== idx) {
      setDragOverIndex(idx);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetIdx: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== targetIdx) {
      moveItem(dragIndex, targetIdx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className={galleryStyles.heroSectionBox}>
      <div className={galleryStyles.heroSectionHeader}>
        <div>
          <h3 className={galleryStyles.heroSectionTitle}>
            Hero Section Images ({images.length}/{MAX_HERO_IMAGES})
          </h3>
          <p className={galleryStyles.heroSectionSubtitle}>
            Manage up to 5 exhibition wall photographs for this collection&apos;s hero.
            Drag cards or use arrows to assign frame positions.
            {images.length === 0 && " When empty, the page falls back to the collection's own photos."}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
          <input
            ref={addInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            style={{ display: "none" }}
            onChange={handleAddFiles}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            style={{ display: "none" }}
            onChange={handleReplaceFile}
          />
          <button
            type="button"
            className={commonStyles.btnSky}
            style={{ padding: "0.45rem 0.85rem", fontSize: "0.8rem" }}
            disabled={disabled || isUploading || images.length >= MAX_HERO_IMAGES}
            onClick={() => addInputRef.current?.click()}
          >
            {isUploading
              ? "Uploading..."
              : images.length >= MAX_HERO_IMAGES
                ? "Max 5 Reached"
                : "+ Upload Hero Images"}
          </button>

          {onSave && (
            <button
              type="button"
              className={commonStyles.btnPrimary}
              style={{ padding: "0.45rem 0.9rem", fontSize: "0.8rem" }}
              disabled={disabled || isUploading || isSaving || !hasUnsavedChanges}
              onClick={onSave}
            >
              {isSaving ? "Saving..." : hasUnsavedChanges ? "Save Hero Images" : "Saved"}
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className={galleryStyles.heroErrorBanner} role="alert">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className={galleryStyles.heroErrorClose}
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {images.length === 0 ? (
        <div
          className={galleryStyles.heroEmptyState}
          onClick={() => !disabled && !isUploading && addInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !disabled && !isUploading) {
              e.preventDefault();
              addInputRef.current?.click();
            }
          }}
        >
          <p className={galleryStyles.heroEmptyTitle}>No custom hero images assigned yet</p>
          <p className={galleryStyles.heroEmptyHint}>
            Click here or use &ldquo;+ Upload Hero Images&rdquo; to upload up to 5 images (JPG, PNG, WEBP, GIF up to 10MB).
          </p>
        </div>
      ) : (
        <div className={galleryStyles.heroSlotsGrid}>
          {images.map((img, idx) => (
            <div
              key={`${img.src}-${idx}`}
              draggable={!disabled && !isUploading}
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`${galleryStyles.heroSlotCard} ${
                dragOverIndex === idx && dragIndex !== idx ? galleryStyles.heroSlotDragOver : ""
              }`}
            >
              <div className={galleryStyles.heroSlotBadgeRow}>
                <span className={galleryStyles.heroSlotPosition}>
                  #{idx + 1} · {FRAME_POSITION_LABELS[idx] ?? `Frame ${idx + 1}`}
                </span>
                <span className={galleryStyles.heroDragHandle} title="Drag to reorder">
                  ⋮⋮
                </span>
              </div>

              <div className={galleryStyles.heroSlotThumbWrap}>
                <Image
                  src={resolveGalleryImageUrl(img.src)}
                  alt={img.alt || `Hero image ${idx + 1}`}
                  fill
                  sizes="180px"
                  unoptimized={shouldBypassImageOptimization(img.src)}
                  className={galleryStyles.heroSlotThumb}
                />
              </div>

              <input
                type="text"
                value={img.alt}
                onChange={(e) => {
                  const next = images.map((item, i) =>
                    i === idx ? { ...item, alt: e.target.value } : item
                  );
                  onChange(next);
                }}
                placeholder="Alt text / description"
                className={galleryStyles.heroAltInput}
                disabled={disabled}
                maxLength={200}
              />

              <div className={galleryStyles.heroSlotActions}>
                <div className={galleryStyles.heroMoveBtns}>
                  <button
                    type="button"
                    className={galleryStyles.heroIconBtn}
                    disabled={disabled || isUploading || idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    title="Move earlier"
                    aria-label={`Move hero image ${idx + 1} earlier`}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className={galleryStyles.heroIconBtn}
                    disabled={disabled || isUploading || idx === images.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    title="Move later"
                    aria-label={`Move hero image ${idx + 1} later`}
                  >
                    →
                  </button>
                </div>

                <div style={{ display: "flex", gap: "0.3rem" }}>
                  <button
                    type="button"
                    className={galleryStyles.heroActionBtn}
                    disabled={disabled || isUploading}
                    onClick={() => {
                      setReplaceIndex(idx);
                      replaceInputRef.current?.click();
                    }}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className={`${galleryStyles.heroActionBtn} ${galleryStyles.heroRemoveBtn}`}
                    disabled={disabled || isUploading}
                    onClick={() => handleRemove(idx)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
