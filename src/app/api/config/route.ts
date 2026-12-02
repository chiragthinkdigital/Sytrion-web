import { NextResponse } from "next/server";
import { getCareerPageEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const careerPageEnabled = await getCareerPageEnabled();
  return NextResponse.json(
    { careerPageEnabled },
    { headers: { "Cache-Control": "no-store" } }
  );
}
