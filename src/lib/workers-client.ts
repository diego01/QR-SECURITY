import "client-only";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase-client";
import { generateWorkerId } from "@/lib/worker-id";
import { computeCertificationStatus } from "@/lib/certification-status";
import type { Worker, WorkerInput } from "@/types/worker";

const COLLECTION = "workers";

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === "string") return value;
  return new Date().toISOString();
}

function docToWorker(id: string, data: DocumentData): Worker {
  return {
    id,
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
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
    active: data.active !== false,
  };
}

// Re-derives each certification's status from its expiry date at write time,
// so the stored field never drifts from reality just because nobody re-saved
// the record after it expired.
function normalizeInput(input: WorkerInput): WorkerInput {
  return {
    ...input,
    certifications: input.certifications.map((cert) => ({
      ...cert,
      status: computeCertificationStatus(cert),
    })),
  };
}

export async function listWorkers(): Promise<Worker[]> {
  const q = query(collection(getDb(), COLLECTION), orderBy("fullName"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => docToWorker(d.id, d.data()));
}

export async function getWorker(id: string): Promise<Worker | null> {
  const snapshot = await getDoc(doc(getDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return docToWorker(snapshot.id, snapshot.data());
}

export async function createWorker(input: WorkerInput): Promise<string> {
  const id = generateWorkerId();
  await setDoc(doc(getDb(), COLLECTION, id), {
    ...normalizeInput(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateWorker(
  id: string,
  input: WorkerInput,
): Promise<void> {
  await setDoc(
    doc(getDb(), COLLECTION, id),
    {
      ...normalizeInput(input),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function deleteWorker(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), COLLECTION, id));
}
