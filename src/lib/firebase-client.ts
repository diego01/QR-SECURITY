import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { initializeFirestore, type Firestore } from "firebase/firestore";

// Client-side Firebase SDK. Only used inside the authenticated /admin panel
// (Firebase Auth + Firestore reads/writes for workers, gated by
// firestore.rules). The public /perfil/[workerId] page never imports this —
// it reads through getPublicWorkerProfile(), which uses firebase-admin.
//
// Initialization is lazy: Next.js executes "use client" page modules once
// server-side too (to prerender them), and firebase/auth validates the API
// key eagerly on getAuth(), which would fail that prerender before real env
// vars are configured. Lazy getters defer that call to actual browser use.
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps().length > 0 ? getApps()[0]! : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!authInstance) {
    authInstance = getAuth(getFirebaseApp());
  }
  return authInstance;
}

export function getDb(): Firestore {
  if (!dbInstance) {
    // Optional fields (e.g. photoUrl left blank) come through as `undefined`
    // from the admin form; Firestore's default setDoc() throws on those
    // instead of just omitting them, so this is required for saves to work.
    dbInstance = initializeFirestore(getFirebaseApp(), {
      ignoreUndefinedProperties: true,
    });
  }
  return dbInstance;
}
