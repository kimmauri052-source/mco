"use client";
import { useState, useTransition } from "react";
import { Shuffle, Check } from "lucide-react";
import { Button, cx } from "@/components/ui";
import { saveGame } from "@/lib/actions";

type Labels = Record<"card" | "nextCard" | "shuffle" | "answerPlaceholder" | "reveal" | "saved" | "done", string>;
const fmt = (s: string, v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), s);

export function GamePlayer({ slug, mode, items, initial, labels }: { slug: string; mode: "cards" | "quiz" | "checklist"; items: string[]; initial: Record<string, unknown>; labels: Labels }) {
  if (mode === "cards") return <Cards items={items} labels={labels} />;
  if (mode === "quiz") return <Quiz slug={slug} items={items} initial={(initial.answers as string[]) ?? []} labels={labels} />;
  return <Checklist slug={slug} items={items} initial={(initial.done as number[]) ?? []} labels={labels} />;
}

function Cards({ items, labels }: { items: string[]; labels: Labels }) {
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [i, setI] = useState(0);
  const shuffle = () => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); setI(0); };
  return (
    <div className="max-w-reading">
      <div aria-live="polite" className="flex min-h-56 flex-col justify-between rounded-lg border border-border bg-surface p-6 shadow-card">
        <p className="label text-subtle">{fmt(labels.card, { a: i + 1, b: items.length })}</p>
        <p className="font-display text-xl">{items[order[i]]}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" onClick={shuffle}><Shuffle aria-hidden className="size-4" />{labels.shuffle}</Button>
        <Button variant="highlight" size="lg" onClick={() => setI((x) => (x + 1) % items.length)}>{labels.nextCard}</Button>
      </div>
    </div>
  );
}

function Quiz({ slug, items, initial, labels }: { slug: string; items: string[]; initial: string[]; labels: Labels }) {
  const [answers, setAnswers] = useState<string[]>(() => items.map((_, i) => initial[i] ?? ""));
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState(false);
  const [, start] = useTransition();
  const persist = (next: string[]) => start(async () => { await saveGame(slug, { answers: next }); setSaved(true); });
  return (
    <ol className="flex max-w-reading flex-col gap-3">
      {items.map((q, i) => (
        <li key={i} className="rounded-lg border border-border bg-surface p-4">
          <label htmlFor={`q${i}`} className="block text-sm font-semibold">{i + 1}. {q}</label>
          <div className="mt-2 flex gap-2">
            <input id={`q${i}`} type={shown.has(i) ? "text" : "password"} autoComplete="off" value={answers[i]} placeholder={labels.answerPlaceholder}
              onChange={(e) => { const n = [...answers]; n[i] = e.target.value; setAnswers(n); setSaved(false); }}
              onBlur={() => persist(answers)}
              className="h-control-md min-w-0 flex-1 rounded-md border border-border-input bg-bg px-3 text-sm placeholder:text-subtle" />
            <Button variant="secondary" size="md" type="button" aria-pressed={shown.has(i)}
              onClick={() => setShown((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; })}>{labels.reveal}</Button>
          </div>
        </li>
      ))}
      <p aria-live="polite" className="text-xs text-muted">{saved ? labels.saved : ""}</p>
    </ol>
  );
}

function Checklist({ slug, items, initial, labels }: { slug: string; items: string[]; initial: number[]; labels: Labels }) {
  const [done, setDone] = useState<Set<number>>(new Set(initial));
  const [, start] = useTransition();
  const toggle = (i: number) => {
    const n = new Set(done); if (n.has(i)) n.delete(i); else n.add(i);
    setDone(n);
    start(() => saveGame(slug, { done: [...n] }));
  };
  return (
    <div className="max-w-reading">
      <p aria-live="polite" className="mb-3 text-sm text-muted">{fmt(labels.done, { a: done.size, b: items.length })}</p>
      <ul className="flex flex-col gap-2">
        {items.map((it, i) => (
          <li key={i}>
            <label className={cx("flex min-h-option cursor-pointer items-center gap-3 rounded-lg border bg-surface px-4 py-3 transition duration-fast",
              done.has(i) ? "border-success/60" : "border-border hover:border-border-input")}>
              <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="peer sr-only" />
              <span aria-hidden className={cx("grid size-5 shrink-0 place-items-center rounded-sm border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-focus-visible:outline-offset-2",
                done.has(i) ? "border-success bg-success text-bg" : "border-border-input")}>{done.has(i) && <Check className="size-3.5" />}</span>
              <span className={cx("text-sm", done.has(i) && "text-muted line-through")}>{it}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
