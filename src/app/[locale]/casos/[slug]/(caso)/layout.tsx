import Link from "next/link";
import { FolderOpen, Camera, Users, Bookmark, FileText, Clock, NotebookPen, Gavel } from "lucide-react";
import { NavLink } from "@/components/shell/nav-link";
import { NotesDrawer, NotesProvider } from "@/components/case/notes";
import { caseContext } from "@/lib/case-context";
import { db } from "@/lib/server";
import { cx } from "@/components/ui";

export default async function CaseLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const { t, c, base, counts, user } = await caseContext(locale, slug);
  const notes = await db.getNotes(user.id, slug);
  const num = String(c.number).padStart(3, "0");
  const badge = (d: number, total: number) => (
    <span className={cx("text-[11px] tabular-nums", d === total ? "text-success" : "text-subtle")}>{d}/{total}</span>
  );
  const links = [
    { href: `${base}/dossie`, icon: <FolderOpen />, label: t("case.dossier") },
    { href: `${base}/cena`, icon: <Camera />, label: t("case.scene") },
    { href: `${base}/suspeitos`, icon: <Users />, label: t("case.suspects"), badge: badge(counts.people.done, counts.people.total) },
    { href: `${base}/evidencias`, icon: <Bookmark />, label: t("case.evidence"), badge: badge(counts.evidence.done, counts.evidence.total) },
    { href: `${base}/documentos`, icon: <FileText />, label: t("case.documents"), badge: badge(counts.documents.done, counts.documents.total) },
    { href: `${base}/linha-do-tempo`, icon: <Clock />, label: t("case.timeline") },
    { href: `${base}/notas`, icon: <NotebookPen />, label: t("case.notes") },
  ];
  const labels = {
    title: t("notes.title"), placeholder: t("notes.placeholder"), saved: t("notes.saved"), saving: t("notes.saving"), error: t("notes.error"),
    idle: t("notes.idle"), clear: t("notes.clear"), clearConfirm: t("notes.clearConfirm"), add: t("notes.add"), close: t("nav.close"), label: t("notes.label"),
  };
  return (
    <NotesProvider slug={slug} locale={locale} draftKey={`${user.id}:${slug}`} initial={notes.body} initialAt={notes.updatedAt} labels={labels}>
      <div className="lg:grid lg:grid-cols-[var(--sidebar-w)_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-bg-sidebar px-3 py-6 lg:flex">
          <Link href={`/${locale}/casos`} className="mb-6 block border-b border-border px-3 pb-5">
            <span className="label text-accent">{t("case.number", { n: num })}</span>
            <span className="mt-1 block font-display text-lg leading-snug">{c.title}</span>
          </Link>
          <nav aria-label={t("case.nav")} className="flex flex-col gap-1">
            {links.map((l) => <NavLink key={l.href} href={l.href} icon={l.icon} badge={l.badge}>{l.label}</NavLink>)}
          </nav>
          <Link href={`${base}/acusacao`} className="mt-auto flex h-10 items-center gap-3 rounded-md border border-danger px-3 text-sm text-danger transition duration-fast hover:bg-danger/10">
            <Gavel aria-hidden className="size-[18px]" />{t("case.accuse")}
          </Link>
        </aside>

        <div className="min-w-0">
          <nav aria-label={t("case.nav")} className="sticky top-0 z-20 flex gap-1 overflow-x-auto border-b border-border bg-bg-sidebar px-2 py-2 lg:hidden">
            <Link href={`/${locale}/casos`} className="label shrink-0 self-center px-2 text-accent">#{num}</Link>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="shrink-0 rounded-pill px-3 py-1.5 text-xs text-muted hover:bg-surface hover:text-text">{l.label}</Link>
            ))}
            <Link href={`${base}/acusacao`} className="shrink-0 rounded-pill border border-danger px-3 py-1.5 text-xs text-danger">{t("case.accuse")}</Link>
          </nav>
          <main id="conteudo" className="mx-auto w-full max-w-content px-4 pb-16 sm:px-8 lg:px-10">{children}</main>
        </div>
      </div>
      <NotesDrawer />
    </NotesProvider>
  );
}
