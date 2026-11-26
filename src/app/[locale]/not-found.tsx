import Link from "next/link";
import { getT } from "@/lib/i18n";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  const t = getT("pt-BR");
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="label text-accent">404</p>
        <h1 className="mt-2 font-display text-xl">{t("notfound.title")}</h1>
        <Link href="/" className={buttonClass("secondary", "md") + " mt-6"}>{t("notfound.back")}</Link>
      </div>
    </main>
  );
}
