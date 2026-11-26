"use client";
import { useActionState } from "react";
import { deleteAccount } from "@/lib/auth-actions";
import { Button } from "@/components/ui";

export function DeleteAccountForm({ locale, email, labels }: { locale: string; email: string; labels: Record<"label" | "submit" | "mismatch" | "failed", string> }) {
  const [state, action, pending] = useActionState(deleteAccount, undefined);
  const msg = state?.error === "confirm" ? labels.mismatch : state?.error ? labels.failed : null;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      <label htmlFor="confirm" className="text-sm">{labels.label.replace("{email}", email)}</label>
      <input id="confirm" name="confirm" type="email" autoComplete="off" required aria-describedby={msg ? "del-msg" : undefined}
        className="h-control-md rounded-md border border-border-input bg-bg px-3 text-sm" />
      {msg && <p id="del-msg" role="alert" className="text-sm text-danger">{msg}</p>}
      <Button type="submit" variant="danger-outline" loading={pending}>{labels.submit}</Button>
    </form>
  );
}
