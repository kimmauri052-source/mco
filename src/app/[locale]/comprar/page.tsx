import type { Metadata } from "next";
import { Check } from "lucide-react";
import { getT } from "@/lib/i18n";
import { listCases, listGames, localeFrom } from "@/lib/server";
import { dataMode } from "@/lib/env";
import { admin } from "@/lib/data/pg";
import { PublicShell } from "@/components/public-shell";
import { CheckoutButton } from "@/components/auth/checkout-button";

export const metadata: Metadata = { title: "Comprar acesso" };

export default async function BuyPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ cancelado?: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const sp = await searchParams;
  const [product] = dataMode() === "postgres" ? await admin()`select name, price_cents, currency from products where code = 'acesso-vitalicio' and active` : [];
  const price = product ? new Intl.NumberFormat(locale, { style: "currency", currency: product.currency as string }).format(Number(product.price_cents) / 100) : null;
  const items = [
    t("buy.item.cases", { n: listCases(locale).length }),
    t("buy.item.games", { n: listGames(locale).length }),
    t("buy.item.notes"),
    t("buy.item.lifetime"),
  ];
  return (
    <PublicShell locale={locale} t={t}>
      {sp.cancelado && <p role="status" className="mb-6 rounded-md border border-border px-4 py-3 text-sm text-muted">{t("buy.canceled")}</p>}
      <p className="label text-accent">{t("brand.name")}</p>
      <h1 className="mt-2 font-display text-xl sm:text-display">{t("buy.title")}</h1>
      <p className="mt-3 text-muted">{t("buy.lead")}</p>
      <section className="mt-8 rounded-lg border border-border bg-surface p-6">
        <p className="text-sm text-muted">{product?.name as string ?? t("buy.product")}</p>
        <p className="mt-1 font-display text-display">{price ?? "—"}</p>
        <p className="text-xs text-subtle">{t("buy.once")}</p>
        <ul className="my-6 flex flex-col gap-2">
          {items.map((i) => <li key={i} className="flex gap-2 text-sm"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{i}</li>)}
        </ul>
        <CheckoutButton locale={locale} labels={{ buy: t("buy.cta"), unavailable: t("buy.unavailable"), limited: t("login.limited"), failed: t("buy.failed"), redirecting: t("buy.redirecting") }} />
        <p className="mt-4 text-xs text-subtle">{t("buy.methods")}</p>
        <p className="mt-1 text-xs text-subtle">{t("account.refund")}</p>
      </section>
      <p className="mt-8 text-sm text-muted">{t("buy.haveAccess")} <a href={`/${locale}/entrar`} className="text-highlight underline">{t("login.submitShort")}</a></p>
    </PublicShell>
  );
}
