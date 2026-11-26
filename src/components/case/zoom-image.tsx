"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";

/** Imagem com visualizador em tela cheia: botões de zoom, arrastar para mover, Esc fecha. */
export function ZoomImage({ src, alt, zoomLabel, closeLabel }: { src: string; alt: string; zoomLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const zoom = (f: number) => setScale((s) => { const n = Math.min(4, Math.max(1, s * f)); if (n === 1) setPos({ x: 0, y: 0 }); return n; });
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`${zoomLabel}: ${alt}`} className="group relative mb-6 block aspect-[3/2] w-full overflow-hidden rounded-lg border border-border">
        <Image src={src} alt={alt} fill sizes="(min-width:768px) 688px, 100vw" className="object-cover" priority />
        <span aria-hidden className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-md bg-bg/80"><Maximize2 className="size-4" /></span>
      </button>
      <dialog ref={dlg} onClose={() => { setOpen(false); setScale(1); setPos({ x: 0, y: 0 }); }} aria-label={alt}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-overlay/95 p-0 text-text backdrop:bg-overlay/90">
        <div className="absolute inset-0 touch-none select-none"
          onWheel={(e) => zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15)}
          onPointerDown={(e) => { if (scale > 1) { drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; (e.target as Element).setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (drag.current) setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }); }}
          onPointerUp={() => { drag.current = null; }}>
          <div className="absolute inset-0 transition-transform duration-fast" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, cursor: scale > 1 ? "grab" : "zoom-in" }}
            onDoubleClick={() => zoom(scale > 1 ? 0 : 2)}>
            <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
          </div>
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
          <button type="button" onClick={() => zoom(1 / 1.5)} aria-label={zoomLabel + " −"} className="grid size-11 place-items-center rounded-md bg-bg/80"><ZoomOut aria-hidden className="size-5" /></button>
          <button type="button" onClick={() => zoom(1.5)} aria-label={zoomLabel + " +"} className="grid size-11 place-items-center rounded-md bg-bg/80"><ZoomIn aria-hidden className="size-5" /></button>
          <button type="button" onClick={() => setOpen(false)} aria-label={closeLabel} autoFocus className="grid size-11 place-items-center rounded-md bg-bg/80"><X aria-hidden className="size-5" /></button>
        </div>
      </dialog>
    </>
  );
}
