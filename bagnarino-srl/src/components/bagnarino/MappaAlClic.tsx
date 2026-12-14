"use client";

import { useState } from "react";
import { SITO } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";

/**
 * La mappa di Google NON si carica all'apertura della pagina (rallenta e mette cookie):
 * compare solo se la persona la chiede. Prima c'è la foto vera dell'ingresso.
 */
export function MappaAlClic() {
  const [aperta, setAperta] = useState(false);
  if (aperta) {
    return (
      <div className="foto dissolvenza" style={{ aspectRatio: "4 / 3" }}>
        <iframe
          src={SITO.googleMapsEmbed}
          title={`Mappa: ${SITO.nome}, ${SITO.indirizzoInRiga}`}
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
      <Foto
        foto="ingresso"
        alt="L’ingresso di Bagnarino s.r.l. in corso Lamarmora 46: due vetrine con le insegne Olivetti e i vasi rossi"
        sizes="(min-width: 1024px) 45vw, 100vw"
        proporzione="4 / 3"
        didascalia="Ci riconosci dalle insegne Olivetti e dai vasi rossi."
      />
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button variante="secondary" conSuono={false} onClick={() => setAperta(true)}>
          Mostra la mappa
        </Button>
        <p className="max-w-[26em] text-[14.5px] leading-snug text-[color:var(--testo-2)]">La mappa è di Google: aprendola, Google può usare i suoi cookie.</p>
      </div>
    </div>
  );
}
