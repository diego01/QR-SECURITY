"use client";

import { useTranslations } from "next-intl";
import { ShieldOff, SearchX } from "lucide-react";

export function ProfileStatusMessage({
  variant,
}: {
  variant: "not_found" | "inactive";
}) {
  const t = useTranslations("profile");
  const Icon = variant === "not_found" ? SearchX : ShieldOff;
  const title = variant === "not_found" ? t("notFoundTitle") : t("inactiveTitle");
  const desc = variant === "not_found" ? t("notFoundDesc") : t("inactiveDesc");

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100">
        <Icon className="h-8 w-8 text-zinc-400" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-bold text-zinc-800">{title}</h1>
      <p className="text-sm text-zinc-500">{desc}</p>
    </div>
  );
}
