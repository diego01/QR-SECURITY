"use client";

import { useTranslations } from "next-intl";
import { Download } from "lucide-react";

export function WorkerQrPanel({ workerId }: { workerId: string }) {
  const t = useTranslations("admin");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const publicUrl = `${siteUrl.replace(/\/$/, "")}/perfil/${workerId}`;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <h2 className="text-sm font-bold text-zinc-800">{t("qrSectionTitle")}</h2>
      <p className="mt-1 text-xs text-zinc-400">{t("qrSectionDesc")}</p>

      <div className="mt-3 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- server-generated QR image, not a next/image-optimizable asset */}
        <img
          src={`/api/qr/${workerId}`}
          alt="QR"
          width={128}
          height={128}
          className="h-32 w-32 rounded-lg border border-zinc-200 bg-white p-1"
        />
        <div className="flex flex-col gap-2">
          <a
            href={`/api/qr/${workerId}`}
            download
            className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t("downloadQrPng")}
          </a>
          <a
            href={`/api/qr/${workerId}?format=svg`}
            download
            className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t("downloadQrSvg")}
          </a>
        </div>
      </div>

      <p className="mt-3 text-xs text-zinc-400">
        {t("publicUrl")}:{" "}
        <a href={publicUrl} target="_blank" rel="noreferrer" className="text-zinc-600 underline">
          {publicUrl}
        </a>
      </p>
    </div>
  );
}
