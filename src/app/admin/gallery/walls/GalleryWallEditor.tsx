"use client";

import {
    useState,
    type ChangeEvent,
    type CSSProperties,
    type DragEvent,
} from "react";
import Image from "next/image";
import admin from "@/components/admin/AdminCommon.module.css";
import {
    CIRCULAR_FRAME_SLOTS,
    FRAME_SPECS,
    type FrameFinish,
    type resolveGalleryWallFrames,
} from "@/components/gallery-page/galleryWallFrames";
import { compressImageToWebP } from "@/lib/clientImageCompress";
import styles from "./GalleryWallEditor.module.css";

type Frame = ReturnType<typeof resolveGalleryWallFrames>[number];
type Slot = (typeof CIRCULAR_FRAME_SLOTS)[number];
type Photo = { src: string; alt: string };
type SaveImage = (
    slotId: string,
    image: Photo | null,
) => Promise<{ error: string | null }>;

const FINISH_LABELS: Record<FrameFinish, string> = {
    bronze: "Bronze",
    walnut: "Walnut",
    matteBlack: "Matte Black",
};

const VALID_IMAGE_PATH = /^\/(?!\/)[\w./-]+\.(?:avif|gif|jpe?g|png|webp)$/i;

function formatFilenameAsAlt(filename: string): string {
    return filename
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200);
}

function FrameCard({
    frame,
    slot,
    selected,
    saveImage,
    onPreviewChange,
}: {
    frame: Frame;
    slot: Slot;
    selected: boolean;
    saveImage: SaveImage;
    onPreviewChange: (slotId: string, state: { src: string; alt: string; custom: boolean }) => void;
}) {
    const [saved, setSaved] = useState({ src: frame.photo.url, alt: frame.photo.title });
    const [draft, setDraft] = useState(saved);
    const [custom, setCustom] = useState(frame.custom);
    const [busy, setBusy] = useState<"upload" | "save" | null>(null);
    const [dragging, setDragging] = useState(false);
    const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

    const spec = FRAME_SPECS[slot.style];
    const [sceneWidth, sceneHeight] = slot.size;
    const width = Math.round((sceneWidth - spec.outerWidth * 2 - spec.trimWidth * 2) * 500);
    const height = Math.round((sceneHeight - spec.outerWidth * 2 - spec.trimWidth * 2) * 500);
    const orientation = width > height ? "Landscape" : width < height ? "Portrait" : "Square";
    const isDirty = draft.src.trim() !== saved.src || draft.alt.trim() !== saved.alt;

    const heading = slot.label;
    const guideId = `upload-guide-${slot.id}`;
    const preview = VALID_IMAGE_PATH.test(draft.src) ? draft : saved;

    async function processFile(file: File) {
        setBusy("upload");
        setFeedback(null);

        try {
            if (!/\.(?:jpe?g|png|webp|gif)$/i.test(file.name)) {
                throw new Error("Choose a JPG, PNG, WebP, or GIF image.");
            }

            const data = new FormData();
            data.set("file", /\.gif$/i.test(file.name) ? file : await compressImageToWebP(file));
            data.set("folder", "gallery");

            const response = await fetch("/api/admin/upload", { method: "POST", body: data });
            const result = await response.json();

            if (!response.ok || typeof result.url !== "string") {
                throw new Error(result.error || "Could not upload the image.");
            }

            const nextAlt = draft.alt.trim() || formatFilenameAsAlt(file.name);
            const nextDraft = { src: result.url, alt: nextAlt };
            setDraft(nextDraft);
            onPreviewChange(slot.id, { ...nextDraft, custom });
            setFeedback({ text: "Image uploaded — click Save image to publish to the 3D gallery." });
        } catch (error) {
            setFeedback({
                error: true,
                text: error instanceof Error ? error.message : "Could not upload the image.",
            });
        } finally {
            setBusy(null);
        }
    }

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        await processFile(file);
    }

    function handleDrop(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setDragging(false);
        if (busy !== null) return;
        const file = event.dataTransfer.files?.[0];
        if (file) void processFile(file);
    }

    async function save(image: Photo | null) {
        setBusy("save");
        setFeedback(null);

        try {
            const result = await saveImage(slot.id, image);
            if (result.error) {
                setFeedback({ error: true, text: result.error });
                return;
            }

            const next = image ?? { src: frame.fallback.url, alt: frame.fallback.title };
            const nextCustom = image !== null;
            setSaved(next);
            setDraft(next);
            setCustom(nextCustom);
            onPreviewChange(slot.id, { ...next, custom: nextCustom });
            setFeedback({
                text: image
                    ? "Saved and published to the 3D gallery."
                    : "Automatic gallery image restored.",
            });
        } catch {
            setFeedback({ error: true, text: "Could not save the image. Try again." });
        } finally {
            setBusy(null);
        }
    }

    return (
        <form
            id={`frame-card-${slot.id}`}
            className={`${styles.card} ${selected ? styles.cardSelected : ""}`}
            aria-label={heading}
            onSubmit={(event) => {
                event.preventDefault();
                void save({ src: draft.src.trim(), alt: draft.alt.trim() });
            }}
        >
            <div className={styles.stage}>
                <div
                    className={`${styles.frameBezel} ${styles[`finish_${slot.finish}`]}`}
                >
                    <div
                        className={styles.preview}
                        style={{ "--frame-ratio": width / height } as CSSProperties}
                    >
                        <Image src={preview.src} alt={preview.alt} fill unoptimized />
                    </div>
                </div>
            </div>

            <div className={styles.content}>
                <header className={styles.cardHeader}>
                    <div className={styles.titleRow}>
                        <h2 className={admin.cardTitle}>{heading}</h2>
                        <span className={custom ? styles.badgeCustom : styles.badgeAuto}>
                            {custom ? "Custom" : "Auto"}
                        </span>
                    </div>
                    <div className={styles.metaBadges}>
                        <span className={styles.orientation}>{orientation}</span>
                        <span className={styles.finishBadge}>{FINISH_LABELS[slot.finish]}</span>
                    </div>
                </header>

                <p className={styles.guide} id={guideId}>
                    Recommended: <strong>{width} × {height} px</strong>
                    <span>Slot ID: <code>{slot.id}</code> · Larger same-ratio photos also fit.</span>
                </p>

                <fieldset disabled={busy !== null} className={styles.fields}>
                    <label
                        className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ""}`}
                        onDragOver={(e) => {
                            e.preventDefault();
                            if (busy === null) setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                    >
                        <input
                            className={styles.fileInput}
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.gif"
                            aria-describedby={guideId}
                            onChange={upload}
                        />
                        <span className={styles.dropzoneTitle}>
                            {busy === "upload" ? "Uploading & optimizing…" : "Click or drop photo to upload"}
                        </span>
                        <span className={styles.dropzoneHint}>JPG, PNG, WebP, or GIF (auto-optimized)</span>
                    </label>

                    <label className={admin.label}>
                        Image description
                        <input
                            className={admin.input}
                            value={draft.alt}
                            placeholder="Describe this photo for visitors"
                            onChange={(event) => {
                                const next = { ...draft, alt: event.target.value };
                                setDraft(next);
                            }}
                            maxLength={200}
                            required
                        />
                    </label>

                    <label className={admin.label}>
                        Image path
                        <input
                            className={admin.input}
                            value={draft.src}
                            onChange={(event) => {
                                const next = { ...draft, src: event.target.value };
                                setDraft(next);
                                if (VALID_IMAGE_PATH.test(next.src)) {
                                    onPreviewChange(slot.id, { ...next, custom });
                                }
                            }}
                            maxLength={2048}
                            required
                        />
                    </label>

                    <div className={styles.actions}>
                        <button
                            className={admin.btnPrimary}
                            type="submit"
                            disabled={!isDirty && custom}
                        >
                            {busy === "save" ? "Saving…" : isDirty ? "Save image" : "Saved"}
                        </button>
                        {custom && (
                            <button
                                className={admin.btnSecondary}
                                type="button"
                                onClick={() => void save(null)}
                            >
                                Restore auto
                            </button>
                        )}
                    </div>
                </fieldset>

                {feedback && (
                    <p role={feedback.error ? "alert" : "status"}>{feedback.text}</p>
                )}
            </div>
        </form>
    );
}

export default function GalleryWallEditor({
    frames,
    saveImageAction,
}: {
    frames: Frame[];
    saveImageAction: SaveImage;
}) {
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
    const [liveStates, setLiveStates] = useState<
        Record<string, { src: string; alt: string; custom: boolean }>
    >(() =>
        Object.fromEntries(
            frames.map((f) => [
                f.slotId,
                { src: f.photo.url, alt: f.photo.title, custom: f.custom },
            ])
        )
    );

    const byId = new Map(frames.map((frame) => [frame.slotId, frame]));

    function handlePreviewChange(
        slotId: string,
        state: { src: string; alt: string; custom: boolean }
    ) {
        setLiveStates((prev) => ({ ...prev, [slotId]: state }));
    }

    function selectFrame(slotId: string) {
        setSelectedSlotId(slotId);
        const el = document.getElementById(`frame-card-${slotId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    const baySlots = CIRCULAR_FRAME_SLOTS;
    const columnsMap = new Map<number, Slot[]>();
    for (const slot of baySlots) {
        const col = columnsMap.get(slot.columnIndex) ?? [];
        col.push(slot);
        columnsMap.set(slot.columnIndex, col);
    }
    const columns = Array.from(columnsMap.entries())
        .sort(([a], [b]) => a - b)
        .map(([, colSlots]) =>
            [...colSlots].sort((a, b) => b.height - a.height)
        );

    return (
        <div className={styles.layout}>
            <section aria-label="Main Exhibition" className={styles.baySection}>
                <div className={styles.wallElevation}>
                    <div className={styles.wallElevationHeader}>
                        <div>
                            <h2 className={styles.wallElevationTitle}>Main Exhibition — Wall Layout</h2>
                            <p className={styles.wallElevationSubtitle}>
                                Click any frame to jump to its uploader below.
                            </p>
                        </div>
                        <span className={styles.wallElevationLegend}>
                            {baySlots.length} protected frames
                        </span>
                    </div>

                    <div className={styles.wallBackdrop}>
                        <div className={styles.wallColumns}>
                            {columns.map((colSlots, colIdx) => (
                                <div key={colIdx} className={styles.wallColumn}>
                                    {colSlots.map((slot) => {
                                        const live = liveStates[slot.id];
                                        const src = live?.src ?? byId.get(slot.id)?.photo.url ?? "";
                                        const alt = live?.alt ?? byId.get(slot.id)?.photo.title ?? slot.label;
                                        const isCustom = live?.custom ?? false;
                                        const isSelected = selectedSlotId === slot.id;
                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                className={`${styles.wallMiniFrame} ${styles[`finish_${slot.finish}`]} ${isSelected ? styles.wallMiniFrameSelected : ""}`}
                                                style={{
                                                    width: `${Math.round(slot.size[0] * 48)}px`,
                                                    height: `${Math.round(slot.size[1] * 48)}px`,
                                                }}
                                                title={`${slot.label} (${slot.id})`}
                                                aria-label={`Jump to ${slot.label}`}
                                                onClick={() => selectFrame(slot.id)}
                                            >
                                                <span className={styles.wallMiniInner}>
                                                    {src && (
                                                        <Image
                                                            src={src}
                                                            alt={alt}
                                                            fill
                                                            sizes="120px"
                                                            unoptimized
                                                        />
                                                    )}
                                                </span>
                                                {isCustom && (
                                                    <span
                                                        className={styles.wallMiniCustomDot}
                                                        title="Custom image"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                        <div className={styles.wallPlinth} aria-hidden="true" />
                    </div>
                </div>

                <div className={styles.grid}>
                    {baySlots.map((slot) => {
                        const frame = byId.get(slot.id);
                        return (
                            frame && (
                                <FrameCard
                                    key={slot.id}
                                    frame={frame}
                                    slot={slot}
                                    selected={selectedSlotId === slot.id}
                                    saveImage={saveImageAction}
                                    onPreviewChange={handlePreviewChange}
                                />
                            )
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
