/** Tipos da camada de dados. As mesmas assinaturas valem para o fake (arquivo JSON) e para o Supabase. */

export type CaseStatus = "in_progress" | "accused" | "solved" | "failed";

export interface CaseProgress {
  userId: string;
  caseSlug: string;
  currentStage: number; // 1..7
  maxStage: number; // 1..7
  openedItems: string[]; // códigos: INT-01, EV-03, DOC-04
  status: CaseStatus;
  attempt: number;
  startedAt: string;
  updatedAt: string;
}

export interface AccusationAnswers {
  who: string;
  motive: string;
  time: string;
  evidence: string[];
}

export interface AccusationResult {
  who: boolean;
  motive: boolean;
  time: boolean;
  evidence: boolean;
}

export interface Accusation {
  userId: string;
  caseSlug: string;
  attempt: number;
  answers: AccusationAnswers;
  result: AccusationResult;
  score: number; // 0..4
  submittedAt: string;
}

export interface Notes {
  body: string;
  updatedAt: string | null;
}

export interface DataLayer {
  getProgress(userId: string, slug: string): Promise<CaseProgress | null>;
  listProgress(userId: string): Promise<CaseProgress[]>;
  startCase(userId: string, slug: string): Promise<CaseProgress>;
  markOpened(userId: string, slug: string, code: string): Promise<CaseProgress>;
  /** abre etapas até `stage` (nunca diminui max_stage) e define a etapa atual */
  reachStage(userId: string, slug: string, stage: number): Promise<CaseProgress>;
  resetCase(userId: string, slug: string): Promise<CaseProgress>;

  getNotes(userId: string, slug: string): Promise<Notes>;
  saveNotes(userId: string, slug: string, body: string): Promise<Notes>;

  getAccusation(userId: string, slug: string, attempt: number): Promise<Accusation | null>;
  /** lança DuplicateError se já houver acusação nessa tentativa */
  insertAccusation(a: Accusation): Promise<Accusation>;

  getGameSave(userId: string, slug: string): Promise<Record<string, unknown>>;
  saveGame(userId: string, slug: string, data: Record<string, unknown>): Promise<void>;
}

export class DuplicateError extends Error {}
