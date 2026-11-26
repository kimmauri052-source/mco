import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import StripeSDK from "stripe";
import { env } from "@/lib/env";
import { handleStripeEvent } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Webhook do Stripe: verifica a assinatura com o corpo cru e processa de forma idempotente. */
export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig || !env.stripeWebhookSecret) return NextResponse.json({ error: "assinatura ausente" }, { status: 400 });
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = StripeSDK.webhooks.constructEvent(body, sig, env.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: "assinatura inválida" }, { status: 400 });
  }
  try {
    const r = await handleStripeEvent(event);
    return NextResponse.json({ received: true, result: r });
  } catch (e) {
    console.error(`webhook ${event.type} ${event.id} falhou:`, (e as Error).message);
    return NextResponse.json({ error: "falha ao processar" }, { status: 500 }); // o Stripe tenta de novo
  }
}
