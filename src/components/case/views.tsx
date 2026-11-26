import Link from "next/link";
import Image from "next/image";
import { ChevronRight, FileText, FlaskConical, Mic, ShieldAlert, Phone, Car, Files, MessageSquare, Receipt, Check, Diamond } from "lucide-react";
import type { CaseCtx } from "@/lib/case-context";
import type { Doc, Evidence } from "@/lib/content-schema";
import { caseDate, caseTime } from "@/lib/i18n";
import { Badge, ChipLink, Counter, EmptyState, SectionTitle, UnreadDot, cx } from "@/components/ui";
import { SceneHotspots } from "./scene";
import { AddNote } from "./notes";

const DOC_ICONS = { report: FileText, lab: FlaskConical, statement: Mic, alarm: ShieldAlert, phone: Phone, toll: Car, papers: Files, message: MessageSquare, receipt: Receipt } as const;

/* ---------- Briefing ---------- */
export function BriefingView({ ctx }: { ctx: CaseCtx }) {
  const { c, t } = ctx;
  const b = c.briefing;
  return (
    <div className="flex max-w-reading flex-col gap-6">
      <article className="rounded-lg border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="font-mono text-xs text-subtle"><p>{b.agency}</p><p>{b.caseNumber}</p></div>
          <span className="label -rotate-3 border-2 border-danger px-2 py-0.5 text-danger">{t("briefing.reserved")}</span>
        </div>
        <p className="label mt-5 text-highlight">{t("briefing.title")}</p>
        <h2 className="mt-1 font-display text-xl">{b.headline}</h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {([["briefing.date", b.date], ["briefing.time", b.time], ["briefing.place", b.place], ["briefing.unit", b.unit]] as const).map(([k, v]) => (
            <div key={k}><dt className="label text-subtle">{t(k)}</dt><dd className="mt-1 text-sm">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-5 text-muted">{b.summary}</p>
      </article>

      <article className="grid gap-5 rounded-lg border border-border bg-surface p-5 sm:grid-cols-[160px_1fr] sm:p-6">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md">
          <Image src={c.victim.photo} alt={c.victim.name} fill sizes="160px" className="object-cover" />
        </div>
        <div>
          <p className="label text-danger">{t("victim.label", { age: c.victim.age })}</p>
          <h2 className="mt-1 font-display text-xl">{c.victim.name}</h2>
          <dl className="mt-4 flex flex-col gap-3">
            {c.victim.facts.map((f) => (
              <div key={f.label}><dt className="label text-subtle">{f.label}</dt><dd className="mt-0.5 text-sm">{f.value}</dd></div>
            ))}
          </dl>
        </div>
      </article>
    </div>
  );
}

/* ---------- Suspects ---------- */
export function SuspectGrid({ ctx }: { ctx: CaseCtx }) {
  const { c, t, base, opened, counts } = ctx;
  return (
    <>
      <Counter done={counts.people.done} total={counts.people.total} text={t("count.people", { a: counts.people.done, b: counts.people.total })} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {c.people.map((p) => (
          <li key={p.id}>
            <Link href={`${base}/suspeitos/${p.id}`} className="group relative block aspect-[3/4] overflow-hidden rounded-lg border border-border transition duration-base hover:border-border-input">
              <Image src={p.photo} alt="" fill sizes="(min-width:1280px) 300px, 50vw" className="object-cover transition duration-base group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />
              <span className="absolute top-3 right-3 rounded-pill bg-bg/80 px-2 py-1"><UnreadDot read={opened.has(p.code)} labelRead={t("read")} labelUnread={t("unread")} /></span>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="label text-highlight">{t("suspect.label")}</p>
                <p className="mt-1 font-display text-xl">{p.name}</p>
                <p className="text-sm text-muted">{p.role}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Scene ---------- */
export function SceneView({ ctx }: { ctx: CaseCtx }) {
  const { c, t, base, opened, counts } = ctx;
  const markers = c.evidence.filter((e) => e.kind !== "midia");
  return (
    <>
      <Counter done={counts.evidence.done} total={counts.evidence.total} text={t("count.evidence", { a: counts.evidence.done, b: counts.evidence.total })} />
      <SceneHotspots
        image={c.scene.image} alt={c.scene.alt} caption={c.scene.caption} zoomLabel={t("scene.zoom")} closeLabel={t("nav.close")}
        markers={markers.map((e) => ({
          key: e.marker, kind: e.kind as "indicio" | "referencia", x: e.x!, y: e.y!, title: e.title, body: e.kind === "referencia" ? e.body.replace(/\*\*/g, "") : "",
          href: e.kind === "indicio" ? `${base}/evidencias/${e.id}` : undefined, seen: opened.has(e.code),
          label: t(e.kind === "indicio" ? "scene.clue" : "scene.ref", { m: e.marker, title: e.title }),
        }))}
      />
      <div className="mt-8"><EvidenceList ctx={ctx} /></div>
    </>
  );
}

/* ---------- Evidence ---------- */
function EvidenceRow({ e, href, read, t }: { e: Evidence; href?: string; read: boolean; t: CaseCtx["t"] }) {
  const inner = (
    <>
      <span aria-hidden className={cx("grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold",
        e.kind === "indicio" ? "bg-marker-clue text-on-highlight" : e.kind === "referencia" ? "bg-marker-ref text-on-highlight" : "bg-surface-raised text-text")}>{e.marker}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{e.title}</span>
        <span className="block truncate font-mono text-xs text-subtle">{e.code} · {e.location}</span>
        {!href && <span className="mt-1 block text-sm text-muted">{e.body.replace(/\*\*/g, "")}</span>}
      </span>
      {href && <><UnreadDot read={read} labelRead={t("read")} labelUnread={t("unread")} /><ChevronRight aria-hidden className="size-4 text-muted" /></>}
    </>
  );
  return href
    ? <Link href={href} className="flex min-h-option items-center gap-3 px-4 py-3 transition duration-fast hover:bg-surface-raised">{inner}</Link>
    : <div className="flex min-h-option items-start gap-3 px-4 py-3">{inner}</div>;
}
export function EvidenceList({ ctx, withRefs = false }: { ctx: CaseCtx; withRefs?: boolean }) {
  const { c, t, base, opened } = ctx;
  const groups = [
    { title: t("evidence.physical"), items: c.evidence.filter((e) => e.kind === "indicio"), link: true },
    { title: t("evidence.media"), items: c.evidence.filter((e) => e.kind === "midia"), link: true },
    ...(withRefs ? [{ title: t("evidence.refs"), items: c.evidence.filter((e) => e.kind === "referencia"), link: false }] : []),
  ].filter((g) => g.items.length);
  return (
    <div className="flex max-w-reading flex-col gap-6">
      {groups.map((g) => (
        <section key={g.title}>
          <SectionTitle>{g.title}</SectionTitle>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {g.items.map((e) => <li key={e.id}><EvidenceRow e={e} t={t} read={opened.has(e.code)} href={g.link ? `${base}/evidencias/${e.id}` : undefined} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- Documents ---------- */
export function DocRow({ d, href, read, t }: { d: Doc; href: string; read: boolean; t: CaseCtx["t"] }) {
  const Icon = DOC_ICONS[d.icon];
  return (
    <Link href={href} className="flex min-h-option items-center gap-3 px-4 py-3 transition duration-fast hover:bg-surface-raised">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-sm bg-surface-raised text-muted"><Icon className="size-[18px]" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{d.title}</span>
        <span className="block truncate font-mono text-xs text-subtle">{d.code} · {d.subtitle}</span>
      </span>
      <UnreadDot read={read} labelRead={t("read")} labelUnread={t("unread")} />
      <ChevronRight aria-hidden className="size-4 text-muted" />
    </Link>
  );
}
export function DocumentList({ ctx }: { ctx: CaseCtx }) {
  const { c, t, base, opened, counts } = ctx;
  const groups = (["oficial", "depoimento", "registro"] as const).map((g) => ({ g, items: c.documents.filter((d) => d.group === g) })).filter((x) => x.items.length);
  return (
    <>
      <Counter done={counts.documents.done} total={counts.documents.total} text={t("count.docs", { a: counts.documents.done, b: counts.documents.total })} />
      <div className="flex max-w-reading flex-col gap-6">
        {groups.map(({ g, items }) => (
          <section key={g}>
            <SectionTitle aside={t("count.group", { a: items.filter((d) => opened.has(d.code)).length, b: items.length })}>{t(`docs.${g}`)}</SectionTitle>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
              {items.map((d) => <li key={d.id}><DocRow d={d} t={t} read={opened.has(d.code)} href={`${base}/documentos/${d.id}`} /></li>)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

/* ---------- Timeline ---------- */
const TYPE_TONE = { registro: "success", depoimento: "warning", documento: undefined } as const;
export function TimelineView({ ctx, path, pessoa, faixa }: { ctx: CaseCtx; path: string; pessoa?: string; faixa?: string }) {
  const { c, t, locale, base } = ctx;
  const filter = c.timelineFilters.find((f) => f.id === faixa);
  const events = c.timeline.filter((e) =>
    (!pessoa || e.people.includes(pessoa)) && (!filter || (e.at >= filter.from && e.at < filter.to)));
  const q = (p?: string, f?: string) => {
    const s = new URLSearchParams(); if (p) s.set("pessoa", p); if (f) s.set("faixa", f);
    const str = s.toString(); return str ? `${path}?${str}` : path;
  };
  const codeHref = new Map<string, string>([
    ...c.documents.map((d) => [d.code, `${base}/documentos/${d.id}`] as [string, string]),
    ...c.evidence.filter((e) => e.kind !== "referencia").map((e) => [e.code, `${base}/evidencias/${e.id}`] as [string, string]),
    ...c.people.map((p) => [p.code, `${base}/documentos/${c.documents.find((d) => d.code === p.code)?.id ?? ""}`] as [string, string]),
  ]);
  const days = [...new Set(events.map((e) => e.at.slice(0, 10)))];
  const name = (id: string) => id === "vitima" ? c.victim.name.split(" ")[0] : c.people.find((p) => p.id === id)?.name ?? id;
  return (
    <div className="max-w-reading">
      <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label={t("timeline.people")}>
        <ChipLink scroll={false} href={q(undefined, faixa)} active={!pessoa}>{t("timeline.all")}</ChipLink>
        {c.people.map((p) => <ChipLink scroll={false} key={p.id} href={q(p.id, faixa)} active={pessoa === p.id}>{p.name}</ChipLink>)}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label={t("timeline.window")}>
        {c.timelineFilters.map((f) => <ChipLink scroll={false} key={f.id} href={q(pessoa, faixa === f.id ? undefined : f.id)} active={faixa === f.id}>{f.label}</ChipLink>)}
      </div>
      <dl className="mb-6 flex flex-wrap gap-x-5 gap-y-2 text-xs">
        {(["registro", "depoimento", "documento"] as const).map((k) => (
          <div key={k} className="flex items-center gap-2"><dt><Badge tone={TYPE_TONE[k]}>{t(`timeline.${k}`)}</Badge></dt><dd className="text-muted">{t(`timeline.${k}.note`)}</dd></div>
        ))}
      </dl>
      {events.length === 0 && <EmptyState title={t("timeline.empty")} action={<Link href={path} className="text-sm text-highlight underline">{t("timeline.clear")}</Link>} />}
      {days.map((day) => (
        <section key={day} className="mb-6">
          <SectionTitle>{caseDate(day + "T00:00", locale)}</SectionTitle>
          <ol>
            {events.filter((e) => e.at.startsWith(day)).map((e, i) => (
              <li key={i} className="grid grid-cols-[56px_1fr] gap-x-3 gap-y-1 border-b border-border py-3 sm:grid-cols-[64px_112px_1fr]">
                <time dateTime={e.at} className="font-mono font-semibold">{caseTime(e.at)}</time>
                <span className="sm:col-start-2"><Badge tone={TYPE_TONE[e.type]}>{t(`timeline.${e.type}`)}</Badge></span>
                <div className="col-start-2 sm:col-start-3 sm:row-start-1">
                  <p className="text-sm">{e.text}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {e.sources.map((s) => codeHref.get(s)
                      ? <Link key={s} href={codeHref.get(s)!} className="rounded-sm border border-border px-1.5 font-mono text-xs text-muted hover:border-border-input hover:text-text">{s}</Link>
                      : <span key={s} className="rounded-sm border border-border px-1.5 font-mono text-xs text-muted">{s}</span>)}
                    {e.people.length > 0 && <span className="text-xs text-subtle">· {e.people.map(name).join(", ")}</span>}
                    <AddNote variant="ghost" refCode={`${caseTime(e.at)} ${e.sources[0]}`} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/* ---------- Reflection ---------- */
export function ReflectionView({ ctx }: { ctx: CaseCtx }) {
  const { c, t } = ctx;
  return (
    <section className="mb-8 max-w-reading">
      <SectionTitle>{t("review.questions")}</SectionTitle>
      <ul className="flex flex-col gap-2">
        {c.reflection.map((q) => (
          <li key={q} className="flex gap-3 rounded-md bg-surface px-4 py-3 text-sm"><Diamond aria-hidden className="mt-0.5 size-3.5 shrink-0 text-highlight" />{q}</li>
        ))}
      </ul>
    </section>
  );
}

export { Check };
