import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Gavel, RotateCcw } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { db } from "@/lib/server";
import { resetCase } from "@/lib/actions";
import { FreePage } from "@/components/case/free-page";
import { ProgressBar, SectionTitle, ButtonLink, cx } from "@/components/ui";
import { ConfirmSubmit } from "@/components/confirm-submit";
import type { MessageKey } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, base, counts, progress, opened, user } = ctx;
  const notes = await db.getNotes(user.id, slug);
  const done = counts.people.done + counts.evidence.done + counts.documents.done;
  const total = counts.people.total + counts.evidence.total + counts.documents.total;
  const pct = Math.round((done / total) * 100);
  const stage = Math.min(progress?.currentStage ?? 1, 5);
  const reset = resetCase.bind(null, locale, slug);
  const sections = [
    { href: `${base}/etapa/1`, title: t("stage.1"), note: t("dossier.briefing") },
    { href: `${base}/cena`, title: t("case.scene"), note: c.scene.caption.split("·")[0] },
    { href: `${base}/suspeitos`, title: t("case.suspects"), note: t("count.people", { a: counts.people.done, b: counts.people.total }), ok: counts.people.done === counts.people.total },
    { href: `${base}/evidencias`, title: t("case.evidence"), note: t("count.evidence", { a: counts.evidence.done, b: counts.evidence.total }), ok: counts.evidence.done === counts.evidence.total },
    { href: `${base}/documentos`, title: t("case.documents"), note: t("count.docs", { a: counts.documents.done, b: counts.documents.total }), ok: counts.documents.done === counts.documents.total },
    { href: `${base}/linha-do-tempo`, title: t("case.timeline"), note: t("dossier.facts", { n: c.timeline.length }) },
    { href: `${base}/notas`, title: t("notes.title"), note: notes.body ? t("dossier.notesFilled", { n: notes.body.length }) : t("dossier.notesEmpty") },
  ];
  return (
    <FreePage ctx={ctx} kicker={t("dossier.kicker", { n: c.briefing.caseNumber })} title={c.title} backHref={base}>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="rounded-lg border border-border bg-surface p-5">
            <div className="flex items-baseline justify-between"><p className="label text-subtle">{t("dossier.reviewed")}</p><p className="font-mono text-sm">{done}/{total} · {pct}%</p></div>
            <div className="mt-3"><ProgressBar value={done} max={total} label={t("dossier.reviewed")} /></div>
          </section>
          {progress && (
            <section className="rounded-lg border border-highlight/40 bg-surface p-5">
              <p className="label text-highlight">{t("dossier.guided")}</p>
              <p className="mt-1">{t("dossier.continue", { n: stage, name: t(`stage.${stage}` as MessageKey) })}</p>
              <p className="mt-1 text-sm text-muted">{t("dossier.free")}</p>
              <ButtonLink href={`${base}/etapa/${stage}`} variant="highlight" size="md" className="mt-4">{t("case.continue")}</ButtonLink>
            </section>
          )}
          <section>
            <SectionTitle>{t("dossier.sections")}</SectionTitle>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
              {sections.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="flex min-h-option items-center gap-3 px-4 py-3 hover:bg-surface-raised">
                    <span className="flex-1"><span className="block text-sm font-semibold">{s.title}</span><span className={cx("block text-xs", s.ok ? "text-success" : "text-muted")}>{s.note}</span></span>
                    <ChevronRight aria-hidden className="size-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="flex flex-col gap-8">
          <section>
            <SectionTitle>{t("dossier.people")}</SectionTitle>
            <ul className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              {c.people.map((p) => (
                <li key={p.id}>
                  <Link href={`${base}/suspeitos/${p.id}`} className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-2 text-center hover:border-border-input lg:flex-row lg:text-left">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-md"><Image src={p.photo} alt="" fill sizes="56px" className="object-cover" /></span>
                    <span className="min-w-0"><span className="block text-sm font-semibold">{p.name}</span><span className="hidden truncate text-xs text-muted lg:block">{p.role}</span></span>
                    {opened.has(p.code) && <span className="sr-only">{t("read")}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-lg border border-danger/60 bg-surface p-5">
            <p className="flex items-center gap-2 font-semibold text-danger"><Gavel aria-hidden className="size-4" />{t("dossier.accuse")}</p>
            <p className="mt-1 text-sm text-muted">{t("dossier.accuseNote")}</p>
            <ButtonLink href={`${base}/acusacao`} variant="danger-outline" size="md" className="mt-4" full>{t("case.accuse")}</ButtonLink>
          </section>
          <form action={reset}>
            <ConfirmSubmit message={t("dossier.resetConfirm")} variant="ghost" size="md" full><RotateCcw aria-hidden className="size-4" />{t("dossier.reset")}</ConfirmSubmit>
          </form>
        </div>
      </div>
    </FreePage>
  );
}
