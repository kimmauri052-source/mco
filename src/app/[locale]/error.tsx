"use client";
import { useParams } from "next/navigation";
import { getT, isLocale } from "@/lib/i18n";
import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { locale } = useParams<{ locale: string }>();
  const t = getT(isLocale(locale) ? locale : "pt-BR");
  return (
    <div role="alert" className="mx-auto max-w-reading px-4 py-24 text-center">
      <h1 className="font-display text-xl">{t("error.title")}</h1>
      <Button variant="secondary" className="mt-6" onClick={reset}>{t("error.retry")}</Button>
    </div>
  );
}
