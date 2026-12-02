import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getCareerPageEnabled, setCareerPageEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const careerPageEnabled = await getCareerPageEnabled();
  return NextResponse.json({ careerPageEnabled });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const careerPageEnabled = (body as { careerPageEnabled?: unknown } | null)
    ?.careerPageEnabled;
  if (typeof careerPageEnabled !== "boolean") {
    return NextResponse.json(
      { error: "careerPageEnabled must be a boolean." },
      { status: 400 }
    );
  }

  try {
    await setCareerPageEnabled(careerPageEnabled);
    return NextResponse.json({ success: true, careerPageEnabled });
  } catch (err) {
    console.error("Unable to save career page setting:", err);
    return NextResponse.json(
      { error: "Unable to save setting. Please try again later." },
      { status: 500 }
    );
  }
}
