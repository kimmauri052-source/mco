import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { authMode, dataMode, env } from "./env";
import { supabaseServer } from "./supabase";
import { admin, asUser } from "./data/pg";

export interface SessionUser { id: string; email: string }

const DEV_COOKIE = "dev_session";
const ANON_COOKIE = "uid";

/* ---------- sessão de desenvolvimento (assinada com HMAC) ---------- */
const sign = (v: string) => crypto.createHmac("sha256", env.devSecret).update(v).digest("base64url");
export function encodeDevSession(u: SessionUser) {
  const v = Buffer.from(JSON.stringify(u)).toString("base64url");
  return `${v}.${sign(v)}`;
}
function decodeDevSession(raw?: string): SessionUser | null {
  if (!raw) return null;
  const [v, s] = raw.split(".");
  if (!v || !s) return null;
  const expected = sign(v);
  if (s.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) return null;
  try { return JSON.parse(Buffer.from(v, "base64url").toString()) as SessionUser; } catch { return null; }
}
export const devCookieName = DEV_COOKIE;

/** Usuário logado, ou null. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const mode = authMode();
  if (mode === "supabase") {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser(); // valida o token no Supabase, não só lê o cookie
    return data.user ? { id: data.user.id, email: (data.user.email ?? "").toLowerCase() } : null;
  }
  const store = await cookies();
  if (mode === "dev") return decodeDevSession(store.get(DEV_COOKIE)?.value);
  const id = store.get(ANON_COOKIE)?.value;
  return id ? { id, email: "" } : null;
}

async function currentPath() {
  return (await headers()).get("x-pathname") ?? "/";
}

/** Exige login. Sem sessão, manda para /entrar e volta depois. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(await currentPath())}`);
  return user;
}

/** Tem acesso pago ativo? No modo sem banco (fake), sempre sim. */
export async function hasAccess(user: SessionUser): Promise<boolean> {
  if (dataMode() === "fake") return true;
  const [r] = await asUser(user, (tx) => tx`select has_access() as v`);
  return r.v as boolean;
}

/** Exige login e acesso pago. Sem acesso, manda para a página de compra. */
export async function requireAccess(): Promise<SessionUser> {
  const user = await requireUser();
  if (!(await hasAccess(user))) redirect("/comprar");
  return user;
}

/** Liga ao usuário as compras feitas antes de a conta existir. */
export async function claimPurchases(user: SessionUser) {
  if (dataMode() === "fake") return 0;
  const [r] = await asUser(user, (tx) => tx`select claim_purchases() as n`);
  return Number(r.n);
}

/** Modo dev: cria (ou acha) o usuário no auth.users local. Nunca roda com Supabase. */
export async function devFindOrCreateUser(email: string): Promise<SessionUser> {
  if (authMode() !== "dev") throw new Error("só no modo dev");
  const [r] = await admin()`
    insert into auth.users (email) values (${email}) on conflict (email) do update set email = excluded.email returning id, email`;
  return { id: r.id as string, email: r.email as string };
}
