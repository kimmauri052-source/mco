"use client";
import { useActionState } from "react";
import { Lock } from "lucide-react";
import { startCheckout, type CheckoutState } from "@/lib/checkout";
import { Button } from "@/components/ui";

export function CheckoutButton({ locale, labels }: { locale: string; labels: Record<"buy" | "unavailable" | "limited" | "failed" | "redirecting", string> }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, undefined);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="locale" value={locale} />
      <Button type="submit" size="lg" full loading={pending}><Lock aria-hidden className="size-4" />{pending ? labels.redirecting : labels.buy}</Button>
      {state?.error && <p role="alert" className="text-sm text-danger">{labels[state.error]}</p>}
    </form>
  );
}
