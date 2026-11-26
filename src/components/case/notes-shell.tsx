import type { ReactNode } from "react";
import { NotesDrawer, NotesProvider } from "./notes";
import { db } from "@/lib/server";
import type { CaseCtx } from "@/lib/case-context";

/** Caderno de notas do caso (estado + gaveta), comum ao modo livre e ao modo guiado. */
export async function CaseNotesShell({ ctx, slug, children }: { ctx: CaseCtx; slug: string; children: ReactNode }) {
  const { t, user, locale } = ctx;
  const notes = await db.getNotes(user.id, slug);
  const labels = {
    title: t("notes.title"), placeholder: t("notes.placeholder"), saved: t("notes.saved"), saving: t("notes.saving"), error: t("notes.error"),
    idle: t("notes.idle"), clear: t("notes.clear"), clearConfirm: t("notes.clearConfirm"), add: t("notes.add"), close: t("nav.close"), label: t("notes.label"),
  };
  return (
    <NotesProvider slug={slug} locale={locale} draftKey={`${user.id}:${slug}`} initial={notes.body} initialAt={notes.updatedAt} labels={labels}>
      {children}
      <NotesDrawer />
    </NotesProvider>
  );
}
