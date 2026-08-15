export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export type CertificationStatus = "vigente" | "vencida";

export interface Certification {
  name: string;
  issuedDate: string; // ISO date string (yyyy-mm-dd)
  expiryDate: string; // ISO date string (yyyy-mm-dd)
  status: CertificationStatus;
}

export interface Insurance {
  coverageType: string;
  insurer: string;
}

export const PPE_OPTIONS = [
  "Casco",
  "Lentes",
  "Guantes",
  "Chaleco",
  "Botas",
  "Arnés",
  "Protector auditivo",
  "Respirador",
] as const;

export interface Worker {
  id: string;
  fullName: string;
  company: string;
  role: string;
  bloodType: string;
  allergies: string[];
  emergencyContacts: EmergencyContact[];
  certifications: Certification[];
  insurance: Insurance;
  assignedPPE: string[];
  photoUrl?: string;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
  active: boolean;
}

// Fields the admin form collects; id/createdAt/updatedAt are system-managed.
export type WorkerInput = Omit<Worker, "id" | "createdAt" | "updatedAt">;

// Only the fields shown on the public emergency profile.
export interface PublicWorkerProfile {
  fullName: string;
  company: string;
  role: string;
  bloodType: string;
  allergies: string[];
  emergencyContacts: EmergencyContact[];
  certifications: Certification[];
  insurance: Insurance;
  assignedPPE: string[];
  photoUrl?: string;
  active: boolean;
}
