import { NextResponse } from "next/server";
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
    ].filter(Boolean).join("\n\n");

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
