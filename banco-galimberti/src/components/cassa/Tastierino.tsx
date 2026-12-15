"use client";

import { Backspace } from "@phosphor-icons/react";

/** Tastierino numerico grande da banco (tasti da 64px). `virgola` aggiunge il tasto ",". */
export function Tastierino({ premi, virgola = true, doppioZero = false }: { premi: (t: string) => void; virgola?: boolean; doppioZero?: boolean }) {
  const tasti = ["7", "8", "9", "4", "5", "6", "1", "2", "3", virgola ? "," : doppioZero ? "00" : "", "0", "⌫"];
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tastierino numerico">
      {tasti.map((t, i) =>
        t === "" ? (
          <span key={i} />
        ) : (
          <button
            key={i}
            type="button"
            onClick={() => premi(t)}
            aria-label={t === "⌫" ? "Cancella l'ultima cifra" : t === "," ? "Virgola" : t}
            className={`num grid h-[60px] place-items-center rounded-m text-[24px] font-medium transition-colors active:translate-y-px ${
              t === "⌫" ? "bg-carta-3 text-inchiostro hover:bg-riga" : "bg-bianco text-nero ring-1 ring-inset ring-riga hover:ring-riga-forte"
            }`}
          >
            {t === "⌫" ? <Backspace size={26} /> : t}
          </button>
        ),
      )}
    </div>
  );
}

/** Applica un tasto a una stringa di euro tipo "12,5". Massimo due decimali. */
export function digitaEuro(v: string, t: string): string {
  if (t === "⌫") return v.slice(0, -1);
  if (t === ",") return v.includes(",") ? v : (v || "0") + ",";
  if (v.includes(",") && v.split(",")[1].length >= 2) return v;
  if (v === "0") return t;
  if (v.replace(",", "").length >= 7) return v;
  return v + t;
}
