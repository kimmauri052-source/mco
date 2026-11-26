"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authMode, dataMode, env } from "./env";
import { supabaseAdmin, supabaseServer } from "./supabase";
import { claimPurchases, devCookieName, devFindOrCreateUser, encodeDevSession, getSessionUser } from "./auth";
import { admin, rateLimit } from "./data/pg";
import { emailKey, ipKey, safeNext } from "./request";
import { isLocale } from "./i18n";

export type LoginState = { status: "idle" | "sent" | "invalid" | "limited" | "error"; email?: string };

const Email = z.string().trim().toLowerCase().email().max(254);

async function limited(keys: [string, number, number][]) {
  if (dataMode() !== "postgres") return false;
  for (const [k, w, m] of keys) if (!(await rateLimit(k, w, m))) return true;
  return false;
}

/** Envia o link mágico (ou, no modo dev local, entra direto). */
export async function requestLogin(_: LoginState, form: FormData): Promise<LoginState> {
  const parsed = Email.safeParse(form.get("email"));
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "pt-BR";
  const next = safeNext(form.get("next"), `/${locale}/inicio`);
  if (!parsed.success) return { status: "invalid" };
  const email = parsed.data;
  // Limites: 3 por e-mail a cada 10 min; por IP, 30 a cada 10 min (ajustável em LOGIN_IP_LIMIT).
  // O limite por IP é folgado porque muita gente divide IP (operadora de celular, escritório, Wi-Fi público).
  // O Supabase também limita os envios do lado dele.
  const ipMax = Number(process.env.LOGIN_IP_LIMIT) || 30;
  if (await limited([[`login:email:${emailKey(email)}`, 600, 3], [`login:ip:${await ipKey()}`, 600, ipMax]])) return { status: "limited" };

  const mode = authMode();
  if (mode === "dev") {
    const user = await devFindOrCreateUser(email);
    (await cookies()).set(devCookieName, encodeDevSession(user), { httpOnly: true, sameSite: "lax", secure: env.siteUrl.startsWith("https"), path: "/", maxAge: 60 * 60 * 24 * 30 });
    await claimPurchases(user);
    redirect(next);
  }
  if (mode !== "supabase") return { status: "error" };
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: `${env.siteUrl}/auth/confirm?next=${encodeURIComponent(next)}` },
  });
  // Mesmo resultado para e-mail novo ou existente: não revela quem tem conta
  if (error && error.status !== 429) { console.error("signInWithOtp:", error.code ?? error.status); return { status: "error" }; }
  if (error?.status === 429) return { status: "limited" };
  return { status: "sent", email };
}

/** Sai deste aparelho ("local") ou de todos ("global"). */
export async function signOut(scope: "local" | "global", locale: string) {
  const mode = authMode();
  if (mode === "supabase") await (await supabaseServer()).auth.signOut({ scope });
  if (mode === "dev") (await cookies()).delete(devCookieName);
  redirect(`/${isLocale(locale) ? locale : "pt-BR"}/entrar`);
}

/** Exclui a conta de verdade: o usuário do Auth e, em cascata, progresso, notas, acusações e acessos.
 *  As compras ficam sem dono (user_id nulo) para a contabilidade. */
export async function deleteAccount(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const user = await getSessionUser();
  if (!user || !user.email) return { error: "auth" };
  const typed = String(form.get("confirm") ?? "").trim().toLowerCase();
  if (typed !== user.email) return { error: "confirm" };
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "pt-BR";
  const mode = authMode();
  if (mode === "supabase") {
    const { error } = await supabaseAdmin().auth.admin.deleteUser(user.id);
    if (error) { console.error("deleteUser:", error.status); return { error: "failed" }; }
    await (await supabaseServer()).auth.signOut({ scope: "local" }).catch(() => {});
  } else if (mode === "dev") {
    await admin()`delete from auth.users where id = ${user.id}`;
    (await cookies()).delete(devCookieName);
  } else return { error: "failed" };
  redirect(`/${locale}/entrar?excluida=1`);
}
