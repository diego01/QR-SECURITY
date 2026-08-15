"use client";

import { useTranslations } from "next-intl";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { WorkerForm } from "@/components/admin/WorkerForm";

export default function NewWorkerPage() {
  const t = useTranslations("admin");

  return (
    <>
      <AdminHeader backHref="/admin/dashboard" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
        <h1 className="mb-4 text-xl font-bold text-zinc-900">{t("formNewTitle")}</h1>
        <WorkerForm mode="new" />
      </main>
    </>
  );
}
