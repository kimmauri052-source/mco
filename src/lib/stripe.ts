import "server-only";
import Stripe from "stripe";
import { env } from "./env";

let client: Stripe | null = null;
export function stripe(): Stripe {
  if (!env.stripeKey) throw new Error("STRIPE_SECRET_KEY não definida");
  if (env.isProd && env.stripeKey.startsWith("sk_test_")) console.warn("Stripe em modo de teste em produção");
  if (client) return client;
  // STRIPE_API_BASE aponta para um Stripe simulado nos testes locais. Ignorado em produção.
  const base = !env.isProd && process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
  client = new Stripe(env.stripeKey, {
    appInfo: { name: "clube-casos" },
    ...(base ? { host: base.hostname, port: base.port, protocol: base.protocol.replace(":", "") as "http" | "https" } : {}),
  });
  return client;
}
