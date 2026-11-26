import { Bookmark, Camera, FileText, FolderOpen, Users } from "lucide-react";
import {
  Badge, Button, Callout, ChipLink, Counter, DifficultyBadge, DurationBadge, EmptyState, Panel, ProgressBar,
  SectionTitle, Skeleton, StageStepper, UnreadDot,
} from "@/components/ui";

/** Primitivos isolados. Serve de checagem visual do sistema de design. Textos de exemplo, próprios. */
export default function DesignPage() {
  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-8">
      <p className="label text-subtle">Sistema de design · cores provisórias até o /replica-brand</p>
      <h1 className="mt-2 font-display text-display">Componentes</h1>

      <section className="mt-10"><SectionTitle>Tipografia</SectionTitle>
        <div className="flex flex-col gap-2">
          <p className="font-display text-display">Display 40 serif</p>
          <p className="font-display text-xl">Título XL 28 serif</p>
          <p className="font-display text-quote italic">“Citação em itálico, 20”</p>
          <p className="text-lg">Large 20 / 600</p><p>Base 16 corpo de texto.</p><p className="text-sm text-muted">Small 14 muted</p>
          <p className="text-xs text-subtle">XS 12 subtle</p><p className="label text-highlight">Rótulo mono 11</p>
        </div>
      </section>

      <section className="mt-10"><SectionTitle>Button</SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg">Primário</Button><Button variant="secondary" size="lg">Secundário</Button>
          <Button variant="highlight" size="lg">Destaque</Button><Button variant="highlight" size="lg" disabled>Desativado</Button>
          <Button size="lg" loading>Enviando…</Button><Button variant="danger-outline" size="sm">Perigo</Button>
          <Button variant="ghost" size="sm">Ghost</Button><Button variant="secondary" size="md">Médio</Button>
        </div>
      </section>

      <section className="mt-10"><SectionTitle>Badge · Chip</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {(["facil", "media", "dificil", "extremo"] as const).map((l) => <DifficultyBadge key={l} level={l} label={l} srPrefix="Dificuldade" />)}
          <DurationBadge label="20–30 min" /><Badge>Em casal</Badge><Badge tone="danger">+18</Badge>
          <Badge tone="success">Registro</Badge><Badge tone="warning">Depoimento</Badge>
          <Badge><UnreadDot read={false} labelRead="lido" labelUnread="não lido" />Não lido</Badge>
          <Badge><UnreadDot read labelRead="lido" labelUnread="não lido" />Lido</Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-2"><ChipLink href="/design" active>Todos</ChipLink><ChipLink href="/design" active={false}>Em casal</ChipLink><ChipLink href="/design" active={false}>Em grupo</ChipLink></div>
      </section>

      <section className="mt-10 grid gap-8 md:grid-cols-2">
        <div><SectionTitle>Progresso</SectionTitle>
          <StageStepper current={3} max={4} label="Progresso" title="Etapa 3 de 7 · Cena" />
          <div className="mt-6"><Counter done={1} total={3} text="1 de 3 fichas abertas" /></div>
          <Counter done={4} total={4} text="4 de 4 evidências examinadas" />
          <ProgressBar value={9} max={18} label="Material revisado" />
        </div>
        <div><SectionTitle>Callout · Panel</SectionTitle>
          <Callout title="Sua tarefa">Texto de exemplo do callout, com uma instrução curta para a etapa.</Callout>
          <Panel className="p-4"><p className="text-sm text-muted">Painel com superfície, borda e sombra de card.</p></Panel>
        </div>
      </section>

      <section className="mt-10 grid gap-8 md:grid-cols-2">
        <div><SectionTitle>Navegação</SectionTitle>
          <div className="flex w-sidebar flex-col gap-1 rounded-lg border border-border bg-bg-sidebar p-3">
            {[[FolderOpen, "Dossiê"], [Camera, "Cena"], [Users, "Suspeitos"], [Bookmark, "Evidências"], [FileText, "Documentos"]].map(([I, l], i) => {
              const Icon = I as typeof FolderOpen;
              return <span key={l as string} className={i === 2 ? "relative flex h-10 items-center gap-3 rounded-md bg-surface-raised px-3 text-sm text-highlight before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-highlight" : "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted"}><Icon aria-hidden className="size-[18px]" />{l as string}</span>;
            })}
          </div>
        </div>
        <div><SectionTitle>Vazio · Carregando</SectionTitle>
          <EmptyState title="Nada nessa combinação. Tente outra pessoa ou outro horário." action={<span className="text-sm text-highlight underline">Limpar filtros</span>} />
          <div className="mt-4 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-16" /></div>
        </div>
      </section>
    </main>
  );
}
