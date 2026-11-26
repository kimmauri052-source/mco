import "server-only";
import Stripe from "stripe";
import { env } from "./env";

let client: Stripe | null = null;
export function stripe(): Stripe {
  if (!env.stripeKey) throw new Error("STRIPE_SECRET_KEY não definida");
  if (env.isProd && env.stripeKey.startsWith("sk_test_")) console.warn("Stripe em modo de teste em produção");
  return (client ??= new Stripe(env.stripeKey, { appInfo: { name: "clube-casos" } }));
}
