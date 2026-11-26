import type { Metadata } from "next";
import { MailCheck, Clock } from "lucide-react";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { getSessionUser, hasAccess } from "@/lib/auth";
import { PublicShell } from "@/components/public-shell";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Obrigado", robots: { index: false } };

export default async function ThanksPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ session_id?: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const { session_id } = await searchParams;
  // Só para mostrar a mensagem certa (pago ou Pix pendente). Quem libera o acesso é o webhook.
  let paid = true;
  if (env.stripeKey && session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    try { paid = (await stripe().checkout.sessions.retrieve(session_id)).payment_status === "paid"; } catch { /* mostra a mensagem padrão */ }
  }
  const user = await getSessionUser();
  const ready = user?.email ? await hasAccess(user).catch(() => false) : false;
  return (
    <PublicShell locale={locale} t={t}>
      {paid ? <MailCheck aria-hidden className="size-10 text-success" /> : <Clock aria-hidden className="size-10 text-warning" />}
      <h1 className="mt-4 font-display text-xl sm:text-display">{paid ? t("thanks.title") : t("thanks.pendingTitle")}</h1>
      <p className="mt-3 text-muted">{paid ? t("thanks.lead") : t("thanks.pendingLead")}</p>
      <div className="mt-8">
        {ready ? <ButtonLink href={`/${locale}/inicio`} size="lg">{t("thanks.go")}</ButtonLink>
          : <ButtonLink href={`/${locale}/entrar`} size="lg">{t("login.submitShort")}</ButtonLink>}
      </div>
    </PublicShell>
  );
}
