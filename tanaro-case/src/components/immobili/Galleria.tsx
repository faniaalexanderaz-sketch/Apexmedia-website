"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Planimetria } from "@/components/ui/Planimetria";
import type { Immobile } from "@/lib/tipi";

/** Galleria: foto + planimetria come ultima "foto". Senza foto, solo la planimetria grande. */
export function Galleria({ i }: { i: Immobile }) {
  const [k, setK] = useState(0);
  const n = i.foto.length + 1;
  const pianta = k === i.foto.length;
  return (
    <div className="relative">
      <div className="relative aspect-[16/10] overflow-hidden bg-nebbia">
        {pianta ? (
          <div className="grid h-full place-items-center bg-bianco p-6">
            <Planimetria seme={i.id} locali={i.locali} mq={i.mq} bagni={i.bagni} className="max-h-full w-full max-w-[460px]" />
          </div>
        ) : (
          <Image src={i.foto[k]} alt={`${i.indirizzo}, foto ${k + 1} di ${i.foto.length}`} fill sizes="(max-width: 768px) 100vw, 620px" className="object-cover" priority={k === 0} />
        )}
        {pianta && <span className="absolute bottom-3 left-3 chip bg-bianco text-carbone-2 ring-1 ring-linea">{i.foto.length ? "Planimetria indicativa" : "Foto in arrivo · planimetria indicativa"}</span>}
      </div>
      {n > 1 && (
        <>
          <button className="btn btn-icona absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-bianco/90 shadow-[var(--ombra-s)] hover:bg-bianco" onClick={() => setK((k - 1 + n) % n)} aria-label="Immagine precedente"><ChevronLeft size={18} /></button>
          <button className="btn btn-icona absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-bianco/90 shadow-[var(--ombra-s)] hover:bg-bianco" onClick={() => setK((k + 1) % n)} aria-label="Immagine successiva"><ChevronRight size={18} /></button>
          <div className="absolute bottom-3 right-3 flex gap-1.5" aria-hidden>
            {Array.from({ length: n }).map((_, j) => <span key={j} className={`h-1.5 rounded-full transition-all ${j === k ? "w-4 bg-bianco" : "w-1.5 bg-bianco/60"}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
