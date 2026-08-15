"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Droplet, Phone, ShieldCheck, ShieldQuestion } from "lucide-react";

export default function LandingPage() {
  const t = useTranslations("landing");
  const tc = useTranslations("common");

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">
        <ShieldQuestion className="h-7 w-7 text-white" aria-hidden="true" />
      </div>
      <h1 className="mt-6 max-w-xl text-3xl font-extrabold tracking-tight text-zinc-900">
        {tc("appName")}
      </h1>
      <h2 className="mt-2 max-w-xl text-lg font-semibold text-zinc-700">{t("title")}</h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-500">{t("subtitle")}</p>

      <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
        <FeatureCard icon={Droplet} title={t("featureMedicalTitle")} desc={t("featureMedicalDesc")} />
        <FeatureCard icon={Phone} title={t("featureContactsTitle")} desc={t("featureContactsDesc")} />
        <FeatureCard icon={ShieldCheck} title={t("featureCertsTitle")} desc={t("featureCertsDesc")} />
      </div>

      <Link
        href="/admin"
        className="mt-10 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
      >
        {t("adminCta")}
      </Link>
    </main>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof Droplet;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-left shadow-sm">
      <Icon className="h-5 w-5 text-zinc-700" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-bold text-zinc-900">{title}</h3>
      <p className="mt-1 text-xs text-zinc-500">{desc}</p>
    </div>
  );
}
