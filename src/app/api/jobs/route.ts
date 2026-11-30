import { NextResponse } from "next/server";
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
