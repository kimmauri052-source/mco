import { NextResponse, type NextRequest } from "next/server";
import { LOCALES, DEFAULT_LOCALE } from "./lib/locales";

/**
 * 1. Garante um id anônimo em cookie (PROVISÓRIO, até o login do /replica-backend).
 * 2. Manda caminhos sem idioma para /pt-BR/...
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (!(LOCALES as readonly string[]).includes(first) && pathname !== "/design") {
    const preferred = req.cookies.get("locale")?.value;
    const locale = (LOCALES as readonly string[]).includes(preferred ?? "") ? preferred : DEFAULT_LOCALE;
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${locale}/inicio` : `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  if (req.cookies.get("uid")) return NextResponse.next();
  const uid = crypto.randomUUID();
  req.cookies.set("uid", uid);
  const res = NextResponse.next({ request: { headers: req.headers } });
  res.cookies.set("uid", uid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|cases|favicon.ico|.*\\.(?:svg|png|jpg|webp|ico|css|js|woff2?)$).*)"],
};
