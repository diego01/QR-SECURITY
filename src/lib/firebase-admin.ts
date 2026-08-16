import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

// Server-only Firebase Admin SDK. Used exclusively by server code that reads
// the full worker document (see src/lib/worker-profile.ts) so the public
// profile page never needs open Firestore read rules — every public read
// goes through code that hand-picks which fields to return.

// Different hosts store this value differently — Vercel's UI, a plain
// .env.local line, or a copy/paste can each end up with literal "\n"
// escape sequences, real CRLF line breaks, or stray wrapping quotes. This
// normalizes all of those into an actual multi-line PEM string.
function normalizePrivateKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n").replace(/\r\n/g, "\n").trim();
}

// Initialization is lazy (only runs inside getAdminDb(), not at module load)
// because Next.js imports this module while collecting page data at build
// time, before .env.local / Vercel env vars are necessarily available; an
// eager throw there would fail the build itself instead of just a request.
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    const missing = [
      !projectId && "FIREBASE_PROJECT_ID",
      !clientEmail && "FIREBASE_CLIENT_EMAIL",
      !privateKey && "FIREBASE_PRIVATE_KEY",
    ].filter(Boolean);
    throw new Error(
      `Faltan o están vacías estas variables de entorno de Firebase Admin: ${missing.join(", ")}.`,
    );
  }

  if (!privateKey.includes("-----BEGIN PRIVATE KEY-----") || !privateKey.includes("-----END PRIVATE KEY-----")) {
    throw new Error(
      "FIREBASE_PRIVATE_KEY no tiene el formato PEM esperado (debe incluir las líneas -----BEGIN/END PRIVATE KEY-----). " +
        "Revisa que el valor pegado en Vercel sea exactamente el de private_key del JSON de la cuenta de servicio, sin comillas envolventes.",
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
