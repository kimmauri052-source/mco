import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale, T } from "@/lib/i18n";
import { LangToggle } from "@/components/shell/lang-toggle";

/** Moldura das páginas públicas (entrar, comprar, obrigado, privacidade). */
export function PublicShell({ locale, t, children, wide }: { locale: Locale; t: T; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-header items-center justify-between border-b border-border px-4 sm:px-8">
        <Link href={`/${locale}/inicio`} className="flex items-center gap-2 font-display text-lg"><img src="/brand/lacre-mark.svg" alt="" width={24} height={24} className="size-6" />{t("brand.name")}</Link>
        <LangToggle locale={locale} label={t("lang.label")} />
      </header>
      <main id="conteudo" className={`mx-auto w-full flex-1 px-4 py-12 sm:px-6 ${wide ? "max-w-content" : "max-w-reading"}`}>{children}</main>
      <footer className="border-t border-border px-4 py-6 text-center text-xs text-subtle">
        <Link href={`/${locale}/privacidade`} className="hover:text-text">{t("legal.privacy")}</Link>
        <span aria-hidden className="mx-2">·</span>
        <Link href={`/${locale}/termos`} className="hover:text-text">{t("legal.terms")}</Link>
      </footer>
    </div>
  );
}
