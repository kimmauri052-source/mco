"use client";
import { useActionState } from "react";
import { Undo2 } from "lucide-react";
import { requestRefund, type RefundState } from "@/lib/refund";
import { Button } from "@/components/ui";

type L = Record<"button" | "confirm" | "done" | "expired" | "invalid" | "unavailable" | "limited" | "failed" | "until", string>;

export function RefundButton({ locale, purchaseId, labels }: { locale: string; purchaseId: string; labels: L }) {
  const [state, action, pending] = useActionState<RefundState, FormData>(requestRefund, undefined);
  if (state?.status === "done") return <p role="status" className="text-xs text-success">{labels.done}</p>;
  const msg = state?.status ? labels[state.status] : null;
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(labels.confirm)) e.preventDefault(); }} className="flex flex-col items-end gap-1">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="purchase" value={purchaseId} />
      <Button type="submit" variant="ghost" size="sm" loading={pending}><Undo2 aria-hidden className="size-3.5" />{labels.button}</Button>
      <span className="text-[11px] text-subtle">{labels.until}</span>
      {msg && <p role="alert" className="text-xs text-danger">{msg}</p>}
    </form>
  );
}
