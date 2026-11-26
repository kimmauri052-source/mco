import { z } from "zod";

export const GameContent = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  locale: z.enum(["pt-BR", "es"]),
  bonus: z.boolean().default(false),
  audience: z.array(z.enum(["casal", "grupo"])).min(1),
  adult: z.boolean(),
  title: z.string(),
  subtitle: z.string(),
  players: z.string(),
  itemLabel: z.string(), // "perguntas", "cartas", "desafios"
  howTo: z.array(z.string()).min(1),
  mode: z.enum(["cards", "quiz", "checklist"]),
  items: z.array(z.string()).min(1),
});
export type GameContent = z.infer<typeof GameContent>;
