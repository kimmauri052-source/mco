import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase";
import { claimPurchases } from "@/lib/auth";
import { safeNext } from "@/lib/request";

/**
 * Destino do link mágico. Aceita os dois formatos do Supabase:
 *  - ?token_hash=...&type=email  (funciona em outro aparelho; exige ajustar o modelo de e-mail, ver backend.md)
 *  - ?code=...                    (PKCE; só no mesmo navegador)
 * Depois do login, liga compras feitas antes com o mesmo e-mail.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get("next"), "/pt-BR/inicio");
  const sb = await supabaseServer();
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const { data, error } = tokenHash && type
    ? await sb.auth.verifyOtp({ token_hash: tokenHash, type })
    : code ? await sb.auth.exchangeCodeForSession(code) : { data: { user: null }, error: new Error("sem token") };
  if (error || !data.user) return NextResponse.redirect(new URL(`/pt-BR/entrar?erro=link`, url));
  await claimPurchases({ id: data.user.id, email: (data.user.email ?? "").toLowerCase() });
  return NextResponse.redirect(new URL(next, url));
}
