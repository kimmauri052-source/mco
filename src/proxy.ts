import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { LOCALES, DEFAULT_LOCALE } from "./lib/locales";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ANON_MODE = !SUPABASE_URL && process.env.ALLOW_DEV_LOGIN !== "1";

/**
 * 1. Caminhos sem idioma vão para /pt-BR/... (ou o idioma salvo no cookie).
 * 2. Passa o caminho atual às páginas (x-pathname), para "entrar e voltar".
 * 3. Supabase: renova o token da sessão a cada requisição (cookies http-only).
 * 4. Sem Supabase nem login dev: cria o id anônimo de desenvolvimento.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  const unlocalized = ["design", "auth"].includes(first);

  if (!(LOCALES as readonly string[]).includes(first) && !unlocalized) {
    const preferred = req.cookies.get("locale")?.value ?? "";
    const locale = (LOCALES as readonly string[]).includes(preferred) ? preferred : DEFAULT_LOCALE;
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${locale}/inicio` : `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  const headers = new Headers(req.headers);
  headers.set("x-pathname", pathname + search);
  let res = NextResponse.next({ request: { headers } });

  if (SUPABASE_URL && SUPABASE_KEY) {
    const sb = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) req.cookies.set(name, value);
          res = NextResponse.next({ request: { headers } });
          for (const { name, value, options } of list) res.cookies.set(name, value, options);
        },
      },
    });
    await sb.auth.getUser();
  } else if (ANON_MODE && !req.cookies.get("uid")) {
    const uid = crypto.randomUUID();
    req.cookies.set("uid", uid);
    res = NextResponse.next({ request: { headers } });
    res.cookies.set("uid", uid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  res.headers.set("x-frame-options", "DENY");
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  res.headers.set("x-content-type-options", "nosniff");
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|cases|favicon.ico|.*\\.(?:svg|png|jpg|webp|ico|css|js|woff2?)$).*)"],
};
