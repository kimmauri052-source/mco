import "server-only";
import type postgres from "postgres";
import { admin, asUser } from "./pg";
import { DuplicateError, type Accusation, type CaseProgress, type DataLayer } from "./types";

/** Camada de dados real (Postgres do Supabase). Mesmas assinaturas do fake. */

type Row = Record<string, unknown>;
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));

function toProgress(r: Row): CaseProgress {
  return {
    userId: r.user_id as string,
    caseSlug: r.case_slug as string,
    currentStage: Number(r.current_stage),
    maxStage: Number(r.max_stage),
    openedItems: (r.opened_items as string[]) ?? [],
    status: r.status as CaseProgress["status"],
    attempt: Number(r.attempt),
    startedAt: iso(r.started_at),
    updatedAt: iso(r.updated_at),
  };
}

function toAccusation(r: Row): Accusation {
  return {
    userId: r.user_id as string,
    caseSlug: r.case_slug as string,
    attempt: Number(r.attempt),
    answers: { who: r.who as string, motive: r.motive as string, time: r.time_key as string, evidence: r.evidence as string[] },
    result: r.result as Accusation["result"],
    score: Number(r.score),
    submittedAt: iso(r.submitted_at),
  };
}

const u = (id: string) => ({ id });

async function ensure(tx: postgres.TransactionSql, userId: string, slug: string) {
  const [r] = await tx`
    insert into case_progress (user_id, case_slug) values (${userId}, ${slug})
    on conflict (user_id, case_slug) do update set user_id = excluded.user_id
    returning *`;
  return r;
}

export const postgresData: DataLayer = {
  async getProgress(userId, slug) {
    const [r] = await asUser(u(userId), (tx) => tx`select * from case_progress where user_id = ${userId} and case_slug = ${slug}`);
    return r ? toProgress(r) : null;
  },
  async listProgress(userId) {
    const rows = await asUser(u(userId), (tx) => tx`select * from case_progress where user_id = ${userId} order by updated_at desc`);
    return rows.map(toProgress);
  },
  async startCase(userId, slug) {
    return toProgress(await asUser(u(userId), (tx) => ensure(tx, userId, slug)));
  },
  async markOpened(userId, slug, code) {
    return toProgress(await asUser(u(userId), async (tx) => {
      await ensure(tx, userId, slug);
      const [r] = await tx`
        update case_progress
        set opened_items = case when ${code} = any(opened_items) then opened_items else array_append(opened_items, ${code}) end
        where user_id = ${userId} and case_slug = ${slug}
        returning *`;
      return r;
    }));
  },
  async reachStage(userId, slug, stage) {
    const st = Math.min(7, Math.max(1, Math.trunc(stage)));
    return toProgress(await asUser(u(userId), async (tx) => {
      await ensure(tx, userId, slug);
      const [r] = await tx`
        update case_progress set max_stage = greatest(max_stage, ${st}), current_stage = ${st}
        where user_id = ${userId} and case_slug = ${slug} returning *`;
      return r;
    }));
  },
  async resetCase(userId, slug) {
    return toProgress(await asUser(u(userId), async (tx) => {
      const [r] = await tx`
        insert into case_progress (user_id, case_slug) values (${userId}, ${slug})
        on conflict (user_id, case_slug) do update set
          attempt = case_progress.attempt + 1, current_stage = 1, max_stage = 1,
          opened_items = '{}', status = 'in_progress', started_at = now(), finished_at = null
        returning *`;
      return r;
    }));
  },
  async getNotes(userId, slug) {
    const [r] = await asUser(u(userId), (tx) => tx`select body, updated_at from case_notes where user_id = ${userId} and case_slug = ${slug}`);
    return r ? { body: r.body as string, updatedAt: iso(r.updated_at) } : { body: "", updatedAt: null };
  },
  async saveNotes(userId, slug, body) {
    const [r] = await asUser(u(userId), (tx) => tx`
      insert into case_notes (user_id, case_slug, body) values (${userId}, ${slug}, ${body})
      on conflict (user_id, case_slug) do update set body = excluded.body
      returning body, updated_at`);
    return { body: r.body as string, updatedAt: iso(r.updated_at) };
  },
  async getAccusation(userId, slug, attempt) {
    const [r] = await asUser(u(userId), (tx) => tx`select * from accusations where user_id = ${userId} and case_slug = ${slug} and attempt = ${attempt}`);
    return r ? toAccusation(r) : null;
  },
  async insertAccusation(a) {
    // Gravada como dono do banco: o usuário não tem permissão de escrever pontuação.
    const sql = admin();
    try {
      await sql.begin(async (tx) => {
        await tx`
          insert into accusations (user_id, case_slug, attempt, who, motive, time_key, evidence, score, result, submitted_at)
          values (${a.userId}, ${a.caseSlug}, ${a.attempt}, ${a.answers.who}, ${a.answers.motive}, ${a.answers.time},
                  ${a.answers.evidence}, ${a.score}, ${sql.json(a.result as never)}, ${a.submittedAt})`;
        await tx`
          update case_progress set status = ${a.score === 4 ? "solved" : "failed"}, finished_at = now()
          where user_id = ${a.userId} and case_slug = ${a.caseSlug} and attempt = ${a.attempt}`;
      });
    } catch (e) {
      if ((e as { code?: string }).code === "23505") throw new DuplicateError("já existe acusação nesta tentativa");
      throw e;
    }
    return a;
  },
  async getGameSave(userId, slug) {
    const [r] = await asUser(u(userId), (tx) => tx`select data from game_saves where user_id = ${userId} and game_slug = ${slug}`);
    return (r?.data as Record<string, unknown>) ?? {};
  },
  async saveGame(userId, slug, data) {
    await asUser(u(userId), (tx) => tx`
      insert into game_saves (user_id, game_slug, data) values (${userId}, ${slug}, ${tx.json(data as never)})
      on conflict (user_id, game_slug) do update set data = excluded.data`);
  },
};
