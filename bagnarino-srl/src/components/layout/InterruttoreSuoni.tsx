"use client";

import { useSound } from "@/components/ui/useSound";
import { Altoparlante } from "@/components/ui/Icone";

/** Interruttore discreto nel piè di pagina: la scelta resta salvata sul dispositivo */
export function InterruttoreSuoni() {
  const { attivi, setAttivi } = useSound();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={attivi}
      onClick={() => setAttivi(!attivi)}
      className="group inline-flex min-h-[44px] items-center gap-3 rounded-[4px] pr-2 text-[15px] text-[color:var(--testo-2)] transition-colors hover:text-[color:var(--testo)]"
    >
      <span className="grid h-9 w-9 place-items-center rounded-[4px] shadow-[inset_0_0_0_1.5px_var(--linea)] transition-shadow group-hover:shadow-[inset_0_0_0_1.5px_var(--testo-2)]">
        <Altoparlante acceso={attivi} className="h-[18px] w-[18px]" />
      </span>
      <span>
        Suoni: <span className="mono text-[13px] uppercase tracking-[0.1em] text-[color:var(--testo)]">{attivi ? "sì" : "no"}</span>
      </span>
    </button>
  );
}
