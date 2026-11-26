"use client";
import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { useNotes } from "./notes";

export function OpenNotesButton({ label, icon }: { label: string; icon?: ReactNode }) {
  const { setOpen } = useNotes();
  return <Button variant="secondary" size="lg" onClick={() => setOpen(true)}>{icon}{label}</Button>;
}
