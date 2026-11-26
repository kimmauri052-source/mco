import "server-only";
import fs from "node:fs";
import path from "node:path";
import {
  DuplicateError,
  type Accusation,
  type CaseProgress,
  type DataLayer,
  type Notes,
} from "./types";

/**
 * Camada de dados PROVISÓRIA: um arquivo JSON em .data/store.json.
 * Só para desenvolvimento. O /replica-backend troca por Supabase com as mesmas assinaturas.
 */

interface Store {
  progress: Record<string, CaseProgress>;
  notes: Record<string, Notes>;
  accusations: Record<string, Accusation>;
  games: Record<string, Record<string, unknown>>;
}

const FILE = path.join(process.cwd(), ".data", "store.json");
const k = (...parts: (string | number)[]) => parts.join("|");

function load(): Store {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Store;
  } catch {
    return { progress: {}, notes: {}, accusations: {}, games: {} };
  }
}
function save(s: Store) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(s, null, 2));
  fs.renameSync(tmp, FILE);
}
function mutate<R>(fn: (s: Store) => R): R {
  const s = load();
  const r = fn(s);
  save(s);
  return r;
}
const now = () => new Date().toISOString();

function fresh(userId: string, slug: string, attempt = 1): CaseProgress {
  return { userId, caseSlug: slug, currentStage: 1, maxStage: 1, openedItems: [], status: "in_progress", attempt, startedAt: now(), updatedAt: now() };
}

export const fakeData: DataLayer = {
  async getProgress(userId, slug) {
    return load().progress[k(userId, slug)] ?? null;
  },
  async listProgress(userId) {
    return Object.values(load().progress)
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async startCase(userId, slug) {
    return mutate((s) => (s.progress[k(userId, slug)] ??= fresh(userId, slug)));
  },
  async markOpened(userId, slug, code) {
    return mutate((s) => {
      const p = (s.progress[k(userId, slug)] ??= fresh(userId, slug));
      if (!p.openedItems.includes(code)) {
        p.openedItems.push(code);
        p.updatedAt = now();
      }
      return p;
    });
  },
  async reachStage(userId, slug, stage) {
    const st = Math.min(7, Math.max(1, Math.trunc(stage)));
    return mutate((s) => {
      const p = (s.progress[k(userId, slug)] ??= fresh(userId, slug));
      p.maxStage = Math.max(p.maxStage, st);
      p.currentStage = st;
      p.updatedAt = now();
      return p;
    });
  },
  async resetCase(userId, slug) {
    return mutate((s) => {
      const prev = s.progress[k(userId, slug)];
      const p = fresh(userId, slug, (prev?.attempt ?? 0) + 1);
      s.progress[k(userId, slug)] = p;
      return p;
    });
  },
  async getNotes(userId, slug) {
    return load().notes[k(userId, slug)] ?? { body: "", updatedAt: null };
  },
  async saveNotes(userId, slug, body) {
    return mutate((s) => (s.notes[k(userId, slug)] = { body, updatedAt: now() }));
  },
  async getAccusation(userId, slug, attempt) {
    return load().accusations[k(userId, slug, attempt)] ?? null;
  },
  async insertAccusation(a) {
    return mutate((s) => {
      const key = k(a.userId, a.caseSlug, a.attempt);
      if (s.accusations[key]) throw new DuplicateError("já existe acusação nesta tentativa");
      s.accusations[key] = a;
      return a;
    });
  },
  async getGameSave(userId, slug) {
    return load().games[k(userId, slug)] ?? {};
  },
  async saveGame(userId, slug, data) {
    mutate((s) => {
      s.games[k(userId, slug)] = data;
    });
  },
};
