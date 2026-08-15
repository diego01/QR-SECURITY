import "server-only";
import { getAdminDb } from "@/lib/firebase-admin";
import type { PublicWorkerProfile } from "@/types/worker";

export type PublicProfileResult =
  | { status: "ok"; profile: PublicWorkerProfile }
  | { status: "not_found" }
  | { status: "inactive" };

// Shared gatekeeper: the only place that turns a raw Firestore worker
// document into what the public profile is allowed to see. Used by both the
// /perfil/[workerId] server component (direct read, no network hop) and the
// /api/workers/[workerId] route (for any other consumer of the public JSON).
export async function getPublicWorkerProfile(
  workerId: string,
): Promise<PublicProfileResult> {
  const snapshot = await getAdminDb().collection("workers").doc(workerId).get();

  if (!snapshot.exists) {
    return { status: "not_found" };
  }

  const data = snapshot.data()!;

  if (data.active === false) {
    return { status: "inactive" };
  }

  const profile: PublicWorkerProfile = {
    fullName: data.fullName ?? "",
    company: data.company ?? "",
    role: data.role ?? "",
    bloodType: data.bloodType ?? "",
    allergies: Array.isArray(data.allergies) ? data.allergies : [],
    emergencyContacts: Array.isArray(data.emergencyContacts)
      ? data.emergencyContacts
      : [],
    certifications: Array.isArray(data.certifications)
      ? data.certifications
      : [],
    insurance: {
      coverageType: data.insurance?.coverageType ?? "",
      insurer: data.insurance?.insurer ?? "",
    },
    assignedPPE: Array.isArray(data.assignedPPE) ? data.assignedPPE : [],
    photoUrl: data.photoUrl || undefined,
    active: true,
  };

  return { status: "ok", profile };
}
