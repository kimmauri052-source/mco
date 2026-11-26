import "server-only";

/** Lê e valida a configuração. Nada daqui vai para o navegador, exceto as NEXT_PUBLIC_*. */
const e = process.env;
export const env = {
  siteUrl: (e.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  supabaseUrl: e.NEXT_PUBLIC_SUPABASE_URL,
  supabaseKey: e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? e.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  supabaseServiceKey: e.SUPABASE_SERVICE_ROLE_KEY,
  databaseUrl: e.DATABASE_URL,
  stripeKey: e.STRIPE_SECRET_KEY,
  stripeWebhookSecret: e.STRIPE_WEBHOOK_SECRET,
  resendKey: e.RESEND_API_KEY,
  emailFrom: e.EMAIL_FROM,
  cronSecret: e.CRON_SECRET,
  devLogin: e.ALLOW_DEV_LOGIN === "1",
  devSecret: e.DEV_SESSION_SECRET ?? "",
  isProd: e.VERCEL_ENV === "production" || e.APP_ENV === "production",
};

export type AuthMode = "supabase" | "dev" | "anon";
export type DataMode = "postgres" | "fake";

export function authMode(): AuthMode {
  if (env.supabaseUrl && env.supabaseKey) return "supabase";
  if (env.devLogin) {
    if (env.isProd) throw new Error("ALLOW_DEV_LOGIN não pode ser usado em produção");
    if (env.devSecret.length < 32) throw new Error("DEV_SESSION_SECRET precisa de 32+ caracteres");
    return "dev";
  }
  if (env.isProd) throw new Error("Produção exige Supabase configurado");
  return "anon";
}

export function dataMode(): DataMode {
  if (env.databaseUrl) return "postgres";
  if (env.isProd) throw new Error("Produção exige DATABASE_URL");
  return "fake";
}
