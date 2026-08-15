// Seeds a few sample workers into Firestore for local testing.
//
// Usage (from the project root, after filling in .env.local):
//   node --env-file=.env.local scripts/seed.mjs
//
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { customAlphabet } from "nanoid";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    "Faltan FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY. Revisa .env.local.",
  );
  process.exit(1);
}

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore();

const generateId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 8);

const now = Timestamp.now();
const in6Months = Timestamp.fromDate(new Date(Date.now() + 1000 * 60 * 60 * 24 * 180));
const in20Days = Timestamp.fromDate(new Date(Date.now() + 1000 * 60 * 60 * 24 * 20));
const past = Timestamp.fromDate(new Date(Date.now() - 1000 * 60 * 60 * 24 * 30));
const iso = (ts) => ts.toDate().toISOString().slice(0, 10);

const sampleWorkers = [
  {
    fullName: "Carlos Mendoza Ríos",
    company: "Constructora Andina S.A.C.",
    role: "Operario de andamios",
    bloodType: "O+",
    allergies: ["Penicilina"],
    emergencyContacts: [
      { name: "Rosa Mendoza", relationship: "Madre", phone: "+51987654321" },
      { name: "Luis Ríos", relationship: "Hermano", phone: "+51987654322" },
    ],
    certifications: [
      {
        name: "Trabajo en altura",
        issuedDate: iso(past),
        expiryDate: iso(in6Months),
        status: "vigente",
      },
      {
        name: "Espacios confinados",
        issuedDate: iso(past),
        expiryDate: iso(in20Days),
        status: "vigente",
      },
    ],
    insurance: { coverageType: "Seguro complementario de trabajo de riesgo", insurer: "Rímac" },
    assignedPPE: ["Casco", "Arnés", "Guantes", "Chaleco", "Botas"],
    active: true,
  },
  {
    fullName: "Ana Torres Vega",
    company: "Telecom Perú",
    role: "Técnica de fibra óptica",
    bloodType: "A-",
    allergies: [],
    emergencyContacts: [
      { name: "Jorge Torres", relationship: "Padre", phone: "+51912345678" },
    ],
    certifications: [
      {
        name: "Trabajo en altura",
        issuedDate: iso(past),
        expiryDate: iso(past),
        status: "vencida",
      },
    ],
    insurance: { coverageType: "Seguro complementario de trabajo de riesgo", insurer: "Pacífico" },
    assignedPPE: ["Casco", "Lentes", "Guantes", "Chaleco"],
    active: true,
  },
  {
    fullName: "Miguel Ángel Quispe",
    company: "Constructora Andina S.A.C.",
    role: "Soldador",
    bloodType: "B+",
    allergies: ["Polvo", "Látex"],
    emergencyContacts: [
      { name: "Elena Quispe", relationship: "Esposa", phone: "+51998877665" },
    ],
    certifications: [],
    insurance: { coverageType: "Seguro complementario de trabajo de riesgo", insurer: "Rímac" },
    assignedPPE: ["Casco", "Lentes", "Guantes", "Protector auditivo", "Respirador"],
    active: false,
  },
];

for (const worker of sampleWorkers) {
  const id = generateId();
  await db
    .collection("workers")
    .doc(id)
    .set({ ...worker, createdAt: now, updatedAt: now });
  console.log(`Creado: ${worker.fullName} → /perfil/${id}`);
}

console.log("\nListo. Abre cualquiera de las URLs de arriba para ver el perfil de prueba.");
process.exit(0);
