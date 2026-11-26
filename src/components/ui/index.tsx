import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Check, Clock, Flame } from "lucide-react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ---------- Button ---------- */
type Variant = "primary" | "secondary" | "highlight" | "danger-outline" | "ghost";
type Size = "sm" | "md" | "lg";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:brightness-110",
  secondary: "border border-border-input text-text hover:bg-surface-raised",
  highlight: "bg-highlight text-on-highlight hover:brightness-110",
  "danger-outline": "border border-danger text-danger hover:bg-danger/10",
  ghost: "text-muted hover:bg-surface-raised hover:text-text",
};
const sizes: Record<Size, string> = {
  sm: "h-control-sm px-3 text-xs gap-1.5",
  md: "h-control-md px-5 text-sm gap-2",
  lg: "h-control-lg px-6 text-sm gap-2",
};
export function buttonClass(variant: Variant = "primary", size: Size = "md", full = false) {
  return cx(
    "inline-flex select-none items-center justify-center rounded-md font-semibold transition duration-fast ease-out active:scale-[.98]",
    "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 aria-disabled:pointer-events-none aria-disabled:opacity-40",
    variants[variant], sizes[size], full && "w-full",
  );
}
export function Button({ variant, size, full, className, loading, children, ...rest }:
  ComponentProps<"button"> & { variant?: Variant; size?: Size; full?: boolean; loading?: boolean }) {
  return (
    <button className={cx(buttonClass(variant, size, full), className)} aria-busy={loading || undefined} disabled={rest.disabled || loading} {...rest}>
      {loading && <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />}
      {children}
    </button>
  );
}
export function ButtonLink({ variant, size, full, className, ...rest }:
  ComponentProps<typeof Link> & { variant?: Variant; size?: Size; full?: boolean }) {
  return <Link className={cx(buttonClass(variant, size, full), className)} {...rest} />;
}

/* ---------- Typography ---------- */
export function Kicker({ children, tone = "subtle", className, as: As = "p" }: { children: ReactNode; tone?: "subtle" | "accent" | "highlight"; className?: string; as?: "p" | "h2" | "h3" | "span" | "div" }) {
  const c = { subtle: "text-subtle", accent: "text-accent", highlight: "text-highlight" }[tone];
  return <As className={cx("label", c, className)}>{children}</As>;
}
export function PageTitle({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <header className="mb-8">
      {kicker && <Kicker tone="highlight">{kicker}</Kicker>}
      <h1 className="mt-2 font-display text-xl sm:text-display">{title}</h1>
      {lead && <p className="mt-3 max-w-reading text-muted">{lead}</p>}
    </header>
  );
}
export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <h2 className="label shrink-0 text-subtle">{children}</h2>
      <span className="h-px flex-1 bg-border" aria-hidden />
      {aside && <span className="text-xs text-muted">{aside}</span>}
    </div>
  );
}

/* ---------- Badge ---------- */
export function Badge({ children, className, tone }: { children: ReactNode; className?: string; tone?: "danger" | "success" | "warning" }) {
  const t = tone === "danger" ? "border border-danger bg-transparent text-danger" : tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "";
  return <span className={cx("inline-flex h-6 items-center gap-1.5 rounded-pill bg-surface-raised px-2.5 text-xs whitespace-nowrap", t, className)}>{children}</span>;
}
const diffDot: Record<string, string> = { facil: "bg-success", media: "bg-warning", dificil: "bg-danger", extremo: "bg-danger" };
export function DifficultyBadge({ level, label, srPrefix }: { level: string; label: string; srPrefix: string }) {
  return (
    <Badge>
      {level === "extremo" ? <Flame aria-hidden className="size-3.5 text-danger" /> : <span aria-hidden className={cx("size-2 rounded-full", diffDot[level])} />}
      <span className="sr-only">{srPrefix}: </span>{label}
    </Badge>
  );
}
export function DurationBadge({ label }: { label: string }) {
  return <Badge><Clock aria-hidden className="size-3.5" />{label}</Badge>;
}
export function UnreadDot({ read, labelRead, labelUnread }: { read: boolean; labelRead: string; labelUnread: string }) {
  return read
    ? <span className="inline-flex items-center text-success"><Check aria-hidden className="size-4" /><span className="sr-only">{labelRead}</span></span>
    : <span className="inline-flex items-center"><span aria-hidden className="size-2 rounded-full bg-unread-dot" /><span className="sr-only">{labelUnread}</span></span>;
}

/* ---------- Chips ---------- */
export function ChipLink({ active, className, ...rest }: ComponentProps<typeof Link> & { active: boolean }) {
  return (
    <Link
      aria-current={active ? "true" : undefined}
      className={cx(
        "inline-flex h-8 items-center rounded-pill border px-3.5 text-sm font-medium transition duration-fast",
        active ? "border-transparent bg-highlight text-on-highlight" : "border-border text-text hover:border-border-input",
        className,
      )}
      {...rest}
    />
  );
}

/* ---------- Progress ---------- */
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-1 overflow-hidden rounded-full bg-surface-raised">
      <div className="h-full bg-highlight transition-all duration-base" style={{ width: `${pct}%` }} />
    </div>
  );
}
export function Counter({ done, total, text }: { done: number; total: number; text: string }) {
  return (
    <div className="mb-4 flex max-w-reading flex-col gap-2">
      <p className={cx("text-sm", done === total ? "text-success" : "text-muted")}>
        {done === total && <Check aria-hidden className="mr-1 inline size-4 align-[-3px]" />}{text}
      </p>
      <ProgressBar value={done} max={total} label={text} />
    </div>
  );
}

export function StageStepper({ current, max, label, title }: { current: number; max: number; label: string; title: string }) {
  return (
    <div className="max-w-reading">
      <p className="label text-highlight">{title}</p>
      <ol aria-label={label} className="mt-2 grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }, (_, i) => i + 1).map((n) => (
          <li key={n} aria-current={n === current ? "step" : undefined}
            className={cx("h-1 rounded-full", n < current || n <= max && n !== current ? "bg-highlight/70" : n === current ? "bg-highlight shadow-[0_0_8px_var(--color-highlight)]" : "bg-surface-raised")}>
            <span className="sr-only">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Callout ---------- */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="mb-6 max-w-reading rounded-r-md border-l-[3px] border-highlight bg-surface px-4 py-3.5">
      <p className="label text-highlight">{title}</p>
      <div className="mt-1">{children}</div>
    </aside>
  );
}

/* ---------- Surfaces ---------- */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-lg border border-border bg-surface shadow-card", className)}>{children}</div>;
}
export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      {icon && <span className="text-subtle">{icon}</span>}
      <p className="text-lg">{title}</p>
      {children && <p className="max-w-reading text-sm text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("animate-pulse rounded-md bg-surface-raised", className)} />;
}
