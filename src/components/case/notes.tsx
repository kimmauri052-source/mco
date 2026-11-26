"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { NotebookPen, X, Trash2 } from "lucide-react";
import { saveNotes } from "@/lib/actions";
import { Button, cx } from "@/components/ui";

type Status = "idle" | "saving" | "saved" | "error";
export type NotesLabels = Record<"title" | "placeholder" | "saved" | "saving" | "error" | "idle" | "clear" | "clearConfirm" | "add" | "close" | "label", string>;

interface Ctx {
  body: string; setBody: (s: string) => void; saveNow: () => void; status: Status; savedAt: string | null;
  open: boolean; setOpen: (b: boolean) => void; append: (ref: string) => void; retry: () => void; labels: NotesLabels; locale: string;
}
const NotesCtx = createContext<Ctx | null>(null);
export const useNotes = () => {
  const c = useContext(NotesCtx);
  if (!c) throw new Error("NotesProvider ausente");
  return c;
};

export function NotesProvider({ slug, locale, draftKey, initial, initialAt, labels, children }: { slug: string; locale: string; draftKey: string; initial: string; initialAt: string | null; labels: NotesLabels; children: ReactNode }) {
  const [body, setBodyState] = useState(initial);
  const [status, setStatus] = useState<Status>("idle");
  const [savedAt, setSavedAt] = useState<string | null>(initialAt);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(body);
  const dirty = useRef(false);
  // Rascunho no navegador: cobre recarregar/fechar antes do salvamento chegar e quedas de conexão.
  // A chave inclui o id do usuário, para não misturar contas no mesmo aparelho.
  const draft = useRef({
    key: `notes-draft:${draftKey}`,
    write(body: string) { try { localStorage.setItem(this.key, JSON.stringify({ body, at: Date.now() })); } catch {} },
    read(): { body: string; at: number } | null { try { return JSON.parse(localStorage.getItem(this.key) ?? "null"); } catch { return null; } },
    clear() { try { localStorage.removeItem(this.key); } catch {} },
  }).current;

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    setStatus("saving");
    try {
      const sent = latest.current;
      const r = await saveNotes(slug, sent);
      setSavedAt(r.updatedAt); setStatus("saved");
      if (latest.current === sent) draft.clear();
    } catch {
      dirty.current = true; setStatus("error");
    }
  }, [slug]);

  const setBody = useCallback((s: string) => {
    latest.current = s; dirty.current = true; setBodyState(s);
    draft.write(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
  }, [flush]);

  // Página fechando, recarregando ou indo para segundo plano: o navegador cancela fetch comum,
  // então mandamos o que falta por sendBeacon (entrega garantida mesmo com a página saindo).
  useEffect(() => {
    const beacon = () => {
      if (!dirty.current) return;
      if (timer.current) clearTimeout(timer.current);
      const sent = navigator.sendBeacon?.("/api/notes", new Blob([JSON.stringify({ slug, body: latest.current })], { type: "application/json" }));
      if (sent) dirty.current = false;
    };
    const onVisibility = () => { if (document.visibilityState === "hidden") beacon(); };
    window.addEventListener("pagehide", beacon);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", beacon);
      document.removeEventListener("visibilitychange", onVisibility);
      flush(); // saindo do caso pela navegação interna: a página continua viva, a server action dá conta
    };
  }, [flush, slug]);

  // Ao abrir: rascunho local mais novo que o servidor vence e é salvo.
  useEffect(() => {
    const d = draft.read();
    if (!d) return;
    const serverAt = initialAt ? Date.parse(initialAt) : 0;
    if (d.at > serverAt && d.body !== initial) setBody(d.body);
    else draft.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const append = useCallback((ref: string) => {
    const cur = latest.current;
    setBody(`${cur}${cur && !cur.endsWith("\n") ? "\n" : ""}[${ref}] `);
    setOpen(true);
  }, [setBody]);

  const saveNow = useCallback(() => { if (timer.current) clearTimeout(timer.current); flush(); }, [flush]);

  return <NotesCtx.Provider value={{ body, setBody, saveNow, status, savedAt, open, setOpen, append, retry: flush, labels, locale }}>{children}</NotesCtx.Provider>;
}

export function NotesStatus() {
  const { status, savedAt, labels, retry, locale } = useNotes();
  // A hora depende do fuso do aparelho: só formatamos no navegador, para o HTML do servidor não divergir (erro de hidratação).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const time = savedAt && mounted ? new Date(savedAt).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : null;
  return (
    <p aria-live="polite" className={cx("text-xs", status === "error" ? "text-danger" : "text-muted")}>
      {status === "saving" ? labels.saving
        : status === "error" ? <button type="button" onClick={retry} className="underline">{labels.error}</button>
        : time ? labels.saved.replace("{time}", time) : labels.idle}
    </p>
  );
}

export function NotesEditor({ autoFocus, tall }: { autoFocus?: boolean; tall?: boolean }) {
  const { body, setBody, labels } = useNotes();
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus && ref.current) { const el = ref.current; el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }, [autoFocus]);
  return (
    <textarea ref={ref} aria-label={labels.label} value={body} onChange={(e) => setBody(e.target.value)} placeholder={labels.placeholder} maxLength={50000}
      className={cx("w-full resize-y rounded-md border border-border-input bg-surface p-3 text-base leading-relaxed placeholder:text-subtle", tall ? "min-h-[50vh]" : "min-h-[40vh]")} />
  );
}

export function ClearNotes() {
  const { setBody, saveNow, labels, body } = useNotes();
  return (
    <Button variant="danger-outline" size="sm" disabled={!body} onClick={() => { if (confirm(labels.clearConfirm)) { setBody(""); saveNow(); } }}>
      <Trash2 aria-hidden className="size-3.5" />{labels.clear}
    </Button>
  );
}

export function NotesToggle() {
  const { setOpen, labels } = useNotes();
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={labels.title}
      className="grid size-10 place-items-center rounded-md text-muted hover:bg-surface-raised hover:text-text">
      <NotebookPen aria-hidden className="size-5" />
    </button>
  );
}

export function AddNote({ refCode, variant = "secondary" }: { refCode: string; variant?: "secondary" | "ghost" }) {
  const { append, labels } = useNotes();
  return (
    <Button variant={variant} size={variant === "ghost" ? "sm" : "lg"} onClick={() => append(refCode)}>
      <NotebookPen aria-hidden className="size-4" />{variant === "ghost" ? "+ nota" : labels.add}
    </Button>
  );
}

export function NotesDrawer() {
  const { open, setOpen, labels } = useNotes();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current; if (!d) return;
    if (open && !d.open) {
      d.showModal(); // o navegador foca o primeiro botão; levamos o foco para o fim do texto
      const ta = d.querySelector("textarea");
      if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={dialog} onClose={() => setOpen(false)} aria-labelledby="notes-title"
      onClick={(e) => { if (e.target === dialog.current) setOpen(false); }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[420px] border-l border-border bg-surface-raised p-0 text-text shadow-pop backdrop:bg-overlay/70 open:flex open:flex-col">
      <div className="flex h-header items-center justify-between border-b border-border px-4">
        <h2 id="notes-title" className="font-semibold">{labels.title}</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="grid size-10 place-items-center rounded-md text-muted hover:bg-surface hover:text-text"><X aria-hidden className="size-5" /></button>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <NotesEditor />
        <div className="flex items-center justify-between"><NotesStatus /><ClearNotes /></div>
      </div>
    </dialog>
  );
}
