"use client";

import { useState } from "react";
import type { FotoBase } from "@/content/modello";
import { useSito } from "@/components/Sito";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";

/**
 * La mappa di Google NON si carica all'apertura della pagina (rallenta e mette cookie):
 * compare solo se la persona la chiede. Prima c'è la foto vera dell'ingresso.
 */
export function MappaAlClic({ foto, didascalia, pulsante, nota }: { foto: FotoBase; didascalia: string; pulsante: string; nota: string }) {
  const [aperta, setAperta] = useState(false);
  const { mappaEmbed, nome, indirizzoInRiga } = useSito();
  if (aperta) {
    return (
      <div className="foto dissolvenza" style={{ aspectRatio: "4 / 3" }}>
        <iframe
          src={mappaEmbed}
          title={`Mappa: ${nome}, ${indirizzoInRiga}`}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div>
      <Foto foto={foto} sizes="(min-width: 1024px) 45vw, 100vw" proporzione="4 / 3" didascalia={didascalia} />
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button variante="secondary" conSuono={false} onClick={() => setAperta(true)}>
          {pulsante}
        </Button>
        <p className="max-w-[26em] text-[14.5px] leading-snug text-[color:var(--testo-2)]">{nota}</p>
      </div>
    </div>
  );
}
