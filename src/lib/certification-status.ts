import type { Certification, CertificationStatus } from "@/types/worker";

const SOON_THRESHOLD_DAYS = 30;

export type DisplayCertificationStatus = CertificationStatus | "vence_pronto";

/**
 * Derives the display status from expiryDate rather than trusting a stored
 * status string, so badges stay correct even if a record goes unedited.
 */
export function getCertificationDisplayStatus(
  certification: Pick<Certification, "expiryDate">,
  now: Date = new Date(),
): DisplayCertificationStatus {
  const expiry = new Date(certification.expiryDate);
  const diffMs = expiry.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays < 0) return "vencida";
  if (diffDays <= SOON_THRESHOLD_DAYS) return "vence_pronto";
  return "vigente";
}

export function computeCertificationStatus(
  certification: Pick<Certification, "expiryDate">,
  now: Date = new Date(),
): CertificationStatus {
  const expiry = new Date(certification.expiryDate);
  return expiry.getTime() < now.getTime() ? "vencida" : "vigente";
}
