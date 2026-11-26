"use server";

import { redirect } from "next/navigation";
import { env, dataMode } from "./env";
import { stripe } from "./stripe";
import { admin, rateLimit } from "./data/pg";
import { getSessionUser } from "./auth";
import { ipKey } from "./request";
import { isLocale } from "./i18n";

export type CheckoutState = { error?: "unavailable" | "limited" | "failed" } | undefined;

/** Cria a sessão do Stripe Checkout. Preço e produto vêm do banco, nunca do navegador. */
export async function startCheckout(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "pt-BR";
  if (dataMode() !== "postgres" || !env.stripeKey) return { error: "unavailable" };
  if (!(await rateLimit(`checkout:ip:${await ipKey()}`, 600, 10))) return { error: "limited" };
  const [product] = await admin()`select code, name, price_cents, currency from products where code = 'acesso-vitalicio' and active`;
  if (!product) return { error: "unavailable" };
  const user = await getSessionUser();
  let url: string | null = null;
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items: [{ quantity: 1, price_data: { currency: String(product.currency).toLowerCase(), unit_amount: Number(product.price_cents), product_data: { name: String(product.name) } } }],
      // meios de pagamento (cartão, Pix) vêm do painel do Stripe
      customer_email: user?.email || undefined,
      client_reference_id: user?.id && user.email ? user.id : undefined,
      metadata: { product_code: String(product.code), locale },
      locale: locale === "es" ? "es" : "pt-BR",
      success_url: `${env.siteUrl}/${locale}/obrigado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.siteUrl}/${locale}/comprar?cancelado=1`,
    });
    url = session.url;
  } catch (e) {
    console.error("checkout:", (e as Error).message);
    return { error: "failed" };
  }
  if (!url) return { error: "failed" };
  redirect(url);
}
