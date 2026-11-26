import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Ban, FileSearch, Gavel, Globe, MousePointerClick, RefreshCcw, Smartphone, Undo2 } from "lucide-react";
import { getT } from "@/lib/i18n";
import { listCases, localeFrom } from "@/lib/server";
import { dataMode } from "@/lib/env";
import { admin } from "@/lib/data/pg";
import { PublicShell } from "@/components/public-shell";
import { ButtonLink, SectionTitle } from "@/components/ui";

/** Preço vem do banco a cada visita: nada de pré-gerar no build. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await localeFrom(params);
  return { title: { absolute: getT(locale)("landing.title") } };
}

/** Página de venda. Só afirma o que o produto já faz hoje (ver replica/launch/landing.md). Sem prova social inventada. */
export default async function Landing({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const cases = listCases(locale).filter((c) => c.status === "publicado");
  const [product] = dataMode() === "postgres" ? await admin()`select price_cents, currency from products where code = 'acesso-vitalicio' and active` : [];
  const price = product ? new Intl.NumberFormat(locale, { style: "currency", currency: product.currency as string }).format(Number(product.price_cents) / 100) : null;
  const steps = [
    { icon: <FileSearch />, text: t("landing.how1") },
    { icon: <MousePointerClick />, text: t("landing.how2") },
    { icon: <Gavel />, text: t("landing.how3") },
  ];
  const features = [
    { icon: <Ban />, title: t("landing.f1t"), text: t("landing.f1") },
    { icon: <Undo2 />, title: t("landing.f2t"), text: t("landing.f2") },
    { icon: <FileSearch />, title: t("landing.f3t"), text: t("landing.f3") },
    { icon: <RefreshCcw />, title: t("landing.f4t"), text: t("landing.f4") },
    { icon: <Globe />, title: t("landing.f5t"), text: t("landing.f5") },
  ];
  const faq = [1, 2, 3, 4, 5].map((i) => ({ q: t(`landing.q${i}` as never), a: t(`landing.a${i}` as never, { n: cases.length }) }));
  const cta = (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href={`/${locale}/comprar`} size="lg">{t("landing.cta")}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
      <ButtonLink href={`/${locale}/entrar`} variant="secondary" size="lg">{t("landing.login")}</ButtonLink>
    </div>
  );
  return (
    <PublicShell locale={locale} t={t} wide>
      {/* 1. Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="font-display text-xl leading-tight sm:text-display">{t("landing.hero")}</h1>
          <p className="mt-4 max-w-reading text-lg text-muted">{t("landing.heroLead")}</p>
          <div className="mt-8">{cta}</div>
        </div>
        <figure className="overflow-hidden rounded-lg border border-border shadow-pop">
          <Image src="/brand/screens/etapa-suspeitos.webp" alt={t("landing.shotAlt")} width={1280} height={800} priority sizes="(min-width:1024px) 640px, 100vw" className="h-auto w-full" />
        </figure>
      </section>

      {/* 2. O problema (paráfrase da pesquisa; nada de citar avaliações) */}
      <section className="mt-24 max-w-reading">
        <h2 className="font-display text-xl">{t("landing.problemTitle")}</h2>
        <p className="mt-4 text-muted">{t("landing.problem1")}</p>
        <p className="mt-3 text-muted">{t("landing.problem2")}</p>
      </section>

      {/* 3. Como funciona */}
      <section className="mt-20">
        <SectionTitle>{t("landing.howTitle")}</SectionTitle>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={i} className="rounded-lg border border-border bg-surface p-5">
              <span aria-hidden className="mb-3 flex items-center gap-2 text-highlight [&>svg]:size-5">{s.icon}<span className="label">{i + 1}</span></span>
              <p className="text-sm">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Funcionalidades: as correções primeiro */}
      <section className="mt-20">
        <SectionTitle>{t("landing.featTitle")}</SectionTitle>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className="rounded-lg border border-border bg-surface p-5">
              <span aria-hidden className="text-accent [&>svg]:size-5">{f.icon}</span>
              <h3 className="mt-3 text-lg">{f.title}</h3>
              <p className="mt-1 text-sm text-muted">{f.text}</p>
            </li>
          ))}
          <li className="rounded-lg border border-border bg-surface p-5">
            <span aria-hidden className="text-accent"><Smartphone className="size-5" /></span>
            <h3 className="mt-3 text-lg">{t("landing.q5")}</h3>
            <p className="mt-1 text-sm text-muted">{t("landing.a5")}</p>
          </li>
        </ul>
      </section>

      {/* 5. Preço */}
      <section className="mt-20 max-w-reading" aria-labelledby="preco">
        <SectionTitle><span id="preco">{t("landing.priceTitle")}</span></SectionTitle>
        <div className="rounded-lg border border-border bg-surface p-6">
          <p className="text-sm text-muted">{t("buy.product")}</p>
          <p className="mt-1 font-display text-display">{price ?? "—"}</p>
          <p className="text-xs text-subtle">{t("landing.priceNote")}</p>
          <ul className="my-5 flex flex-col gap-1.5 text-sm">
            <li>· {t("buy.item.cases")}</li><li>· {t("buy.item.lifetime")}</li><li>· {t("account.refund")}</li>
          </ul>
          <ButtonLink href={`/${locale}/comprar`} size="lg" full>{t("landing.cta")}</ButtonLink>
        </div>
      </section>

      {/* 6. Perguntas */}
      <section className="mt-20 max-w-reading">
        <SectionTitle>{t("landing.faqTitle")}</SectionTitle>
        <div className="divide-y divide-border rounded-lg border border-border bg-surface">
          {faq.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
              <p className="mt-2 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Chamada final */}
      <section className="mt-20 mb-8 rounded-lg border border-border bg-surface p-8 text-center">
        <h2 className="font-display text-xl">{t("landing.finalTitle")}</h2>
        <div className="mt-6 flex justify-center">{cta}</div>
      </section>
    </PublicShell>
  );
}
