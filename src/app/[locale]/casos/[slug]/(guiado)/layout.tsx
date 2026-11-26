import { caseContext } from "@/lib/case-context";
import { CaseNotesShell } from "@/components/case/notes-shell";

/**
 * Modo guiado (etapas, acusação, resolução): tela inteira, sem barra lateral.
 * O cabeçalho de cada página leva ao dossiê; o botão principal fica fixo no rodapé.
 */
export default async function GuidedLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  return (
    <CaseNotesShell ctx={ctx} slug={slug}>
      {/* coluna de leitura centralizada; cabeçalho e rodapé fixos (data-full) ocupam a largura toda */}
      <main id="conteudo" className="w-full px-4 pb-8 sm:px-8 lg:px-10 [&>*:not([data-full])]:mx-auto [&>*:not([data-full])]:max-w-reading">{children}</main>
    </CaseNotesShell>
  );
}
