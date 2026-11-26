import Link from "next/link";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import type { CaseContent } from "@/lib/content-schema";
import type { CaseProgress, Accusation } from "@/lib/data/types";
import type { T } from "@/lib/i18n";
import { Badge, DifficultyBadge, DurationBadge, ProgressBar, buttonClass, cx } from "@/components/ui";

export function CaseCard({ c, href, t, progress, accusation }: { c: CaseContent; href: string; t: T; progress?: CaseProgress | null; accusation?: Accusation | null }) {
  const num = String(c.number).padStart(3, "0");
  const inProgress = progress && !accusation;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-card transition duration-base hover:border-border-input focus-within:border-border-input">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image src={c.cover} alt="" fill sizes="(min-width:1280px) 360px, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-base group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface" />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <p className="label text-accent">{t("case.number", { n: num })}</p>
        <h3 className="font-display text-xl">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">{c.title}</Link>
        </h3>
        <p className="line-clamp-3 text-sm text-muted">{c.tagline}</p>
        <div className="flex flex-wrap gap-2">
          <DifficultyBadge level={c.difficulty} label={t(`difficulty.${c.difficulty}`)} srPrefix={t("difficulty.label")} />
          <DurationBadge label={t("duration", { a: c.duration[0], b: c.duration[1] })} />
          {accusation && (
            <Badge tone={accusation.score === 4 ? "success" : "warning"}>
              <CheckCircle2 aria-hidden className="size-3.5" />
              {t(accusation.score === 4 ? "case.solved" : "case.failed", { score: accusation.score })}
            </Badge>
          )}
        </div>
        {inProgress && (
          <div className="mt-1 flex flex-col gap-1.5">
            <ProgressBar value={progress.maxStage} max={7} label={t("case.continueAt", { n: progress.currentStage })} />
            <p className="text-xs text-highlight">{t("case.continueAt", { n: progress.currentStage })}</p>
          </div>
        )}
        <span aria-hidden className={cx(buttonClass(inProgress || accusation ? "secondary" : "primary", "lg", true), "mt-auto")}>
          {accusation ? t("case.review") : inProgress ? t("case.continue") : t("case.start")}
        </span>
      </div>
    </article>
  );
}

export function UpcomingCard({ n, t }: { n: number; t: T }) {
  return (
    <div className="flex min-h-28 flex-col justify-center gap-1 rounded-lg border border-dashed border-border p-4">
      <p className="label text-subtle">{t("case.number", { n: String(n).padStart(3, "0") })}</p>
      <p className="text-sm text-muted">{t("cases.soon")}</p>
    </div>
  );
}
