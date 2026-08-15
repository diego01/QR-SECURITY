"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { createWorker, updateWorker } from "@/lib/workers-client";
import { PPE_OPTIONS, type Worker, type WorkerInput } from "@/types/worker";

const emptyContact = { name: "", relationship: "", phone: "" };
const emptyCertification = {
  name: "",
  issuedDate: "",
  expiryDate: "",
  status: "vigente" as const,
};

function toFormState(worker?: Worker) {
  return {
    fullName: worker?.fullName ?? "",
    company: worker?.company ?? "",
    role: worker?.role ?? "",
    photoUrl: worker?.photoUrl ?? "",
    active: worker?.active ?? true,
    bloodType: worker?.bloodType ?? "",
    allergiesText: worker?.allergies.join(", ") ?? "",
    emergencyContacts: worker?.emergencyContacts.length
      ? worker.emergencyContacts
      : [{ ...emptyContact }],
    certifications: worker?.certifications ?? [],
    assignedPPE: worker?.assignedPPE ?? [],
    coverageType: worker?.insurance.coverageType ?? "",
    insurer: worker?.insurance.insurer ?? "",
  };
}

export function WorkerForm({
  mode,
  workerId,
  initial,
}: {
  mode: "new" | "edit";
  workerId?: string;
  initial?: Worker;
}) {
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const router = useRouter();
  const [form, setForm] = useState(() => toFormState(initial));
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);

  function updateField<K extends keyof ReturnType<typeof toFormState>>(
    key: K,
    value: ReturnType<typeof toFormState>[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateContact(index: number, patch: Partial<(typeof form.emergencyContacts)[number]>) {
    setForm((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.map((c, i) =>
        i === index ? { ...c, ...patch } : c,
      ),
    }));
  }

  function updateCertification(index: number, patch: Partial<(typeof form.certifications)[number]>) {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c, i) =>
        i === index ? { ...c, ...patch } : c,
      ),
    }));
  }

  function togglePpe(item: string) {
    setForm((prev) => ({
      ...prev,
      assignedPPE: prev.assignedPPE.includes(item)
        ? prev.assignedPPE.filter((p) => p !== item)
        : [...prev.assignedPPE, item],
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const input: WorkerInput = {
      fullName: form.fullName.trim(),
      company: form.company.trim(),
      role: form.role.trim(),
      photoUrl: form.photoUrl.trim() || undefined,
      active: form.active,
      bloodType: form.bloodType.trim(),
      allergies: form.allergiesText
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      emergencyContacts: form.emergencyContacts.filter((c) => c.name.trim()),
      certifications: form.certifications.filter((c) => c.name.trim()),
      assignedPPE: form.assignedPPE,
      insurance: {
        coverageType: form.coverageType.trim(),
        insurer: form.insurer.trim(),
      },
    };

    try {
      if (mode === "new") {
        const newId = await createWorker(input);
        router.push(`/admin/workers/${newId}`);
        return;
      }
      await updateWorker(workerId!, input);
      setFeedback("success");
    } catch {
      setFeedback("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Basic info */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionBasic")}</legend>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t("fullName")}>
            <input
              required
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t("company")}>
            <input
              required
              value={form.company}
              onChange={(e) => updateField("company", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t("role")}>
            <input
              required
              value={form.role}
              onChange={(e) => updateField("role", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t("photoUrl")}>
            <input
              type="url"
              value={form.photoUrl}
              onChange={(e) => updateField("photoUrl", e.target.value)}
              className={inputClass}
              placeholder="https://…"
            />
          </Field>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => updateField("active", e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300"
          />
          {t("active")}
        </label>
      </fieldset>

      {/* Medical */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionMedical")}</legend>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t("bloodType")}>
            <input
              value={form.bloodType}
              onChange={(e) => updateField("bloodType", e.target.value)}
              placeholder="O+"
              className={inputClass}
            />
          </Field>
          <Field label={t("allergies")}>
            <input
              value={form.allergiesText}
              onChange={(e) => updateField("allergiesText", e.target.value)}
              placeholder="Penicilina, Polvo"
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {/* Emergency contacts */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionContacts")}</legend>
        <div className="mt-2 flex flex-col gap-3">
          {form.emergencyContacts.map((contact, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 rounded-lg bg-zinc-50 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <input
                placeholder={t("contactName")}
                value={contact.name}
                onChange={(e) => updateContact(i, { name: e.target.value })}
                className={inputClass}
              />
              <input
                placeholder={t("contactRelationship")}
                value={contact.relationship}
                onChange={(e) => updateContact(i, { relationship: e.target.value })}
                className={inputClass}
              />
              <input
                placeholder={t("contactPhone")}
                value={contact.phone}
                onChange={(e) => updateContact(i, { phone: e.target.value })}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "emergencyContacts",
                    form.emergencyContacts.filter((_, idx) => idx !== i),
                  )
                }
                className="flex items-center justify-center rounded-lg px-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                aria-label={t("removeContact")}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateField("emergencyContacts", [...form.emergencyContacts, { ...emptyContact }])
            }
            className={addButtonClass}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("addContact")}
          </button>
        </div>
      </fieldset>

      {/* Certifications */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionCertifications")}</legend>
        <div className="mt-2 flex flex-col gap-3">
          {form.certifications.map((cert, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 rounded-lg bg-zinc-50 p-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
              <input
                placeholder={t("certName")}
                value={cert.name}
                onChange={(e) => updateCertification(i, { name: e.target.value })}
                className={inputClass}
              />
              <input
                type="date"
                aria-label={t("certIssuedDate")}
                value={cert.issuedDate}
                onChange={(e) => updateCertification(i, { issuedDate: e.target.value })}
                className={inputClass}
              />
              <input
                type="date"
                aria-label={t("certExpiryDate")}
                value={cert.expiryDate}
                onChange={(e) => updateCertification(i, { expiryDate: e.target.value })}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "certifications",
                    form.certifications.filter((_, idx) => idx !== i),
                  )
                }
                className="flex items-center justify-center rounded-lg px-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                aria-label={t("removeCertification")}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateField("certifications", [...form.certifications, { ...emptyCertification }])
            }
            className={addButtonClass}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("addCertification")}
          </button>
        </div>
      </fieldset>

      {/* PPE */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionPpe")}</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {PPE_OPTIONS.map((item) => (
            <label
              key={item}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700"
            >
              <input
                type="checkbox"
                checked={form.assignedPPE.includes(item)}
                onChange={() => togglePpe(item)}
                className="h-4 w-4 rounded border-zinc-300"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Insurance */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-zinc-800">{t("sectionInsurance")}</legend>
        <p className="mt-1 mb-2 text-xs text-zinc-400">{t("insuranceHint")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t("coverageType")}>
            <input
              value={form.coverageType}
              onChange={(e) => updateField("coverageType", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t("insurer")}>
            <input
              value={form.insurer}
              onChange={(e) => updateField("insurer", e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      </fieldset>

      {feedback === "success" && (
        <p className="text-sm font-medium text-green-700">{t("saveSuccess")}</p>
      )}
      {feedback === "error" && (
        <p className="text-sm font-medium text-red-600">{t("saveError")}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center justify-center gap-2 self-start rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {tc("save")}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none";

const addButtonClass =
  "flex items-center gap-1.5 self-start rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-500 hover:border-zinc-400 hover:text-zinc-700";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-600">{label}</span>
      {children}
    </label>
  );
}
