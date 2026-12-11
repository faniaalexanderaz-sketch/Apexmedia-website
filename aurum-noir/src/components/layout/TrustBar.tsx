import { t } from "@/i18n";
import { IconaFreddo, IconaFurgone, IconaLucchetto, IconaProvenienza } from "../ui/Icone";

const VOCI = [
  { icona: IconaProvenienza, titolo: t.fiducia.provenienza, testo: "Origine, allevamento e codice CITES su ogni latta" },
  { icona: IconaFreddo, titolo: t.fiducia.freddo, testo: "Dal produttore alla tua porta, senza interruzioni" },
  { icona: IconaFurgone, titolo: t.fiducia.consegna, testo: "Data a scelta, mai nel weekend per il fresco" },
  { icona: IconaLucchetto, titolo: t.fiducia.pagamenti, testo: "Apple Pay, Google Pay, carta, PayPal" },
];

export function TrustBar({ compatta = false }: { compatta?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 ${compatta ? "gap-y-3" : ""}`}>
      {VOCI.map(({ icona: Icona, titolo, testo }) => (
        <li key={titolo} className="flex items-start gap-3">
          <Icona className={`${compatta ? "h-5 w-5" : "h-6 w-6"} mt-0.5 shrink-0 text-aurum`} />
          <div>
            <p className={`${compatta ? "text-[13px]" : "text-[14px]"} leading-snug font-medium`}>{titolo}</p>
            {!compatta ? <p className="mt-1 text-[13px] leading-snug text-fumo">{testo}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Riga di fiducia da mettere vicino a ogni CTA d'acquisto */
export function FiduciaCta({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-fumo ${className}`}>
      <span className="inline-flex items-center gap-1.5">
        <IconaFreddo className="h-3.5 w-3.5 text-aurum" /> Catena del freddo 0–4 °C
      </span>
      <span className="inline-flex items-center gap-1.5">
        <IconaProvenienza className="h-3.5 w-3.5 text-aurum" /> Provenienza tracciata
      </span>
      <span className="inline-flex items-center gap-1.5">
        <IconaLucchetto className="h-3.5 w-3.5 text-aurum" /> Pagamento sicuro
      </span>
    </p>
  );
}
