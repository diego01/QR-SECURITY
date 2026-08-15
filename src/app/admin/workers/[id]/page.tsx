"use client";

import { use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { WorkerForm } from "@/components/admin/WorkerForm";
import { WorkerQrPanel } from "@/components/admin/WorkerQrPanel";
import { getWorker } from "@/lib/workers-client";
import type { Worker } from "@/types/worker";

export default function EditWorkerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("admin");
  const [worker, setWorker] = useState<Worker | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    getWorker(id).then((w) => {
      if (!cancelled) setWorker(w);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <AdminHeader backHref="/admin/dashboard" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
        {worker === undefined ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-400" aria-hidden="true" />
          </div>
        ) : worker === null ? (
          <p className="py-16 text-center text-sm text-zinc-400">{t("noResults")}</p>
        ) : (
          <div className="flex flex-col gap-6">
            <h1 className="text-xl font-bold text-zinc-900">{t("formEditTitle")}</h1>
            <WorkerQrPanel workerId={id} />
            <WorkerForm mode="edit" workerId={id} initial={worker} />
          </div>
        )}
      </main>
    </>
  );
}
