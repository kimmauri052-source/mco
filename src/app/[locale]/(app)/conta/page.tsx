import type { Metadata } from "next";
import { LogOut, ShieldOff } from "lucide-react";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";
import { hasAccess, requireUser } from "@/lib/auth";
import { authMode, dataMode } from "@/lib/env";
import { asUser } from "@/lib/data/pg";
import { signOut } from "@/lib/auth-actions";
import { Badge, Button, ButtonLink, PageTitle, SectionTitle } from "@/components/ui";
import { DeleteAccountForm } from "@/components/auth/delete-account";
import { RefundButton } from "@/components/auth/refund-button";
import { REFUND_DAYS } from "@/lib/refund-config";

export const metadata: Metadata = { title: "Conta", robots: { index: false } };

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const user = await requireUser();
  const access = await hasAccess(user);
  const purchases = dataMode() === "postgres"
    ? await asUser(user, (tx) => tx`select p.id, p.created_at, p.amount_cents, p.currency, p.status, p.provider, p.payment_ref, pr.name,
        p.status = 'paid' and p.provider = 'stripe' and p.payment_ref is not null and p.created_at > now() - make_interval(days => ${REFUND_DAYS}) as refundable,
        p.created_at + make_interval(days => ${REFUND_DAYS}) as refund_until
      from purchases p join products pr on pr.id = p.product_id order by p.created_at desc`)
    : [];
  const money = (c: number, cur: string) => new Intl.NumberFormat(locale, { style: "currency", currency: cur }).format(c / 100);
  const real = authMode() !== "anon";
  return (
    <>
      <PageTitle title={t("account.title")} />
      <div className="flex max-w-reading flex-col gap-10">
        <section>
          <SectionTitle>{t("account.profile")}</SectionTitle>
          <p className="text-sm text-muted">{real ? user.email : t("account.anon")}</p>
          <div className="mt-3">{access ? <Badge tone="success">{t("account.active")}</Badge> : <ButtonLink href={`/${locale}/comprar`} size="sm">{t("login.buy")}</ButtonLink>}</div>
        </section>
        <section>
          <SectionTitle>{t("account.purchases")}</SectionTitle>
          {purchases.length === 0 ? <p className="text-sm text-muted">{t("account.noPurchases")}</p> : (
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {purchases.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span>{p.name as string}<span className="block text-xs text-subtle">{new Date(p.created_at as Date).toLocaleDateString(locale)}</span></span>
                  <span className="flex flex-col items-end gap-1 text-right">
                    <span>{money(Number(p.amount_cents), p.currency as string)}<span className="block text-xs text-muted">{t(`purchase.${p.status}` as never)}</span></span>
                    {p.status === "refunded" && <span role="status" className="max-w-56 text-xs text-success">{t("refund.done")}</span>}
                    {p.refundable && (
                      <RefundButton locale={locale} purchaseId={p.id as string} labels={{
                        button: t("refund.button"), confirm: t("refund.confirm"), done: t("refund.done"), expired: t("refund.expired"),
                        invalid: t("refund.invalid"), unavailable: t("buy.unavailable"), limited: t("login.limited"), failed: t("refund.failed"),
                        until: t("refund.until", { date: new Date(p.refund_until as Date).toLocaleDateString(locale) }),
                      }} />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-subtle">{t("account.refund")}</p>
        </section>
        {real && (
          <>
            <section>
              <SectionTitle>{t("account.sessions")}</SectionTitle>
              <div className="flex flex-wrap gap-3">
                <form action={signOut.bind(null, "local", locale)}><Button variant="secondary"><LogOut aria-hidden className="size-4" />{t("account.signOut")}</Button></form>
                <form action={signOut.bind(null, "global", locale)}><Button variant="secondary"><ShieldOff aria-hidden className="size-4" />{t("account.signOutAll")}</Button></form>
              </div>
            </section>
            <section>
              <SectionTitle>{t("account.danger")}</SectionTitle>
              <p className="mb-4 text-sm text-muted">{t("account.deleteLead")}</p>
              <DeleteAccountForm locale={locale} email={user.email} labels={{ label: t("account.deleteLabel"), submit: t("account.delete"), mismatch: t("account.deleteMismatch"), failed: t("account.deleteFailed") }} />
            </section>
          </>
        )}
      </div>
    </>
  );
}
