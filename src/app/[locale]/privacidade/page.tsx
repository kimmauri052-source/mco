import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "Privacidade" };

/** MODELO: revise com quem cuida do jurídico antes de publicar. Lista cada operador de dados. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const processors = [
    ["Supabase", t("privacy.supabase")],
    ["Stripe", t("privacy.stripe")],
    ["Resend", t("privacy.resend")],
    ["Vercel", t("privacy.vercel")],
  ];
  return (
    <PublicShell locale={locale} t={t}>
      <h1 className="font-display text-xl sm:text-display">{t("legal.privacy")}</h1>
      <p className="mt-2 text-xs text-warning">{t("privacy.draft")}</p>
      <div className="mt-8 flex flex-col gap-6 text-sm text-muted">
        <section><h2 className="mb-2 text-lg text-text">{t("privacy.what")}</h2><p>{t("privacy.whatBody")}</p></section>
        <section><h2 className="mb-2 text-lg text-text">{t("privacy.processors")}</h2>
          <ul className="flex flex-col gap-2">{processors.map(([n, d]) => <li key={n}><strong className="text-text">{n}</strong> — {d}</li>)}</ul></section>
        <section><h2 className="mb-2 text-lg text-text">{t("privacy.rights")}</h2><p>{t("privacy.rightsBody")}</p></section>
        <section><h2 className="mb-2 text-lg text-text">{t("privacy.cookies")}</h2><p>{t("privacy.cookiesBody")}</p></section>
      </div>
    </PublicShell>
  );
}
