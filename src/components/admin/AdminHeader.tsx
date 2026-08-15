"use client";

import Link from "next/link";
import { signOut } from "firebase/auth";
import { useTranslations } from "next-intl";
import { LogOut, ShieldCheck, ChevronLeft } from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase-client";

export function AdminHeader({
  backHref,
}: {
  backHref?: string;
}) {
  const t = useTranslations("admin");
  const tc = useTranslations("common");

  return (
    <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        {backHref ? (
          <Link
            href={backHref}
            className="flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {tc("back")}
          </Link>
        ) : (
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-zinc-900" aria-hidden="true" />
            <span className="font-bold text-zinc-900">{tc("appName")}</span>
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => signOut(getFirebaseAuth())}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {t("signOut")}
      </button>
    </header>
  );
}
