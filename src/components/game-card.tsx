import Link from "next/link";
import type { GameContent } from "@/lib/game-schema";
import type { T } from "@/lib/i18n";
import { Badge } from "@/components/ui";

export function GameCard({ g, href, t, kicker }: { g: GameContent; href: string; t: T; kicker?: string }) {
  return (
    <article className="relative flex h-full flex-col gap-2 rounded-lg border border-border bg-surface p-5 transition duration-fast hover:border-border-input focus-within:border-border-input">
      {kicker && <p className="label text-accent">{kicker}</p>}
      <h3 className="text-lg"><Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">{g.title}</Link></h3>
      <p className="text-sm text-muted">{g.subtitle}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {g.audience.map((a) => <Badge key={a}>{t(a === "casal" ? "games.casal" : "games.grupo")}</Badge>)}
        {g.adult && <Badge tone="danger">+18</Badge>}
        <span className="text-xs text-muted">{g.items.length} {g.itemLabel}</span>
      </div>
    </article>
  );
}
