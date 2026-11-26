import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { ClearNotes, NotesEditor, NotesStatus } from "@/components/case/notes";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  return (
    <FreePage ctx={ctx} kicker={ctx.t("notes.kicker")} title={ctx.t("notes.title")} lead={ctx.t("notes.lead")}>
      <div className="max-w-reading">
        <NotesEditor tall />
        <div className="mt-3 flex items-center justify-between gap-3"><NotesStatus /><ClearNotes /></div>
      </div>
    </FreePage>
  );
}
