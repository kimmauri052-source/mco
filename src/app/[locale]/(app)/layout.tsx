import { Home, FolderSearch, Dices, Gift, UserRound } from "lucide-react";
import Link from "next/link";
import { NavLink, TabLink } from "@/components/shell/nav-link";
import { LangToggle } from "@/components/shell/lang-toggle";
import { getT } from "@/lib/i18n";
import { localeFrom } from "@/lib/server";

export default async function AppLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const items = [
    { href: `/${locale}/inicio`, icon: <Home />, label: t("nav.home") },
    { href: `/${locale}/casos`, icon: <FolderSearch />, label: t("nav.cases") },
    { href: `/${locale}/jogos`, icon: <Dices />, label: t("nav.games") },
    { href: `/${locale}/bonus`, icon: <Gift />, label: t("nav.bonus") },
  ];
  return (
    <div className="lg:grid lg:grid-cols-[var(--sidebar-w)_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-bg-sidebar px-3 py-6 lg:flex">
        <Link href={`/${locale}/inicio`} className="mb-6 block border-b border-border px-3 pb-5">
          <span className="flex items-center gap-2.5">
            <img src="/brand/lacre-mark.svg" alt="" width={28} height={28} className="size-7" />
            <span className="font-display text-xl">{t("brand.name")}</span>
          </span>
        </Link>
        <nav aria-label={t("nav.main")} className="flex flex-col gap-1">
          {items.map((i) => <NavLink key={i.href} href={i.href} icon={i.icon}>{i.label}</NavLink>)}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <NavLink href={`/${locale}/conta`} icon={<UserRound />}>{t("nav.account")}</NavLink>
          <div className="px-3"><LangToggle locale={locale} label={t("lang.label")} /></div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-header items-center justify-between border-b border-border bg-bg/95 px-4 backdrop-blur lg:hidden">
        <Link href={`/${locale}/inicio`} className="flex items-center gap-2 font-display text-lg"><img src="/brand/lacre-mark.svg" alt="" width={24} height={24} className="size-6" />{t("brand.name")}</Link>
        <div className="flex items-center gap-2">
          <LangToggle locale={locale} label={t("lang.label")} />
          <Link href={`/${locale}/conta`} aria-label={t("nav.account")} className="grid size-10 place-items-center rounded-md text-muted hover:text-text"><UserRound aria-hidden className="size-5" /></Link>
        </div>
      </header>

      <main id="conteudo" className="mx-auto w-full max-w-content px-4 pt-6 pb-28 sm:px-8 lg:px-10 lg:pt-10 lg:pb-16">{children}</main>

      <nav aria-label={t("nav.main")} className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-bg-sidebar pb-[env(safe-area-inset-bottom)] lg:hidden">
        {items.map((i) => <TabLink key={i.href} href={i.href} icon={i.icon}>{i.label}</TabLink>)}
      </nav>
    </div>
  );
}
