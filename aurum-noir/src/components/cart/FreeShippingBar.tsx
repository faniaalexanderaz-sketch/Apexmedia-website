import { euro } from "@/lib/format";
import { SPEDIZIONE } from "@/lib/site";
import { t } from "@/i18n";
import { IconaFreddo } from "../ui/Icone";

export function FreeShippingBar({ totale }: { totale: number }) {
  const manca = Math.max(0, SPEDIZIONE.sogliaGratuita - totale);
  const pct = Math.min(100, (totale / SPEDIZIONE.sogliaGratuita) * 100);
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[13px] text-avorio/90">
        <IconaFreddo className="h-4 w-4 text-aurum" />
        {manca > 0 ? t.carrello.soglia(euro(manca)) : <span className="text-perla">{t.carrello.sogliaRaggiunta} ✓</span>}
      </p>
      <div className="h-[3px] overflow-hidden rounded-full bg-avorio/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Avanzamento verso la spedizione gratuita">
        <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${pct}%`, background: "var(--oro-metallo)" }} />
      </div>
    </div>
  );
}
