import { KeyRound } from "lucide-react";

/** Marchio Immobiliare Bellingeri: una chiave in un quadrato cobalto e il nome in Wix Madefor Display.
 *  `compatto` lascia solo il simbolo (nell'ingresso il nome è già il titolo grande). */
export function Marchio({ className, compatto }: { className?: string; compatto?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-carbone ${className ?? ""}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-s)] bg-cobalto text-white" aria-hidden>
        <KeyRound size={20} strokeWidth={2.2} />
      </span>
      {!compatto && (
        <span className="leading-none">
          <span className="block whitespace-nowrap text-xs font-semibold text-carbone-2">Immobiliare</span>
          <span className="display mt-0.5 block text-[1.25rem] leading-none">Bellingeri</span>
        </span>
      )}
    </span>
  );
}
