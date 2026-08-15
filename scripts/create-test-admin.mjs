// One-off: creates a throwaway admin user for local testing.
// Usage: node --env-file=.env.local scripts/create-test-admin.mjs
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });

const email = "test-admin@qr-seguridad.local";
const password = "Test1234!";

try {
  const existing = await getAuth().getUserByEmail(email);
  await getAuth().updateUser(existing.uid, { password });
  console.log("Usuario ya existía, contraseña actualizada.");
} catch {
  await getAuth().createUser({ email, password });
  console.log("Usuario creado.");
}

console.log(`email: ${email}`);
console.log(`password: ${password}`);
process.exit(0);
