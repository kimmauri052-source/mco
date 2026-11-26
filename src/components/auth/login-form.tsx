"use client";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { requestLogin, type LoginState } from "@/lib/auth-actions";
import { Button } from "@/components/ui";

type L = Record<"email" | "submit" | "sending" | "sent" | "sentHint" | "invalid" | "limited" | "error" | "dev", string>;

export function LoginForm({ locale, next, labels, devMode }: { locale: string; next: string; labels: L; devMode: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLogin, { status: "idle" });
  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-lg border border-success/50 bg-surface p-5">
        <p className="flex items-center gap-2 font-semibold text-success"><MailCheck aria-hidden className="size-5" />{labels.sent.replace("{email}", state.email ?? "")}</p>
        <p className="mt-2 text-sm text-muted">{labels.sentHint}</p>
      </div>
    );
  }
  const msg = state.status === "invalid" ? labels.invalid : state.status === "limited" ? labels.limited : state.status === "error" ? labels.error : null;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email" className="text-sm font-semibold">{labels.email}</label>
      <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" aria-invalid={state.status === "invalid" || undefined}
        aria-describedby={msg ? "login-msg" : undefined}
        className="h-control-lg rounded-md border border-border-input bg-surface px-4 text-base placeholder:text-subtle aria-invalid:border-danger" placeholder="voce@exemplo.com" />
      {msg && <p id="login-msg" role="alert" className="text-sm text-danger">{msg}</p>}
      <Button type="submit" size="lg" loading={pending}>{pending ? labels.sending : labels.submit}</Button>
      {devMode && <p className="rounded-md border border-warning/50 px-3 py-2 text-xs text-warning">{labels.dev}</p>}
    </form>
  );
}
