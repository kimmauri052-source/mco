"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { submitAccusation } from "@/lib/actions";
import { Button, buttonClass, cx } from "@/components/ui";

interface Opt { key: string; label: string; photo?: string }
interface Q { id: "who" | "motive" | "time" | "evidence"; prompt: string; multi: boolean; min?: number; max?: number; options: Opt[] }
type Labels = Record<"kicker" | "before" | "beforeBody" | "beforeWarn" | "keep" | "keepHref" | "start" | "q" | "pickOne" | "pickMany" | "selected" | "max" | "back" | "next" | "submit" | "confirm" | "sending" | "error", string>;
const fmt = (s: string, v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), s);

export function AccusationWizard({ locale, slug, questions, labels }: { locale: string; slug: string; questions: Q[]; labels: Labels }) {
  const [step, setStep] = useState(-1);
  const [single, setSingle] = useState<Record<string, string>>({});
  const [multi, setMulti] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (step < 0) {
    return (
      <section className="max-w-reading rounded-lg border border-border bg-surface p-6">
        <p className="label text-accent">{labels.kicker}</p>
        <h1 className="mt-2 font-display text-xl">{labels.before}</h1>
        <p className="mt-3 text-muted">{labels.beforeBody}</p>
        <p className="mt-3 flex gap-2 text-sm text-warning"><AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />{labels.beforeWarn}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href={labels.keepHref} className={buttonClass("secondary", "lg")}>{labels.keep}</Link>
          <Button variant="primary" size="lg" onClick={() => setStep(0)}>{labels.start}</Button>
        </div>
      </section>
    );
  }

  const q = questions[step];
  const last = step === questions.length - 1;
  const valid = q.multi ? multi.length >= (q.min ?? 1) && multi.length <= (q.max ?? 99) : !!single[q.id];
  const atMax = q.multi && multi.length >= (q.max ?? 99);

  const submit = () => {
    if (!confirm(labels.confirm)) return;
    setError(null);
    start(async () => {
      const r = await submitAccusation(locale, slug, { who: single.who, motive: single.motive, time: single.time, evidence: multi });
      if (r?.error) setError(labels.error);
    });
  };

  return (
    <form className="max-w-reading" onSubmit={(e) => { e.preventDefault(); if (!valid) return; if (last) submit(); else setStep(step + 1); }}>
      <ol aria-hidden className="mb-5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${questions.length}, 1fr)` }}>
        {questions.map((_, i) => <li key={i} className={cx("h-1 rounded-full", i <= step ? "bg-accent" : "bg-surface-raised")} />)}
      </ol>
      <fieldset>
        <legend className="mb-5">
          <span className="label block text-accent">{fmt(labels.q, { a: step + 1, b: questions.length })}</span>
          <span className="mt-1.5 block font-display text-xl">{q.prompt}</span>
          <span className="mt-1 block text-sm text-muted">{q.multi ? fmt(labels.pickMany, { min: q.min ?? 1, max: q.max ?? 99 }) : labels.pickOne}</span>
        </legend>
        {q.multi && <p aria-live="polite" className="mb-3 text-sm text-muted">{fmt(labels.selected, { a: multi.length, b: q.max ?? 99 })}{atMax && <> · <span className="text-warning">{fmt(labels.max, { n: q.max ?? 99 })}</span></>}</p>}
        <div className="flex flex-col gap-2">
          {q.options.map((o) => {
            const checked = q.multi ? multi.includes(o.key) : single[q.id] === o.key;
            const disabled = q.multi && !checked && atMax;
            return (
              <label key={o.key} className={cx(
                "flex min-h-option cursor-pointer items-center gap-3.5 rounded-lg border bg-surface px-4 py-2.5 transition duration-fast has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                checked ? "border-2 border-highlight px-[15px]" : "border-border hover:border-border-input",
                disabled && "cursor-not-allowed opacity-40")}>
                <input type={q.multi ? "checkbox" : "radio"} name={q.id} value={o.key} checked={checked} disabled={disabled} className="sr-only"
                  onChange={() => q.multi
                    ? setMulti((m) => m.includes(o.key) ? m.filter((x) => x !== o.key) : [...m, o.key])
                    : setSingle((s) => ({ ...s, [q.id]: o.key }))} />
                <span aria-hidden className={cx("grid size-5 shrink-0 place-items-center border-2", q.multi ? "rounded-sm" : "rounded-full",
                  checked ? "border-highlight bg-highlight text-on-highlight" : "border-border-input")}>
                  {checked && (q.multi ? <Check className="size-3.5" /> : <span className="size-2 rounded-full bg-on-highlight" />)}
                </span>
                {o.photo && <span className="relative size-11 shrink-0 overflow-hidden rounded-md"><Image src={o.photo} alt="" fill sizes="44px" className="object-cover" /></span>}
                <span className="text-base">{o.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" size="lg" onClick={() => setStep(step - 1)}>{labels.back}</Button>
        <Button type="submit" variant={last ? "primary" : "highlight"} size="lg" disabled={!valid} loading={pending}>{pending ? labels.sending : last ? labels.submit : labels.next}</Button>
      </div>
    </form>
  );
}
