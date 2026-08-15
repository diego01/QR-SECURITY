"use client";

import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Building2,
  Droplet,
  Phone,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Umbrella,
  User,
  Users,
} from "lucide-react";
import type { PublicWorkerProfile } from "@/types/worker";
import { getPpeIcon } from "@/lib/ppe-icons";
import { useAppLocale } from "@/i18n/LocaleProvider";
import {
  getCertificationDisplayStatus,
  type DisplayCertificationStatus,
} from "@/lib/certification-status";

function formatDate(dateStr: string, locale: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  // dateStr is a date-only value (yyyy-mm-dd), parsed as UTC midnight.
  // Formatting must stay in UTC too, otherwise a negative-offset timezone
  // (e.g. Peru, UTC-5) rolls it back to the previous calendar day.
  return date.toLocaleDateString(locale === "en" ? "en-US" : "es-PE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function CertBadge({ status }: { status: DisplayCertificationStatus }) {
  const t = useTranslations("profile");
  const config: Record<
    DisplayCertificationStatus,
    { label: string; className: string; Icon: typeof ShieldCheck }
  > = {
    vigente: {
      label: t("certValid"),
      className: "bg-green-100 text-green-800",
      Icon: ShieldCheck,
    },
    vence_pronto: {
      label: t("certSoon"),
      className: "bg-amber-100 text-amber-800",
      Icon: ShieldAlert,
    },
    vencida: {
      label: t("certExpired"),
      className: "bg-red-100 text-red-800",
      Icon: ShieldX,
    },
  };

  const { label, className, Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

function SectionCard({
  icon: Icon,
  title,
  children,
  accent,
}: {
  icon: typeof Droplet;
  title: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <section
      className={`rounded-2xl border p-4 shadow-sm ${
        accent
          ? "border-red-200 bg-red-50"
          : "border-zinc-200 bg-white"
      }`}
    >
      <h2
        className={`mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide ${
          accent ? "text-red-800" : "text-zinc-500"
        }`}
      >
        <Icon
          className={`h-4 w-4 ${accent ? "text-red-700" : "text-zinc-400"}`}
          aria-hidden="true"
        />
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ProfileView({ profile }: { profile: PublicWorkerProfile }) {
  const t = useTranslations("profile");
  const { locale } = useAppLocale();

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 pt-16 pb-8">
      {/* Header */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        {profile.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- photoUrl is an arbitrary admin-entered URL, not a fixed set of remote hosts
          <img
            src={profile.photoUrl}
            alt={profile.fullName}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-zinc-100">
            <User className="h-8 w-8 text-zinc-400" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-zinc-900">
            {profile.fullName}
          </h1>
          <p className="flex items-center gap-1 truncate text-sm text-zinc-500">
            <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {profile.company} &middot; {profile.role}
          </p>
        </div>
      </div>

      {/* Critical medical data — most prominent block */}
      <SectionCard icon={Droplet} title={t("medicalTitle")} accent>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-medium text-red-700/80">
              {t("bloodType")}
            </p>
            <p className="text-2xl font-extrabold text-red-900">
              {profile.bloodType || "—"}
            </p>
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1 text-xs font-medium text-red-700/80">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              {t("allergies")}
            </p>
            {profile.allergies.length > 0 ? (
              <ul className="text-sm font-semibold text-red-900">
                {profile.allergies.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-red-900/70">{t("noAllergies")}</p>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Emergency contacts */}
      <SectionCard icon={Users} title={t("contactsTitle")}>
        {profile.emergencyContacts.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {profile.emergencyContacts.map((contact, i) => (
              <li
                key={`${contact.name}-${i}`}
                className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-900">
                    {contact.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {contact.relationship}
                  </p>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm active:scale-95"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {t("call")}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400">{t("noContacts")}</p>
        )}
      </SectionCard>

      {/* Certifications */}
      <SectionCard icon={ShieldCheck} title={t("certificationsTitle")}>
        {profile.certifications.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {profile.certifications.map((cert, i) => (
              <li
                key={`${cert.name}-${i}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-zinc-50 p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-900">
                    {cert.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {t("expiresOn", { date: formatDate(cert.expiryDate, locale) })}
                  </p>
                </div>
                <CertBadge status={getCertificationDisplayStatus(cert)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400">{t("noCertifications")}</p>
        )}
      </SectionCard>

      {/* Assigned PPE */}
      <SectionCard icon={ShieldCheck} title={t("ppeTitle")}>
        {profile.assignedPPE.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profile.assignedPPE.map((item) => {
              const Icon = getPpeIcon(item);
              return (
                <span
                  key={item}
                  className="flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-zinc-400">{t("noPpe")}</p>
        )}
      </SectionCard>

      {/* Insurance — secondary, less prominent, no sensitive fields */}
      <SectionCard icon={Umbrella} title={t("insuranceTitle")}>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-zinc-400">{t("coverageType")}</p>
            <p className="font-medium text-zinc-700">
              {profile.insurance.coverageType || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">{t("insurer")}</p>
            <p className="font-medium text-zinc-700">
              {profile.insurance.insurer || "—"}
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
