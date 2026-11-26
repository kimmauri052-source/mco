import "server-only";
import type Stripe from "stripe";
import { admin } from "./data/pg";
import { accessEmail, sendEmail } from "./email";
import { getT, isLocale } from "./i18n";

/**
 * Processa um evento do Stripe. Idempotente: o mesmo evento duas vezes não concede nem envia nada duas vezes.
 * Devolve "duplicate" se o evento já tinha sido processado.
 */
export async function handleStripeEvent(event: Stripe.Event): Promise<"ok" | "duplicate" | "ignored"> {
  const sql = admin();
  const [ins] = await sql`
    insert into webhook_events (provider, event_id, payload) values ('stripe', ${event.id}, ${sql.json(event as never)})
    on conflict (provider, event_id) do update set updated_at = now()
    returning processed_at`;
  if (ins.processed_at) return "duplicate";

  let emailTo: { email: string; locale: string; ref: string } | null = null;
  let result: "ok" | "ignored" = "ok";
  try {
    await sql.begin(async (tx) => {
      switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded":
        case "checkout.session.async_payment_failed": {
          const s = event.data.object as Stripe.Checkout.Session;
          const email = (s.customer_details?.email ?? s.customer_email ?? "").toLowerCase();
          const code = s.metadata?.product_code;
          if (!email || !code) throw new Error("sessão sem e-mail ou produto");
          const [product] = await tx`select id from products where code = ${code}`;
          if (!product) throw new Error(`produto desconhecido: ${code}`);
          const status = event.type === "checkout.session.async_payment_failed" ? "failed" : s.payment_status === "paid" ? "paid" : "pending";
          const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null;
          const [prev] = await tx`select status from purchases where provider = 'stripe' and provider_ref = ${s.id}`;
          // dono: o usuário logado que abriu o checkout (client_reference_id) ou quem tiver o mesmo e-mail
          const ref = s.client_reference_id && /^[0-9a-f-]{36}$/.test(s.client_reference_id) ? s.client_reference_id : null;
          const [owner] = await tx`select id from auth.users where id = ${ref} or lower(email) = ${email} order by (id = ${ref}) desc nulls last limit 1`;
          const [p] = await tx`
            insert into purchases (user_id, email, product_id, provider, provider_ref, payment_ref, amount_cents, currency, status)
            values (${owner?.id ?? null}, ${email}, ${product.id}, 'stripe', ${s.id}, ${pi}, ${s.amount_total ?? 0}, ${(s.currency ?? "brl").toUpperCase()}, ${status})
            on conflict (provider, provider_ref) do update set
              status = case when purchases.status in ('refunded','chargeback') then purchases.status else excluded.status end,
              payment_ref = coalesce(excluded.payment_ref, purchases.payment_ref),
              user_id = coalesce(purchases.user_id, excluded.user_id)
            returning id, user_id, status`;
          if (p.status === "paid" && p.user_id) {
            await tx`
              insert into entitlements (user_id, product_id, purchase_id) values (${p.user_id}, ${product.id}, ${p.id})
              on conflict (user_id, product_id) do update set status = 'active', revoked_at = null, purchase_id = excluded.purchase_id`;
          }
          // e-mail só na transição para "pago"
          if (p.status === "paid" && prev?.status !== "paid") emailTo = { email, locale: s.metadata?.locale ?? "pt-BR", ref: s.id };
          break;
        }
        case "charge.refunded":
        case "charge.dispute.created": {
          const obj = event.data.object as Stripe.Charge | Stripe.Dispute;
          const pi = typeof obj.payment_intent === "string" ? obj.payment_intent : obj.payment_intent?.id;
          if (event.type === "charge.refunded" && !(obj as Stripe.Charge).refunded) { result = "ignored"; break; } // reembolso parcial: mantém
          const newStatus = event.type === "charge.refunded" ? "refunded" : "chargeback";
          const rows = await tx`update purchases set status = ${newStatus} where provider = 'stripe' and payment_ref = ${pi ?? ""} returning id`;
          for (const r of rows) await tx`update entitlements set status = 'revoked', revoked_at = now() where purchase_id = ${r.id}`;
          if (!rows.length) result = "ignored";
          break;
        }
        default:
          result = "ignored";
      }
      await tx`update webhook_events set processed_at = now(), error = null where provider = 'stripe' and event_id = ${event.id}`;
    });
  } catch (e) {
    // fica na tabela como "dead letter" (processed_at nulo + erro); o Stripe tenta de novo
    await sql`update webhook_events set error = ${String((e as Error).message).slice(0, 500)} where provider = 'stripe' and event_id = ${event.id}`;
    throw e;
  }

  if (emailTo) {
    const { email, locale, ref } = emailTo as { email: string; locale: string; ref: string };
    const loc = isLocale(locale) ? locale : "pt-BR";
    const m = accessEmail(loc, getT(loc)("brand.name"));
    await sendEmail(email, m.subject, m.html, m.text, `access-${ref}`).catch((e) => console.error("email de acesso falhou:", e.message));
  }
  return result;
}
