"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { markOpened } from "@/lib/actions";

/** Marca a ficha/evidência/documento como lido quando a página é aberta. */
export function MarkOpened({ slug, code, already }: { slug: string; code: string; already: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (already) return;
    markOpened(slug, code).then(() => router.refresh()).catch(() => {});
  }, [slug, code, already, router]);
  return null;
}
