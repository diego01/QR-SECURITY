import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

// Server-only Firebase Admin SDK. Used exclusively by server code that reads
// the full worker document (see src/lib/worker-profile.ts) so the public
// profile page never needs open Firestore read rules — every public read
// goes through code that hand-picks which fields to return.
//
// Initialization is lazy (only runs inside getAdminDb(), not at module load)
// because Next.js imports this module while collecting page data at build
// time, before .env.local / Vercel env vars are necessarily available; an
// eager throw there would fail the build itself instead of just a request.
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    const missing = [
      !projectId && "FIREBASE_PROJECT_ID",
      !clientEmail && "FIREBASE_CLIENT_EMAIL",
      !privateKey && "FIREBASE_PRIVATE_KEY",
    ].filter(Boolean);
    // Reports exactly which var(s) are empty and their lengths (never the
    // values themselves) — a generic combined message isn't enough to
    // debug a Vercel dashboard that visually shows all three as "set".
    throw new Error(
      `Faltan o están vacías estas variables de entorno de Firebase Admin: ${missing.join(", ")}. ` +
        `Longitudes actuales -> projectId:${projectId?.length ?? 0} clientEmail:${clientEmail?.length ?? 0} privateKey:${privateKey?.length ?? 0}.`,
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

let cachedDb: Firestore | null = null;

export function getAdminDb(): Firestore {
  if (!cachedDb) {
    cachedDb = getFirestore(getAdminApp());
  }
  return cachedDb;
}
