"use client";
import { usePathname } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/locales";
import { cx } from "@/components/ui";

const labels: Record<Locale, string> = { "pt-BR": "PT", es: "ES" };

export function LangToggle({ locale, label }: { locale: Locale; label: string }) {
  const path = usePathname();
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-pill border border-border p-0.5">
      {LOCALES.map((l) => (
        <a key={l} href={path.replace(`/${locale}`, `/${l}`)} lang={l} hrefLang={l}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => { document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`; }}
          className={cx("rounded-pill px-2.5 py-1 text-xs font-semibold", l === locale ? "bg-surface-raised text-text" : "text-muted hover:text-text")}>
          {labels[l]}
        </a>
      ))}
    </div>
  );
}
