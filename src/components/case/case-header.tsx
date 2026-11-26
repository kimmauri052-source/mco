import Link from "next/link";
import { ArrowLeft, ChevronLeft, FolderOpen } from "lucide-react";
import { NotesToggle } from "./notes";
import { buttonClass, cx } from "@/components/ui";

/**
 * Cabeçalho das páginas internas do caso.
 * focus = modo guiado (sem barra lateral): fica no topo e oferece o atalho para o dossiê.
 */
export function CaseHeader({ backHref, backLabel, kicker, title, stageHref, stageLabel, focus, dossierHref, dossierLabel }: {
  backHref: string; backLabel: string; kicker: string; title: string; stageHref?: string; stageLabel?: string;
  focus?: boolean; dossierHref?: string; dossierLabel?: string;
}) {
  return (
    <div data-full={focus || undefined} className={cx("sticky z-10 -mx-4 mb-6", focus ? "top-0" : "top-[45px] lg:top-0", " flex h-header items-center gap-2 border-b border-border bg-bg/95 px-2 backdrop-blur sm:-mx-8 sm:px-4 lg:-mx-10")}>
      <Link href={backHref} aria-label={backLabel} className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-raised hover:text-text"><ChevronLeft aria-hidden className="size-5" /></Link>
      <div className="min-w-0 flex-1">
        <p className="label truncate text-subtle">{kicker}</p>
        <p className="truncate text-sm font-semibold">{title}</p>
      </div>
      {stageHref && stageLabel && (
        <Link href={stageHref} className={buttonClass("secondary", "sm")}><ArrowLeft aria-hidden className="size-3.5" />{stageLabel}</Link>
      )}
      {dossierHref && dossierLabel && (
        <Link href={dossierHref} className={buttonClass("secondary", "sm")}><FolderOpen aria-hidden className="size-3.5" />{dossierLabel}</Link>
      )}
      <NotesToggle />
    </div>
  );
}
