import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";
import { getSessionUser } from "@/lib/auth";
import { authMode } from "@/lib/env";
import { safeNext } from "@/lib/request";
import { PublicShell } from "@/components/public-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function LoginPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string; erro?: string; excluida?: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const sp = await searchParams;
  const next = safeNext(sp.next, `/${locale}/inicio`);
  const mode = authMode();
  if (mode === "anon") redirect(next); // sem login configurado (desenvolvimento)
  if (await getSessionUser()) redirect(next);
  return (
    <PublicShell locale={locale} t={t}>
      <h1 className="font-display text-xl sm:text-display">{t("login.title")}</h1>
      <p className="mt-3 mb-8 text-muted">{t("login.lead")}</p>
      {sp.erro === "link" && <p role="alert" className="mb-6 rounded-md border border-danger/50 px-4 py-3 text-sm text-danger">{t("login.badLink")}</p>}
      {sp.excluida && <p role="status" className="mb-6 rounded-md border border-border px-4 py-3 text-sm text-muted">{t("account.deleted")}</p>}
      <LoginForm locale={locale} next={next} devMode={mode === "dev"} labels={{
        email: t("login.email"), submit: t("login.submit"), sending: t("login.sending"), sent: t("login.sent"), sentHint: t("login.sentHint"),
        invalid: t("login.invalid"), limited: t("login.limited"), error: t("login.error"), dev: t("login.dev"),
      }} />
      <p className="mt-8 text-sm text-muted">{t("login.noAccess")} <a href={`/${locale}/comprar`} className="text-highlight underline">{t("login.buy")}</a></p>
    </PublicShell>
  );
}
