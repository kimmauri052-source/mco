"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { cx } from "@/components/ui";

interface Marker { key: string; kind: "indicio" | "referencia"; x: number; y: number; title: string; body: string; href?: string; seen: boolean; label: string }

export function SceneHotspots({ image, alt, caption, markers, zoomLabel, closeLabel }: { image: string; alt: string; caption: string; markers: Marker[]; zoomLabel: string; closeLabel: string }) {
  const [ref, setRef] = useState<Marker | null>(null);
  const [zoom, setZoom] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current; if (!d) return; if (zoom && !d.open) d.showModal(); if (!zoom && d.open) d.close(); }, [zoom]);

  const pins = (big = false) => markers.map((m) => {
    const cls = cx(
      "absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-bold text-on-highlight shadow-pop transition duration-fast hover:scale-110 focus-visible:scale-110",
      big ? "size-11 text-sm" : "size-9 text-xs sm:size-8",
      m.kind === "indicio" ? "bg-marker-clue" : "bg-marker-ref",
      m.kind === "indicio" && !m.seen && "animate-pulse-ring",
      m.seen && "ring-[3px] ring-success",
    );
    const style = { left: `${m.x}%`, top: `${m.y}%` };
    return m.href
      ? <Link key={m.key} href={m.href} aria-label={m.label} title={m.title} className={cls} style={style}>{m.key}</Link>
      : <button key={m.key} type="button" aria-label={m.label} title={m.title} aria-expanded={ref?.key === m.key} className={cls} style={style}
          onClick={() => setRef(ref?.key === m.key ? null : m)}>{m.key}</button>;
  });

  return (
    <figure className="max-w-content">
      <div className="relative aspect-video overflow-hidden rounded-lg border border-border">
        <Image src={image} alt={alt} fill sizes="(min-width:1024px) 900px, 100vw" className="object-cover" priority />
        {pins()}
        <button type="button" onClick={() => setZoom(true)} aria-label={zoomLabel}
          className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-md bg-bg/80 text-text hover:bg-bg"><Maximize2 aria-hidden className="size-4" /></button>
      </div>
      <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>
      <div aria-live="polite">
        {ref && (
          <div className="mt-3 flex max-w-reading items-start gap-3 rounded-md border border-border bg-surface-raised p-4">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-marker-ref text-xs font-bold text-on-highlight">{ref.key}</span>
            <div className="flex-1"><p className="text-sm font-semibold">{ref.title}</p><p className="mt-1 text-sm text-muted">{ref.body}</p></div>
            <button type="button" onClick={() => setRef(null)} aria-label={closeLabel} className="text-muted hover:text-text"><X aria-hidden className="size-4" /></button>
          </div>
        )}
      </div>
      <dialog ref={dlg} onClose={() => setZoom(false)} aria-label={alt} className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-overlay/90">
        <div className="relative w-[min(96vw,1600px)] aspect-video">
          <Image src={image} alt={alt} fill sizes="96vw" className="object-contain" />
          {pins(true)}
          <button type="button" onClick={() => setZoom(false)} aria-label={closeLabel} autoFocus className="absolute top-2 right-2 grid size-11 place-items-center rounded-md bg-bg/80 text-text"><X aria-hidden className="size-5" /></button>
        </div>
      </dialog>
    </figure>
  );
}
