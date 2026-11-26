import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "Termos de uso" };

/** MODELO: revise com quem cuida do jurídico antes de publicar. */
export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const sections = (["what", "account", "payment", "refund", "content", "conduct", "changes", "contact"] as const).map((k) => ({
    title: t(`terms.${k}` as never), body: t(`terms.${k}Body` as never),
  }));
  return (
    <PublicShell locale={locale} t={t}>
      <h1 className="font-display text-xl sm:text-display">{t("legal.terms")}</h1>
      <p className="mt-2 text-xs text-warning">{t("privacy.draft")}</p>
      <div className="mt-8 flex flex-col gap-6 text-sm text-muted">
        {sections.map((s) => <section key={s.title}><h2 className="mb-2 text-lg text-text">{s.title}</h2><p>{s.body}</p></section>)}
      </div>
    </PublicShell>
  );
}
