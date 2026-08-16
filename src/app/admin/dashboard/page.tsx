"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Download, ExternalLink, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { deleteWorker, listWorkers } from "@/lib/workers-client";
import { getCertificationDisplayStatus } from "@/lib/certification-status";
import type { Worker } from "@/types/worker";

type CertFilter = "all" | "expiring_soon" | "expired";

function worstCertStatus(worker: Worker): "vigente" | "vence_pronto" | "vencida" | null {
  if (worker.certifications.length === 0) return null;
  const statuses = worker.certifications.map((c) => getCertificationDisplayStatus(c));
  if (statuses.includes("vencida")) return "vencida";
  if (statuses.includes("vence_pronto")) return "vence_pronto";
  return "vigente";
}

export default function AdminDashboardPage() {
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("all");
  const [certFilter, setCertFilter] = useState<CertFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    setWorkers(await listWorkers());
    setLoading(false);
  }

  useEffect(() => {
    // Standard fetch-on-mount: load the worker list once when the dashboard
    // opens (no data-fetching library in this project to defer to).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, []);

  const companies = useMemo(
    () => Array.from(new Set(workers.map((w) => w.company).filter(Boolean))).sort(),
    [workers],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return workers.filter((w) => {
      if (company !== "all" && w.company !== company) return false;
      if (term && !`${w.fullName} ${w.company}`.toLowerCase().includes(term)) {
        return false;
      }
      if (certFilter !== "all") {
        const worst = worstCertStatus(w);
        if (certFilter === "expiring_soon" && worst !== "vence_pronto") return false;
        if (certFilter === "expired" && worst !== "vencida") return false;
      }
      return true;
    });
  }, [workers, search, company, certFilter]);

  async function handleDelete(worker: Worker) {
    if (!window.confirm(t("confirmDelete", { name: worker.fullName }))) return;
    setDeletingId(worker.id);
    await deleteWorker(worker.id);
    setWorkers((prev) => prev.filter((w) => w.id !== worker.id));
    setDeletingId(null);
  }

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-zinc-900">{t("dashboardTitle")}</h1>
          <Link
            href="/admin/workers/new"
            className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("newWorker")}
          </Link>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </div>
          <select
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
          >
            <option value="all">{t("allCompanies")}</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={certFilter}
            onChange={(e) => setCertFilter(e.target.value as CertFilter)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
          >
            <option value="all">{t("allStatuses")}</option>
            <option value="expiring_soon">{t("expiringSoon")}</option>
            <option value="expired">{t("expired")}</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-400" aria-hidden="true" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-400">{t("noResults")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t("columnName")}</th>
                  <th className="px-4 py-3 font-semibold">{t("columnCompany")}</th>
                  <th className="px-4 py-3 font-semibold">{t("columnRole")}</th>
                  <th className="px-4 py-3 font-semibold">{t("columnCerts")}</th>
                  <th className="px-4 py-3 font-semibold">{t("columnStatus")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("columnActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((worker) => {
                  const worst = worstCertStatus(worker);
                  return (
                    <tr key={worker.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3 font-medium text-zinc-900">{worker.fullName}</td>
                      <td className="px-4 py-3 text-zinc-600">{worker.company}</td>
                      <td className="px-4 py-3 text-zinc-600">{worker.role}</td>
                      <td className="px-4 py-3">
                        {worst && (
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                              worst === "vencida"
                                ? "bg-red-100 text-red-700"
                                : worst === "vence_pronto"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                          >
                            {worker.certifications.length}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            worker.active
                              ? "bg-zinc-100 text-zinc-700"
                              : "bg-zinc-100 text-zinc-400"
                          }`}
                        >
                          {worker.active ? t("statusActive") : t("statusInactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/workers/${worker.id}`}
                            title={tc("edit")}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <a
                            href={`/api/qr/${worker.id}`}
                            download
                            title={t("downloadQrPng")}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                          </a>
                          <a
                            href={`/perfil/${worker.id}`}
                            target="_blank"
                            rel="noreferrer"
                            title={t("viewProfile")}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(worker)}
                            disabled={deletingId === worker.id}
                            title={tc("delete")}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
