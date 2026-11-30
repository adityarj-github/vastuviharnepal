cd /home/daya/Projects/vastuvihar/new/vastu-vihar-nepal
python3 - <<'PY'
from pathlib import Path

updates = {}


def read(name):
    path = Path("src") / name
    if path not in updates:
        updates[path] = path.read_text(encoding="utf-8")
    return updates[path]


def put(name, source):
    read(name)
    updates[Path("src") / name] = source


def edit(name, old, new):
    source = read(name)
    if new in source:
        return
    if source.count(old) != 1:
        raise ValueError(f"{name}: expected one match for {old!r}")
    put(name, source.replace(old, new, 1))


apply_route = '''import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile, getExtension, parseKey, storeFile, StorageNotConfiguredError } from "@/lib/storage";

const PREFIX = "/api/files/";
const RESUME_TYPES = [".pdf", ".docx", ".doc", ".jpg", ".jpeg", ".png", ".webp"];
const unavailable = () => NextResponse.json(
  { error: "This opening is closed or unavailable. Choose a current opening." },
  { status: 409 },
);

export async function POST(request: Request) {
  let newResumeKey: string | undefined;
  try {
    const multipart = request.headers.get("content-type")?.includes("multipart/form-data");
    const form = multipart ? await request.formData() : null;
    const json = form ? null : await request.json();
    const field = (name: string, limit: number) =>
      String((form ? form.get(name) : json?.[name]) ?? "").trim().slice(0, limit);

    const fullName = field("fullName", 100);
    const email = field("email", 120).toLowerCase();
    const phone = field("phone", 30);
    const location = field("location", 100);
    let position = field("position", 100);
    const jobOpeningId = field("jobOpeningId", 100);

    if (!fullName || !email || !phone || (!position && !jobOpeningId)) {
      return NextResponse.json({ error: "Name, email, phone and position are required." }, { status: 400 });
    }

    const openApplication = field("applicationType", 20) === "open" ||
      /open application/i.test(position);
    let job = jobOpeningId
      ? await prisma.jobOpening.findUnique({ where: { id: jobOpeningId } })
      : null;

    if (jobOpeningId && !job?.isOpen) return unavailable();
    if (!jobOpeningId && !openApplication) {
      const matches = await prisma.jobOpening.findMany({
        where: { OR: [{ title: position }, { jobId: position }, { id: position }] },
        take: 2,
      });
      if (matches.length > 1 || (matches.length === 1 && !matches[0].isOpen)) return unavailable();
      job = matches[0] ?? null;
      if (form && !job) return unavailable();
    }
    if (job) position = job.title;

    const portfolioUrl = field("portfolioUrl", 300);
    if (portfolioUrl) {
      let url: URL;
      try {
        url = new URL(portfolioUrl);
      } catch {
        return NextResponse.json({ error: "Enter a valid portfolio URL." }, { status: 400 });
      }
      if (!["http:", "https:"].includes(url.protocol)) {
        return NextResponse.json({ error: "Enter a valid portfolio URL." }, { status: 400 });
      }
    }

    let resumeUrl = field("resumeUrl", 300);
    let resumeFileName = field("resumeFileName", 100);
    if (form) {
      const file = form.get("resume");
      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json({ error: "Please attach your resume." }, { status: 400 });
      }
      if (file.size > 10 * 1024 * 1024 || !RESUME_TYPES.includes(getExtension(file.name))) {
        return NextResponse.json({ error: "Attach a PDF, Word document, JPG, PNG or WebP under 10 MB." }, { status: 400 });
      }
      resumeFileName = file.name.slice(0, 100);
      resumeUrl = await storeFile("resumes", file);
      newResumeKey = resumeUrl.slice(PREFIX.length);
    } else if (!resumeUrl.startsWith(PREFIX) || parseKey(resumeUrl.slice(PREFIX.length)) !== "resumes") {
      resumeUrl = "";
      resumeFileName = "";
    }

    const currentOrg = field("currentOrg", 160);
    const noticePeriod = field("noticePeriod", 80);
    const coverNote = [
      currentOrg ? `Current organization: ${currentOrg}` : "",
      noticePeriod ? `Notice period: ${noticePeriod}` : "",
      field("coverNote", 3000),
    ].filter(Boolean).join("\\n\\n");

    const application = await prisma.jobApplication.create({
      data: {
        fullName, email, phone, location, position,
        department: (job?.department ?? field("department", 100)) || null,
        experience: field("experience", 60),
        portfolioUrl: portfolioUrl || null,
        coverNote: coverNote || null,
        resumeUrl: resumeUrl || null,
        resumeFileName: resumeFileName || null,
        ...(job ? { jobOpening: { connect: { id: job.id, isOpen: true } } } : {}),
      },
    });
    return NextResponse.json({ success: true, applicationId: application.id }, { status: 201 });
  } catch (error) {
    if (newResumeKey) {
      await deleteStoredFile(newResumeKey).catch(err => console.error("Resume cleanup failed:", err));
    }
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: "Resume uploads are temporarily unavailable. Please try again later." }, { status: 503 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") return unavailable();
    console.error("Job application submission error:", error);
    return NextResponse.json({ error: "Failed to submit application. Please try again." }, { status: 500 });
  }
}
'''

try:
    loader = "lib/data-fetchers.ts"
    edit(loader, 'import { careerPageData, type JobOpening } from "@/data/career";',
         'import type { JobOpening } from "@/data/career";')
    source = read(loader)
    start = source.index("export async function getLiveJobOpenings()")
    end = source.index("\n}", start) + len("\n}")
    put(loader, source[:start] + '''export async function getLiveJobOpenings(): Promise<(JobOpening & { jobId: string })[]> {
  const jobs = await prisma.jobOpening.findMany({
    where: { isOpen: true },
    orderBy: { createdAt: "desc" },
  });
  return jobs.map(job => ({
    id: job.id,
    jobId: job.jobId,
    title: job.title,
    department: job.department,
    type: job.type,
    location: job.location,
    description: job.description,
    jobDescription: parseStringList(job.jobDescription),
    requirements: parseStringList(job.requirements),
  }));
}''' + (source[end:] or "\n"))

    put("app/api/jobs/route.ts", '''import { NextResponse } from "next/server";
import { getLiveJobOpenings } from "@/lib/data-fetchers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const jobs = await getLiveJobOpenings();
    const openings = jobs.map(({ id: dbId, jobId, ...job }) => ({ ...job, id: jobId || dbId, dbId }));
    return NextResponse.json({ openings });
  } catch (error) {
    console.error("Fetch jobs error:", error);
    return NextResponse.json({ error: "Failed to fetch job openings" }, { status: 500 });
  }
}
''')
    put("app/api/jobs/apply/route.ts", apply_route)

    career = "components/career-page/CareerPageClient.tsx"
    edit(career, "  const openings = initialOpenings && initialOpenings.length > 0 ? initialOpenings : careerPageData.openings;",
         "  const openings = initialOpenings ?? [];")
    edit(career, "/career/apply?position=${encodeURIComponent(job.title)}",
         "/career/apply?job=${encodeURIComponent(job.id)}")
    edit(career, '          <div className={styles.jobsList}>',
         '''          {openings.length === 0 && <p>There are currently no open positions.</p>}
          <div className={styles.jobsList}>''')

    form = "components/career-page/CareerApplyClient.tsx"
    source = read(form)
    marker = "  const searchParams = useSearchParams();"
    start = source.index(marker if marker in source else "  const search = useSearchParams();")
    end = source.index("  const [experience, setExperience]", start)
    put(form, source[:start] + '''  const search = useSearchParams();
  const urlJob = search.get("job");
  const urlTitle = search.get("position");
  const openings = initialOpenings ?? [];
  const titleMatches = openings.filter(job => job.title.toLowerCase() === urlTitle?.toLowerCase());
  const linkedJob = urlJob
    ? openings.find(job => job.id === urlJob)
    : titleMatches.length === 1 ? titleMatches[0] : undefined;
  const generalTitle = "General / Open Application";
  const isLegacyOpen = !urlJob && urlTitle?.toLowerCase() === generalTitle.toLowerCase();
  const unavailable = Boolean((urlJob || (urlTitle && !isLegacyOpen)) && !linkedJob);

  const positionOptions = [
    ...openings.map(job => ({ id: job.id, title: job.title })),
    { id: "", title: generalTitle },
  ];
  const [jobId, setJobId] = useState(isLegacyOpen ? "" : openings[0]?.id ?? "");
  const selectedJob = linkedJob ?? openings.find(job => job.id === jobId);
  const position = selectedJob?.title ?? generalTitle;
  const isJobLocked = Boolean(linkedJob);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
''' + source[end:])
    edit(form, '      if (selectedJob?.department) {\n        formData.append("department", selectedJob.department);\n      }',
         '''      if (selectedJob) formData.append("jobOpeningId", selectedJob.id);
      else formData.append("applicationType", "open");''')
    edit(form, '    setPosition(initialPosition);', '    setJobId(openings[0]?.id ?? "");')
    edit(form, 'onClick={() => setPosition(job.title)}', 'onClick={() => setJobId(job.id)}')
    edit(form, 'const isSelected = position === opt;', 'const isSelected = jobId === opt.id;')
    edit(form, 'key={opt}\n                                      type="button"\n                                      role="option"\n                                      aria-selected={isSelected}\n                                      className={`${styles.dropdownOption} ${isSelected ? styles.dropdownOptionActive : ""}`}\n                                      onClick={() => {\n                                        setPosition(opt);',
         'key={opt.id}\n                                      type="button"\n                                      role="option"\n                                      aria-selected={isSelected}\n                                      className={`${styles.dropdownOption} ${isSelected ? styles.dropdownOptionActive : ""}`}\n                                      onClick={() => {\n                                        setJobId(opt.id);')
    edit(form, '<span>{opt}</span>\n                                      {isSelected',
         '<span>{opt.title}</span>\n                                      {isSelected')
    edit(form, '    e.preventDefault();\n    setSubmitError(null);',
         '    e.preventDefault();\n    if (unavailable || isSubmitting) return;\n    setSubmitError(null);')
    edit(form, '                  {submitError && (', '''                  {unavailable && (
                    <p className={styles.consentError} role="alert">
                      This opening is unavailable. <Link href="/career">View current openings</Link>.
                    </p>
                  )}
                  {submitError && (''')
    edit(form, 'disabled={isSubmitting}', 'disabled={isSubmitting || unavailable}')

    edit("components/career-page/OpenApplicationClient.tsx", '      formData.append("position", formattedPosition);',
         '      formData.append("position", formattedPosition);\n      formData.append("applicationType", "open");')

    storage = "lib/storage.ts"
    if "function getStore():" in read(storage):
        edit(storage, "function getStore(): UploadsKV | null {", "function getUploadBindings(): UploadBindings | null {")
        edit(storage, "    const env = getCloudflareContext().env as unknown as { UPLOADS?: UploadsKV };\n    return env.UPLOADS ?? null;",
             "    return getCloudflareContext().env as unknown as UploadBindings;")
        edit(storage, "/** Thrown on Cloudflare when the `UPLOADS` KV binding isn't configured. */", '''interface BlogUploadsBucket {
  put(key: string, value: ArrayBuffer): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; size: number } | null>;
}

interface UploadBindings {
  BLOG_UPLOADS?: BlogUploadsBucket;
  UPLOADS?: UploadsKV;
}

/** Thrown on Cloudflare when the `UPLOADS` KV binding isn't configured. */''')
        edit(storage, "  const store = getStore();\n  if (store) {\n    await store.put",
             '  const bindings = getUploadBindings();\n  if (folder === "blogs" && bindings?.BLOG_UPLOADS) {\n    await bindings.BLOG_UPLOADS.put(key, bytes);\n  } else if (bindings?.UPLOADS) {\n    await bindings.UPLOADS.put')
        edit(storage, "  const store = getStore();\n  if (store) {\n    const { value, metadata } = await store.getWithMetadata",
             '  const bindings = getUploadBindings();\n  if (key.startsWith("blogs/") && bindings?.BLOG_UPLOADS) {\n    const object = await bindings.BLOG_UPLOADS.get(key);\n    if (object) return { body: object.body, size: object.size };\n  }\n\n  if (bindings?.UPLOADS) {\n    const { value, metadata } = await bindings.UPLOADS.getWithMetadata')
        edit(storage, "  } else if (isWorkersRuntime()) {", "  } else if (bindings || isWorkersRuntime()) {")
        edit(storage, "  if (isWorkersRuntime()) return null;", "  if (bindings || isWorkersRuntime()) return null;")

    edit(storage, "interface UploadsKV {\n", "interface UploadsKV {\n  delete(key: string): Promise<void>;\n")
    edit(storage, "interface BlogUploadsBucket {\n", "interface UploadsBucket {\n  delete(key: string): Promise<void>;\n")
    edit(storage, "  BLOG_UPLOADS?: BlogUploadsBucket;", "  BLOG_UPLOADS?: UploadsBucket;\n  RESUME_UPLOADS?: UploadsBucket;")
    edit(storage, '/** Stores a file and returns its public path', '''function uploadBucket(bindings: UploadBindings | null, folder: UploadFolder | null) {
  if (folder === "blogs") return bindings?.BLOG_UPLOADS;
  if (folder === "resumes") return bindings?.RESUME_UPLOADS;
}

export async function deleteStoredFile(key: string): Promise<void> {
  const folder = parseKey(key);
  if (!folder) return;
  const bindings = getUploadBindings();
  const bucket = uploadBucket(bindings, folder);
  if (bucket) await bucket.delete(key);
  else if (bindings?.UPLOADS) await bindings.UPLOADS.delete(key);
  else if (!bindings && !isWorkersRuntime()) {
    const { unlink } = await import("node:fs/promises");
    const path = await import("node:path");
    await unlink(path.join(process.cwd(), LOCAL_DIR, key));
  }
}

/** Stores a file and returns its public path''')
    edit(storage, '  if (folder === "blogs" && bindings?.BLOG_UPLOADS) {\n    await bindings.BLOG_UPLOADS.put(key, bytes);',
         '  const bucket = uploadBucket(bindings, folder);\n  if (bucket) {\n    await bucket.put(key, bytes);')
    edit(storage, '  if (key.startsWith("blogs/") && bindings?.BLOG_UPLOADS) {\n    const object = await bindings.BLOG_UPLOADS.get(key);',
         '  const bucket = uploadBucket(bindings, parseKey(key));\n  if (bucket) {\n    const object = await bucket.get(key);')

    applications_api = "app/api/admin/applications/route.ts"
    edit(applications_api, '    const status = searchParams.get("status");',
         '    const status = searchParams.get("status");\n    const job = searchParams.get("job");')
    edit(applications_api, '    const whereClause: Record<string, unknown> = {};',
         '    const whereClause: Record<string, unknown> = {};\n    if (job) whereClause.jobOpeningId = job;')
    edit(applications_api, '    return NextResponse.json({ applications });',
         '    return NextResponse.json({ applications }, { headers: { "Cache-Control": "private, no-store" } });')

    admin_jobs = "app/admin/jobs/page.tsx"
    edit(admin_jobs, 'import { useEffect, useState } from "react";',
         'import { useEffect, useState } from "react";\nimport Link from "next/link";')
    edit(admin_jobs, '''                      <span style={{ fontWeight: 700, color: "#08aaec", fontSize: "0.9rem" }}>
                        {job._count?.applications || 0}
                      </span>''', '''                      <Link href={`/admin/applications?job=${encodeURIComponent(job.id)}`}
                        aria-label={`View applications for ${job.title}`}
                        style={{ fontWeight: 700, color: "#0878b0", fontSize: "0.9rem" }}>
                        {job._count?.applications ?? 0}
                      </Link>''')
    source = read(admin_jobs)
    handler = source.index("  const handleSubmit =")
    start = source.index("    try {", handler)
    end = source.index("    } finally {", start)
    put(admin_jobs, source[:start] + '''    try {
      const endpoint = editingJob ? `/api/admin/jobs/${editingJob.id}` : "/api/admin/jobs";
      const res = await fetch(endpoint, {
        method: editingJob ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.job) throw new Error(data?.error || "Could not save the opening.");
      setJobs((prev) => editingJob
        ? prev.map((job) => job.id === editingJob.id ? { ...job, ...data.job } : job)
        : [data.job, ...prev]);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to save job opening", err);
      alert(err instanceof Error ? err.message : "Could not save the opening.");
''' + source[end:])

    admin_apps = "app/admin/applications/page.tsx"
    edit(admin_apps, '  const [isLoading, setIsLoading] = useState(true);',
         '  const [isLoading, setIsLoading] = useState(true);\n  const [jobFilter, setJobFilter] = useState("");\n  const [loadError, setLoadError] = useState("");')
    edit(admin_apps, '      const params = new URLSearchParams();', '''      setLoadError("");
      const params = new URLSearchParams();
      const job = new URLSearchParams(window.location.search).get("job") || "";
      setJobFilter(job);
      if (job) params.set("job", job);''')
    edit(admin_apps, '      const res = await fetch(`/api/admin/applications?${params.toString()}`);\n      if (res.ok) {\n        const data = await res.json();\n        setApplications(data.applications || []);\n      }',
         '''      const res = await fetch(`/api/admin/applications?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load applications.");
      setApplications(data.applications || []);''')
    edit(admin_apps, '      console.error("Failed to load applications", err);',
         '      console.error("Failed to load applications", err);\n      setLoadError(err instanceof Error ? err.message : "Could not load applications.");')
    edit(admin_apps, '      {/* Applications Table */}', '''      {jobFilter && <a href="/admin/applications">Show applications for all openings</a>}
      {loadError && <p role="alert">{loadError}</p>}

      {/* Applications Table */}''')

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not connect Careers. {error}") from None

for path, contents in updates.items():
    if path.read_text(encoding="utf-8") != contents:
        path.write_text(contents, encoding="utf-8")
        print(f"Updated {path}")
PY
npx tsc --noEmit
