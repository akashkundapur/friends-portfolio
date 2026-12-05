import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { getDashboardPortfolio } from "@/lib/data/dashboard";

/** Downloads the whole portfolio as a JSON backup. */
export async function GET() {
  const { supabase } = await requireOwner();
  const { profile, skills, projects, experience, education, testimonials } =
    await getDashboardPortfolio(supabase);

  const body = JSON.stringify(
    { version: 1, exported_at: new Date().toISOString(), profile, skills, projects, experience, education, testimonials },
    null,
    2,
  );

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
