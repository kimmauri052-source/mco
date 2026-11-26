"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/** Item de navegação lateral. Ativo quando a rota atual começa com href (ou é igual, se exact). */
export function NavLink({ href, icon, children, exact, badge }: { href: string; icon: ReactNode; children: ReactNode; exact?: boolean; badge?: ReactNode }) {
  const path = usePathname();
  const active = exact ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative flex h-10 items-center gap-3 rounded-md px-3 text-sm transition duration-fast",
        active
          ? "bg-surface-raised text-highlight before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-highlight"
          : "text-muted hover:bg-surface hover:text-text",
      )}
    >
      <span aria-hidden className="[&>svg]:size-[18px]">{icon}</span>
      <span className="flex-1 truncate">{children}</span>
      {badge}
    </Link>
  );
}

/** Barra inferior do mobile. */
export function TabLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  const path = usePathname();
  const active = path === href || path.startsWith(href + "/");
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={cx("flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px]", active ? "text-highlight" : "text-muted")}>
      <span aria-hidden className="[&>svg]:size-5">{icon}</span>{children}
    </Link>
  );
}
