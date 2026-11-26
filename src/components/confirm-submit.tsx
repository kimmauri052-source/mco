"use client";
import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui";

/** Botão de submit que pede confirmação antes de enviar o formulário. */
export function ConfirmSubmit({ message, ...rest }: ComponentProps<typeof Button> & { message: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" loading={pending} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }} {...rest} />;
}
