import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { LOCALES, isLocale, getT } from "@/lib/i18n";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getT(isLocale(locale) ? locale : "pt-BR");
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: t("brand.name"), template: `%s · ${t("brand.name")}` },
    description: t("landing.heroLead"),
    openGraph: { siteName: t("brand.name"), locale: locale === "es" ? "es_ES" : "pt_BR", type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#0a0e1a", colorScheme: "dark" };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body className="min-h-dvh bg-bg text-text antialiased">{children}<Analytics /></body>
    </html>
  );
}
