"use client";

import { Globe } from "lucide-react";
import { useAppLocale } from "@/i18n/LocaleProvider";

export function LanguageSwitcher() {
  const { locale, toggleLocale } = useAppLocale();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      className="fixed top-3 right-3 z-50 flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/90 px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-sm backdrop-blur transition-colors hover:bg-zinc-50 active:scale-95"
      aria-label="Cambiar idioma / Switch language"
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span>{locale === "es" ? "ES" : "EN"}</span>
    </button>
  );
}
