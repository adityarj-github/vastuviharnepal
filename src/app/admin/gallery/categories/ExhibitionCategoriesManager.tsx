"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import commonStyles from "@/components/admin/AdminCommon.module.css";
import { compressImageToWebP } from "@/lib/clientImageCompress";
import type { ExhibitionCategoryDTO } from "@/lib/exhibition-categories";
import styles from "./ExhibitionCategories.module.css";

interface FolderOption {
  id: string;
  title: string;
  category: string;
  coverImage: string;
  images: { id: string; src: string; alt: string; caption: string | null }[];
}

export default function ExhibitionCategoriesManager({
  initialCategories,
  folders,
}: {
  initialCategories: ExhibitionCategoryDTO[];
  folders: FolderOption[];
}) {
  const [categories, setCategories] = useState<ExhibitionCategoryDTO[]>(initialCategories);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCategories[0]?.id ?? null
  );
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [editName, setEditName] = useState(initialCategories[0]?.name ?? "");
  const [editDescription, setEditDescription] = useState(
    initialCategories[0]?.description ?? ""
  );
  const [busy, setBusy] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const selected = categories.find((c) => c.id === selectedId) ?? null;

  function selectCategory(cat: ExhibitionCategoryDTO) {
    setSelectedId(cat.id);
    setEditName(cat.name);
    setEditDescription(cat.description);
    setShowPicker(false);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/gallery/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim(),
          isVisible: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create category.");
      const next = [...categories, data.category];
      setCategories(next);
      setNewName("");
      setNewDescription("");
      selectCategory(data.category);
      setStatus({ text: `Created "${data.category.name}".` });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not create category.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSeedDefaults() {
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/gallery/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seedDefaults" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not seed default categories.");
      setCategories(data.categories || []);
      if (data.categories?.[0]) selectCategory(data.categories[0]);
      setStatus({ text: "Seeded default exhibition categories." });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not seed defaults.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDetails(e: FormEvent) {
    e.preventDefault();
    if (!selected || !editName.trim()) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/gallery/categories/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update category.");
      setCategories((prev) =>
        prev.map((c) => (c.id === selected.id ? data.category : c))
      );
      setStatus({ text: `Updated "${data.category.name}". 3D signage will reflect this name.` });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not update category.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleVisibility(cat: ExhibitionCategoryDTO) {
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/gallery/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !cat.isVisible }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not toggle visibility.");
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? data.category : c)));
      setStatus({
        text: `"${cat.name}" is now ${data.category.isVisible ? "visible" : "hidden"} in the 3D gallery.`,
      });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not toggle visibility.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const updated = reordered.map((c, idx) => ({ ...c, order: idx }));
    setCategories(updated);
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/gallery/categories/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: updated.map((c) => c.id) }),
      });
      if (!res.ok) throw new Error("Could not save new order.");
      setStatus({ text: `Updated exhibition wall order.` });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not reorder categories.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(cat: ExhibitionCategoryDTO) {
    if (!confirm(`Delete exhibition category "${cat.name}"? Assigned folder photos will remain untouched.`)) {
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/gallery/categories/${cat.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete category.");
      const remaining = categories.filter((c) => c.id !== cat.id);
      setCategories(remaining);
      if (selectedId === cat.id) {
        if (remaining[0]) selectCategory(remaining[0]);
        else setSelectedId(null);
      }
      setStatus({ text: `Deleted "${cat.name}".` });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not delete category.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function assignPhotos(photos: { src: string; alt: string; caption?: string | null }[]) {
    if (!selected || photos.length === 0) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/gallery/categories/${selected.id}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not assign photos.");
      setCategories((prev) =>
        prev.map((c) => (c.id === selected.id ? data.category : c))
      );
      setStatus({ text: `Added ${photos.length} photo(s) to "${selected.name}".` });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not assign photos.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleUploadPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!selected || files.length === 0) return;

    setBusy(true);
    setStatus(null);
    try {
      const uploaded: { src: string; alt: string }[] = [];
      for (const file of files) {
        if (!/\.(?:jpe?g|png|webp|gif)$/i.test(file.name)) continue;
        const formData = new FormData();
        formData.set("file", /\.gif$/i.test(file.name) ? file : await compressImageToWebP(file));
        formData.set("folder", "gallery");
        const upRes = await fetch("/api/admin/upload", { method: "POST", body: formData });
        const upData = await upRes.json();
        if (upRes.ok && typeof upData.url === "string") {
          uploaded.push({
            src: upData.url,
            alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || selected.name,
          });
        }
      }
      if (uploaded.length === 0) throw new Error("No valid images were uploaded.");
      await assignPhotos(uploaded);
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Upload failed.",
      });
      setBusy(false);
    }
  }

  async function handleRemovePhoto(photoId: string) {
    if (!selected) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(
        `/api/admin/gallery/categories/${selected.id}/photos/${photoId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Could not remove photo.");
      setCategories((prev) =>
        prev.map((c) =>
          c.id === selected.id
            ? { ...c, photos: c.photos.filter((p) => p.id !== photoId) }
            : c
        )
      );
      setStatus({ text: "Removed photo from category." });
    } catch (err) {
      setStatus({
        error: true,
        text: err instanceof Error ? err.message : "Could not remove photo.",
      });
    } finally {
      setBusy(false);
    }
  }

  const folderPhotoOptions = folders.flatMap((f) => [
    { key: `cover-${f.id}`, src: f.coverImage, alt: f.title, group: f.title },
    ...f.images.map((img) => ({
      key: img.id,
      src: img.src,
      alt: img.caption || img.alt || f.title,
      group: f.title,
    })),
  ]);

  return (
    <div className={styles.layout}>
      {status && (
        <p className={status.error ? styles.errorBar : styles.statusBar} role={status.error ? "alert" : "status"}>
          {status.text}
        </p>
      )}

      <form className={styles.createCard} onSubmit={handleCreate}>
        <div className={styles.createRow}>
          <label className={commonStyles.label}>
            New Exhibition Category Name
            <input
              className={commonStyles.input}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Awards & Accolades"
              maxLength={80}
              required
            />
          </label>
          <label className={commonStyles.label}>
            Description (optional)
            <input
              className={commonStyles.input}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Short description for admin & lightbox"
              maxLength={300}
            />
          </label>
          <button type="submit" className={commonStyles.btnPrimary} disabled={busy}>
            + Add Category
          </button>
        </div>
      </form>

      {categories.length === 0 ? (
        <div className={commonStyles.card}>
          <h2 className={commonStyles.cardTitle}>No Exhibition Categories Yet</h2>
          <p className={commonStyles.cardSubtitle}>
            Add categories above or load the 6 starter corporate exhibition categories.
          </p>
          <button
            type="button"
            className={commonStyles.btnSky}
            style={{ marginTop: "0.75rem" }}
            onClick={handleSeedDefaults}
            disabled={busy}
          >
            Seed 6 Default Categories
          </button>
        </div>
      ) : (
        <div className={styles.workspace}>
          <div className={styles.categoryList}>
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className={`${styles.categoryCard} ${selectedId === cat.id ? styles.categoryCardSelected : ""} ${!cat.isVisible ? styles.categoryCardHidden : ""}`}
              >
                <div className={styles.categoryTop}>
                  <button
                    type="button"
                    className={styles.categoryTitleBtn}
                    onClick={() => selectCategory(cat)}
                  >
                    {idx + 1}. {cat.name}
                  </button>
                  <div className={styles.categoryMeta}>
                    <span className={cat.isVisible ? styles.badgeVisible : styles.badgeHidden}>
                      {cat.isVisible ? "Visible" : "Hidden"}
                    </span>
                    <span className={styles.badgeCount}>
                      {cat.photos.length} photo{cat.photos.length === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>

                {cat.description && (
                  <p className={styles.categoryDesc}>{cat.description}</p>
                )}

                <div className={styles.categoryActions}>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    onClick={() => selectCategory(cat)}
                  >
                    Manage Photos
                  </button>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={busy || idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={busy || idx === categories.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    disabled={busy}
                    onClick={() => void handleToggleVisibility(cat)}
                  >
                    {cat.isVisible ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    className={`${styles.smallBtn} ${styles.smallBtnDanger}`}
                    disabled={busy}
                    onClick={() => void handleDelete(cat)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selected && (
            <div className={styles.detailPanel}>
              <form className={styles.editForm} onSubmit={handleSaveDetails}>
                <h2 className={commonStyles.cardTitle}>Edit Category: {selected.name}</h2>
                <label className={commonStyles.label}>
                  Exhibition Wall Signage Name
                  <input
                    className={commonStyles.input}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={80}
                    required
                  />
                </label>
                <label className={commonStyles.label}>
                  Description
                  <input
                    className={commonStyles.input}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    maxLength={300}
                  />
                </label>
                <div>
                  <button type="submit" className={commonStyles.btnPrimary} disabled={busy}>
                    Save Category Details
                  </button>
                </div>
              </form>

              <div className={styles.photosHeader}>
                <div>
                  <h3 className={commonStyles.cardTitle}>Assigned Photographs ({selected.photos.length})</h3>
                  <p className={commonStyles.cardSubtitle}>
                    These photos appear exclusively on the &ldquo;{selected.name}&rdquo; 3D wall.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.gif"
                    multiple
                    hidden
                    onChange={handleUploadPhotos}
                  />
                  <button
                    type="button"
                    className={commonStyles.btnSky}
                    disabled={busy}
                    onClick={() => uploadInputRef.current?.click()}
                  >
                    + Upload Photos
                  </button>
                  <button
                    type="button"
                    className={commonStyles.btnSecondary}
                    disabled={busy}
                    onClick={() => setShowPicker((v) => !v)}
                  >
                    {showPicker ? "Close Folder Picker" : "Pick from Gallery"}
                  </button>
                </div>
              </div>

              {showPicker && (
                <div className={styles.pickerBox}>
                  <strong>Click any existing gallery photograph to assign it to {selected.name}:</strong>
                  <div className={styles.pickerGrid}>
                    {folderPhotoOptions.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={styles.pickerItem}
                        disabled={busy}
                        onClick={() => void assignPhotos([{ src: item.src, alt: item.alt }])}
                      >
                        <span className={styles.pickerThumb}>
                          <Image src={item.src} alt={item.alt} fill sizes="120px" unoptimized />
                        </span>
                        <span className={styles.pickerLabel}>{item.alt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selected.photos.length === 0 ? (
                <p className={commonStyles.cardSubtitle}>
                  No photographs assigned yet. Upload new photos or pick from existing gallery folders above.
                </p>
              ) : (
                <div className={styles.photosGrid}>
                  {selected.photos.map((photo) => (
                    <div key={photo.id} className={styles.photoCard}>
                      <div className={styles.photoThumb}>
                        <Image src={photo.src} alt={photo.alt} fill sizes="180px" unoptimized />
                      </div>
                      <p className={styles.photoAlt} title={photo.alt}>{photo.alt}</p>
                      <div className={styles.photoActions}>
                        <button
                          type="button"
                          className={`${styles.smallBtn} ${styles.smallBtnDanger}`}
                          disabled={busy}
                          onClick={() => void handleRemovePhoto(photo.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
