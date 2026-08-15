import { NextResponse } from "next/server";
import { getPublicWorkerProfile } from "@/lib/worker-profile";

// Intermediary read for the public profile. Firestore security rules deny
// unauthenticated reads entirely (see firestore.rules) — this route (like
// the /perfil page) goes through getPublicWorkerProfile(), which uses the
// Admin SDK server-side and hand-picks only the fields an emergency profile
// needs, so the full worker document (and full collection) is never exposed
// to the client.
export async function GET(
  _request: Request,
  context: { params: Promise<{ workerId: string }> },
) {
  const { workerId } = await context.params;
  const result = await getPublicWorkerProfile(workerId);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (result.status === "inactive") {
    return NextResponse.json({ active: false }, { status: 200 });
  }

  return NextResponse.json(result.profile, {
    headers: { "Cache-Control": "no-store" },
  });
}
