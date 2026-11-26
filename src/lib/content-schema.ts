import { z } from "zod";

/** Formato de um caso. Um arquivo por idioma: content/cases/<slug>/<locale>.json */

const code = z.string().regex(/^[A-Z]{2,4}-\d{2}$|^C\d$/, "código tipo DOC-04, EV-01, INT-02 ou C1");

export const Option = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  personId: z.string().optional(),
});
export type Option = z.infer<typeof Option>;

export const Person = z.object({
  id: z.string(),
  code,
  name: z.string(),
  fullName: z.string(),
  age: z.number().int(),
  role: z.string(),
  photo: z.string(),
  statement: z.string(),
  relation: z.string(),
  motive: z.string(),
  facts: z.array(z.string()).min(1),
  docIds: z.array(z.string()),
});
export type Person = z.infer<typeof Person>;

export const Evidence = z.object({
  id: z.string(),
  code,
  marker: z.string().regex(/^(\d|[A-Z]|C\d)$/),
  kind: z.enum(["indicio", "referencia", "midia"]),
  title: z.string(),
  location: z.string(),
  image: z.string().optional(),
  body: z.string(),
  /** posição do marcador na foto da cena, em % (só indício e referência) */
  x: z.number().min(0).max(100).optional(),
  y: z.number().min(0).max(100).optional(),
});
export type Evidence = z.infer<typeof Evidence>;

export const Doc = z.object({
  id: z.string(),
  code,
  group: z.enum(["oficial", "depoimento", "registro"]),
  icon: z.enum(["report", "lab", "statement", "alarm", "phone", "toll", "papers", "message", "receipt"]),
  title: z.string(),
  subtitle: z.string(),
  body: z.string(), // markdown simples
});
export type Doc = z.infer<typeof Doc>;

export const TimelineEvent = z.object({
  at: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "hora local do caso, sem fuso: 2024-09-14T22:31"),
  type: z.enum(["registro", "depoimento", "documento"]),
  text: z.string(),
  sources: z.array(z.string()).min(1),
  people: z.array(z.string()),
});
export type TimelineEvent = z.infer<typeof TimelineEvent>;

export const CaseContent = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  number: z.number().int().positive(),
  kind: z.enum(["caso", "filme"]),
  status: z.enum(["publicado", "em_breve"]),
  difficulty: z.enum(["facil", "media", "dificil", "extremo"]),
  duration: z.tuple([z.number(), z.number()]),
  cover: z.string(),
  title: z.string(),
  tagline: z.string(),
  intro: z.object({ whatHappened: z.string(), mission: z.string() }),
  briefing: z.object({
    agency: z.string(),
    caseNumber: z.string(),
    date: z.string(),
    time: z.string(),
    place: z.string(),
    unit: z.string(),
    headline: z.string(),
    summary: z.string(),
  }),
  victim: z.object({
    name: z.string(),
    age: z.number(),
    photo: z.string(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
  }),
  people: z.array(Person).min(2),
  scene: z.object({ image: z.string(), caption: z.string(), alt: z.string() }),
  evidence: z.array(Evidence).min(1),
  documents: z.array(Doc).min(1),
  timeline: z.array(TimelineEvent).min(1),
  timelineFilters: z.array(z.object({ id: z.string(), label: z.string(), from: z.string(), to: z.string() })),
  reflection: z.array(z.string()).min(1),
  accusation: z.object({
    whoPrompt: z.string(),
    who: z.array(Option).min(2),
    motivePrompt: z.string(),
    motive: z.array(Option).min(2),
    timePrompt: z.string(),
    time: z.array(Option).min(2),
    evidencePrompt: z.string(),
    evidence: z.object({ min: z.number().int(), max: z.number().int(), options: z.array(Option).min(2) }),
  }),
});
export type CaseContent = z.infer<typeof CaseContent>;

/** Gabarito. Só existe no servidor: content/cases/<slug>/solution.json */
export const Solution = z.object({
  who: z.string(),
  motive: z.string(),
  time: z.string(),
  evidence: z.object({
    /** evidências que sustentam a acusação */
    key: z.array(z.string()).min(2),
    /** quantas da lista key precisam estar marcadas */
    minKey: z.number().int().min(1),
    /** marcar qualquer uma destas invalida a resposta */
    wrong: z.array(z.string()),
  }),
  resolution: z.record(z.string(), z.object({ title: z.string(), body: z.string(), perQuestion: z.object({ who: z.string(), motive: z.string(), time: z.string(), evidence: z.string() }) })),
});
export type Solution = z.infer<typeof Solution>;

/** Checagens que o Zod sozinho não faz: referências cruzadas. Devolve a lista de erros. */
export function crossCheck(c: CaseContent, s?: Solution, locale?: string): string[] {
  const errs: string[] = [];
  const codes = new Set([...c.documents.map((d) => d.code), ...c.evidence.map((e) => e.code), ...c.people.map((p) => p.code)]);
  const docIds = new Set(c.documents.map((d) => d.id));
  const peopleIds = new Set(c.people.map((p) => p.id));
  const allIds = [...c.documents.map((d) => d.id), ...c.evidence.map((e) => e.id), ...c.people.map((p) => p.id)];
  const dupe = allIds.find((id, i) => allIds.indexOf(id) !== i);
  if (dupe) errs.push(`id repetido: ${dupe}`);
  for (const p of c.people) for (const d of p.docIds) if (!docIds.has(d)) errs.push(`${p.id}.docIds: documento ${d} não existe`);
  for (const [i, ev] of c.timeline.entries()) {
    for (const src of ev.sources) if (!codes.has(src)) errs.push(`timeline[${i}]: fonte ${src} não existe`);
    for (const p of ev.people) if (!peopleIds.has(p) && p !== "vitima") errs.push(`timeline[${i}]: pessoa ${p} não existe`);
  }
  for (const e of c.evidence) if (e.kind !== "midia" && (e.x === undefined || e.y === undefined)) errs.push(`${e.id}: marcador sem posição x/y`);
  for (const o of c.accusation.who) if (o.personId && !peopleIds.has(o.personId)) errs.push(`acusação: pessoa ${o.personId} não existe`);
  if (s) {
    const has = (list: Option[], k: string) => list.some((o) => o.key === k);
    if (!has(c.accusation.who, s.who)) errs.push(`gabarito: who=${s.who} não está nas opções`);
    if (!has(c.accusation.motive, s.motive)) errs.push(`gabarito: motive=${s.motive} não está nas opções`);
    if (!has(c.accusation.time, s.time)) errs.push(`gabarito: time=${s.time} não está nas opções`);
    for (const k of [...s.evidence.key, ...s.evidence.wrong])
      if (!has(c.accusation.evidence.options, k)) errs.push(`gabarito: evidência ${k} não está nas opções`);
    if (s.evidence.minKey > c.accusation.evidence.max) errs.push("gabarito: minKey maior que o máximo de seleção");
    if (locale && !s.resolution[locale]) errs.push(`gabarito: falta resolução em ${locale}`);
  }
  return errs;
}
