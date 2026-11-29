from pathlib import Path

root = Path("src")
updates = {}


def read(name):
    path = root / name
    if path not in updates:
        updates[path] = path.read_text(encoding="utf-8")
    return updates[path]


def edit(name, old, new, count=1):
    text = read(name)
    if new in text and text.count(new) >= count:
        return
    if text.count(old) != count:
        raise ValueError(f"{name}: expected {count} match(es) for {old!r}")
    updates[root / name] = text.replace(old, new)


try:
    edit(
        "app/page.tsx",
        "export default function Home() {",
        'export const dynamic = "force-dynamic";\n\nexport default function Home() {',
    )

    edit("data/blog.ts", "  quote?: string;\n}", """  quote?: string;
  image?: { src: string; alt: string; caption?: string };
}""")
    edit("data/blog.ts", "export const blogPosts:", """export type BlogPreview = Pick<BlogPost,
  "id" | "slug" | "title" | "publishedDate" | "coverImage" | "coverImageAlt"
> & { category: string };

export const blogPosts:""")
    edit(
        "lib/data-fetchers.ts",
        'import { blogPosts, type BlogPost }',
        'import { blogPosts, getRecentPosts, type BlogPost, type BlogPreview }',
    )
    edit("lib/data-fetchers.ts", "/**\n * Fetch a single blog post by slug", """export async function getHomeBlogPosts(): Promise<BlogPreview[]> {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }, { id: "desc" }],
      take: 3,
      select: {
        id: true, slug: true, title: true, category: true,
        publishedDate: true, coverImage: true, coverImageAlt: true,
      },
    });

    if (posts.length > 0 || await prisma.blogPost.count() > 0) return posts;
  } catch (error) {
    console.error("Could not load homepage articles:", error);
  }

  return getRecentPosts(3);
}

/**
 * Fetch a single blog post by slug""")
    edit(
        "lib/data-fetchers.ts",
        '  } catch (err) {\n    console.error("Error fetching live blog posts, falling back to static data:", err);',
        '    if (await prisma.blogPost.count() > 0) return [];\n'
        '  } catch (err) {\n    console.error("Error fetching live blog posts, falling back to static data:", err);',
    )
    edit(
        "lib/data-fetchers.ts",
        "    if (dbPost && dbPost.isPublished) {",
        "    if (dbPost) {\n      if (!dbPost.isPublished) return null;",
    )
    edit(
        "components/blog/BlogSection.tsx",
        'import { getRecentPosts } from "@/data/blog";',
        'import { getHomeBlogPosts } from "@/lib/data-fetchers";',
    )
    edit(
        "components/blog/BlogSection.tsx",
        "export function BlogSection() {\n  const posts = getRecentPosts(3);",
        "export async function BlogSection() {\n  const posts = await getHomeBlogPosts();",
    )
    edit("components/blog/BlogSectionClient.tsx", "import type { BlogPost }", "import type { BlogPreview }")
    edit("components/blog/BlogSectionClient.tsx", "posts: BlogPost[];", "posts: BlogPreview[];")

    image_component = r'''import Image, { type ImageProps } from "next/image";

export function BlogImage({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const value = src.trim();
  const local = value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
  let external = false;
  try {
    const url = new URL(value);
    external = url.protocol === "https:" || url.protocol === "http:";
  } catch {
    // Relative paths and unfinished URLs are handled below.
  }
  if (!local && !external) return null;

  return <Image {...props} src={value} unoptimized={external || value.startsWith("/api/files/")} />;
}
'''
    image_path = root / "components/blog/BlogImage.tsx"
    if image_path.exists() and image_path.read_text(encoding="utf-8") != image_component:
        raise ValueError(f"{image_path} already contains different code.")
    updates[image_path] = image_component

    for name, count in (
        ("components/blog/BlogSectionClient.tsx", 1),
        ("components/blog/BlogPageClient.tsx", 1),
        ("components/blog/BlogDetailClient.tsx", 2),
        ("app/admin/blogs/page.tsx", 3),
    ):
        edit(
            name,
            'import Image from "next/image";',
            'import { BlogImage } from "@/components/blog/BlogImage";',
        )
        if "<Image" in read(name):
            edit(name, "<Image", "<BlogImage", count)

    edit("components/blog/BlogDetailClient.tsx", "                    {section.quote && (", """                    {section.image?.src && (
                      <figure className={styles.inlineFigure}>
                        <BlogImage
                          src={section.image.src}
                          alt={section.image.alt}
                          width={1200}
                          height={800}
                          sizes="(max-width: 1080px) 100vw, 880px"
                        />
                        {section.image.caption && <figcaption>{section.image.caption}</figcaption>}
                      </figure>
                    )}

                    {section.quote && (""")
    edit("components/blog/BlogDetail.module.css", ".quoteBlock {", """.inlineFigure {
  margin: 0;
}

.inlineFigure img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 65vh;
  object-fit: contain;
  border-radius: 12px;
}

.inlineFigure figcaption {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: rgb(1 28 91 / 70%);
}

.quoteBlock {""")

    storage = "lib/storage.ts"
    edit(
        storage,
        " * File storage for uploads (blog/gallery images, resumes).",
        " * File storage for uploads (blog/gallery images, resumes).\n"
        " * Blog uploads prefer the BLOG_UPLOADS R2 bucket when configured.",
    )
    edit(storage, "/** Thrown on Cloudflare when the `UPLOADS` KV binding isn't configured. */", """interface BlogUploadsBucket {
  put(key: string, value: ArrayBuffer): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; size: number } | null>;
}

interface UploadBindings {
  BLOG_UPLOADS?: BlogUploadsBucket;
  UPLOADS?: UploadsKV;
}

/** Thrown on Cloudflare when the required storage binding is missing. */""")
    edit(
        storage,
        '  constructor() {\n    super("File storage is not configured (missing UPLOADS KV binding).");',
        """  constructor(folder: UploadFolder) {
    super(folder === "blogs"
      ? "Blog image storage is unavailable. Bind an R2 bucket as BLOG_UPLOADS or a KV namespace as UPLOADS."
      : "File storage is unavailable. Bind a KV namespace as UPLOADS.");""",
    )
    edit(storage, '''function getStore(): UploadsKV | null {
  try {
    const env = getCloudflareContext().env as unknown as { UPLOADS?: UploadsKV };
    return env.UPLOADS ?? null;
  } catch {
    return null; // not running inside a Cloudflare context
  }
}''', '''function getUploadBindings(): UploadBindings | null {
  try {
    return getCloudflareContext().env as unknown as UploadBindings;
  } catch {
    return null;
  }
}''')
    edit(storage, "  const store = getStore();\n  if (store) {\n    await store.put(key, bytes, {",
         """  const bindings = getUploadBindings();
  if (folder === "blogs" && bindings?.BLOG_UPLOADS) {
    await bindings.BLOG_UPLOADS.put(key, bytes);
  } else if (bindings?.UPLOADS) {
    await bindings.UPLOADS.put(key, bytes, {""")
    edit(
        storage,
        "  } else if (isWorkersRuntime()) {\n    throw new StorageNotConfiguredError();",
        "  } else if (bindings || isWorkersRuntime()) {\n    throw new StorageNotConfiguredError(folder);",
    )
    edit(
        storage,
        '  const store = getStore();\n  if (store) {\n    const { value, metadata } = await store.getWithMetadata(key, { type: "stream" });',
        """  const bindings = getUploadBindings();
  if (key.startsWith("blogs/") && bindings?.BLOG_UPLOADS) {
    const object = await bindings.BLOG_UPLOADS.get(key);
    if (object) return { body: object.body, size: object.size };
  }

  if (bindings?.UPLOADS) {
    const { value, metadata } = await bindings.UPLOADS.getWithMetadata(key, { type: "stream" });""",
    )
    edit(storage, "  if (isWorkersRuntime()) return null;", "  if (bindings || isWorkersRuntime()) return null;")

    upload = "app/api/admin/upload/route.ts"
    edit(upload, "    const publicUrl = await storeFile(safeFolder, file);", """    if (safeFolder === "blogs") {
      if (!canAccessMedia(user.role)) {
        return NextResponse.json({ error: "Media team access is required for blog uploads." }, { status: 403 });
      }
      if (ext === ".pdf") {
        return NextResponse.json({ error: "Choose a JPG, PNG, WebP, or GIF image." }, { status: 400 });
      }
    }

    const publicUrl = await storeFile(safeFolder, file);""")
    edit(
        upload,
        '        { error: "File uploads are temporarily unavailable: file storage is not configured yet." },',
        "        { error: error.message },",
    )
    edit("app/api/files/[...key]/route.ts", '''  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }''', '''  if (!file) {
    return NextResponse.json({ error: "Not found" }, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }''')

    editor = "app/admin/blogs/page.tsx"
    edit(editor, 'import Link from "next/link";', '''import Link from "next/link";
import { compressImageToWebP } from "@/lib/clientImageCompress";''')
    edit(editor, "export default function AdminBlogsPage() {", '''const BLOG_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";

async function uploadBlogImage(file: File): Promise<string> {
  const image = file.type === "image/gif" ? file : await compressImageToWebP(file);
  const body = new FormData();
  body.set("file", image);
  body.set("folder", "blogs");

  const response = await fetch("/api/admin/upload", { method: "POST", body });
  const result = await response.json().catch(() => null);
  if (!response.ok || typeof result?.url !== "string") {
    throw new Error(result?.error || `Image upload failed (${response.status}).`);
  }
  return result.url;
}

export default function AdminBlogsPage() {''')
    edit(editor, "  const coverFileInputRef = useRef<HTMLInputElement>(null);", '''  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const uploadBusy = useRef(false);
  const isUploading = uploadingCover || uploadingSectionIdx !== null;

  const closeEditor = () => {
    if (!uploadBusy.current && !isSaving) setIsEditorOpen(false);
  };''')

    text = read(editor)
    marker = "  // Upload Cover Image Handler"
    start = text.index(marker if marker in text else "  const handleUploadCover")
    end = text.index("  const handleAddSection", start)
    updates[root / editor] = text[:start] + r'''  const handleUploadCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file || uploadBusy.current || isSaving) return;
    event.currentTarget.value = "";
    uploadBusy.current = true;
    setUploadingCover(true);
    try {
      setCoverImage(await uploadBlogImage(file));
      setCoverImageAlt(current => current || file.name.replace(/\.[^.]+$/, ""));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Cover image upload failed.");
    } finally {
      uploadBusy.current = false;
      setUploadingCover(false);
    }
  };

  const handleUploadSectionImage = async (event: ChangeEvent<HTMLInputElement>, sectionIdx: number) => {
    const file = event.currentTarget.files?.[0];
    if (!file || uploadBusy.current || isSaving) return;
    event.currentTarget.value = "";
    uploadBusy.current = true;
    setUploadingSectionIdx(sectionIdx);
    try {
      const src = await uploadBlogImage(file);
      setSections(current => current.map((section, index) => index === sectionIdx ? {
        ...section,
        image: { src, alt: file.name.replace(/\.[^.]+$/, "") },
      } : section));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Inline image upload failed.");
    } finally {
      uploadBusy.current = false;
      setUploadingSectionIdx(null);
    }
  };

''' + text[end:]

    edit(
        editor,
        "  const handleRemoveSection = (idx: number) => {",
        "  const handleRemoveSection = (idx: number) => {\n    if (uploadBusy.current) return;",
    )
    edit(
        editor,
        "    e.preventDefault();\n    if (!title.trim()",
        "    e.preventDefault();\n    if (uploadBusy.current || isSaving) return;\n    if (!title.trim()",
    )
    edit(editor, "onClick={() => setIsEditorOpen(false)}", "onClick={closeEditor}", 3)
    edit(editor, "disabled={uploadingCover}", "disabled={isUploading || isSaving}")
    edit(editor, 'accept="image/*"', "accept={BLOG_IMAGE_TYPES}", 2)
    edit(
        editor,
        "                                accept={BLOG_IMAGE_TYPES}",
        "                                accept={BLOG_IMAGE_TYPES}\n"
        "                                disabled={isUploading || isSaving}",
    )
    edit(editor, "                    disabled={isSaving}", "                    disabled={isSaving || isUploading}")
    edit(
        editor,
        '      console.error("Save blog error", err);',
        '      console.error("Save blog error", err);\n'
        '      alert("Could not save the article. Please try again.");',
    )

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update blog wiring. {error}") from None

for path, content in updates.items():
    if not path.exists() or path.read_text(encoding="utf-8") != content:
        path.write_text(content, encoding="utf-8")
        print(f"Updated {path}")
