"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "./auth";
import { dataMode, env } from "./env";
import { admin, asUser, rateLimit } from "./data/pg";
import { stripe } from "./stripe";
import { isLocale } from "./i18n";

import { REFUND_DAYS } from "./refund-config";
export type RefundState = { status?: "done" | "expired" | "invalid" | "unavailable" | "limited" | "failed" } | undefined;

/**
 * Reembolso em um clique, dentro de 7 dias (direito de arrependimento, CDC art. 49).
 * Confere no servidor: compra do próprio usuário (RLS), paga, pelo Stripe, dentro do prazo.
 * Chave de idempotência por compra: clique duplo ou repetição nunca gera dois reembolsos.
 */
export async function requestRefund(_: RefundState, form: FormData): Promise<RefundState> {
  const user = await requireUser();
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "pt-BR";
  const id = z.string().uuid().safeParse(form.get("purchase"));
  if (!id.success) return { status: "invalid" };
  if (dataMode() !== "postgres" || !env.stripeKey) return { status: "unavailable" };
  if (!(await rateLimit(`refund:user:${user.id}`, 3600, 5))) return { status: "limited" };

  const [p] = await asUser(user, (tx) => tx`
    select id, status, provider, payment_ref, created_at > now() - make_interval(days => ${REFUND_DAYS}) as in_time
    from purchases where id = ${id.data}`);
  if (!p || p.provider !== "stripe" || !p.payment_ref) return { status: "invalid" };
  if (p.status === "refunded") return { status: "done" };
  if (p.status !== "paid") return { status: "invalid" };
  if (!p.in_time) return { status: "expired" };

  try {
    await stripe().refunds.create(
      { payment_intent: String(p.payment_ref), reason: "requested_by_customer", metadata: { purchase_id: String(p.id) } },
      { idempotencyKey: `refund-${p.id}` },
    );
  } catch (e) {
    console.error("reembolso:", (e as Error).message);
    return { status: "failed" };
  }
  // Revoga já; o webhook charge.refunded confirma depois (idempotente).
  await admin().begin(async (tx) => {
    await tx`update purchases set status = 'refunded' where id = ${p.id} and status = 'paid'`;
    await tx`update entitlements set status = 'revoked', revoked_at = now() where purchase_id = ${p.id}`;
  });
  revalidatePath(`/${locale}`, "layout");
  return { status: "done" };
}
