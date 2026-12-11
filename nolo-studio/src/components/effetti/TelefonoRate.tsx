import { HERO } from "@/lib/offerta";

/**
 * Telefono disegnato in CSS (forma originale, nessun marchio): il cartellino "a rate" appeso
 * si allarga e diventa il sito. Animazione solo CSS (globals.css, .tr-*), in loop.
 * Con "riduci movimento" si vede direttamente il sito con il cartellino accanto.
 */
export default function TelefonoRate({ className = "" }: { className?: string }) {
  const c = HERO.cartellino;
  return (
    <div className={`tr relative mx-auto ${className}`} aria-hidden="true">
      <div className="bagliore inset-[-25%] opacity-60" />
      <div className="telefono tr-telefono relative">
        <div className="tr-schermo">
          {/* il sito che nasce dal cartellino */}
          <div className="tr-sito">
            <div className="flex items-center justify-between px-[8%] pt-[16%]">
              <span className="h-[5px] w-[30%] rounded bg-white/80" />
              <span className="h-[5px] w-[12%] rounded bg-rosso" />
            </div>
            <div className="mt-[14%] px-[8%]">
              <span className="block h-[11px] w-[85%] rounded bg-white" />
              <span className="mt-[6%] block h-[11px] w-[60%] rounded bg-rosso shadow-[0_0_10px_#E23B33]" />
              <span className="mt-[9%] block h-[4px] w-[90%] rounded bg-white/30" />
              <span className="mt-[4%] block h-[4px] w-[70%] rounded bg-white/30" />
              <span className="mt-[12%] block rounded-full bg-gradient-to-b from-[#f0544b] to-rosso-scuro py-[7%] text-center text-[9px] font-extrabold text-white">
                Prenota
              </span>
            </div>
            <div className="mt-[12%] grid grid-cols-2 gap-[6%] px-[8%]">
              <span className="aspect-square rounded-lg bg-white/10" />
              <span className="aspect-square rounded-lg bg-rosso/30" />
              <span className="aspect-square rounded-lg bg-rosso/20" />
              <span className="aspect-square rounded-lg bg-white/10" />
            </div>
          </div>
          {/* il cartellino che si allarga e diventa il sito */}
          <div className="tr-cartellino">
            <span className="tr-foro" />
            <span className="titolo corsivo rosso block text-[30px] leading-none">{c.sopra}</span>
            <span className="mt-2 block text-[15px] font-extrabold text-white">{c.oggi}</span>
            <span className="block text-[12px] font-bold text-cenere">{c.poi}</span>
          </div>
        </div>
      </div>
      {/* cartellino appeso fuori dal telefono, che oscilla */}
      <div className="tr-appeso">
        <span className="tr-filo" />
        <span className="tr-etichetta">
          <span className="titolo corsivo text-[15px] leading-none">{c.sopra}</span>
        </span>
      </div>
    </div>
  );
}
