"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Buildings, Info, LockSimple, User } from "@phosphor-icons/react";
import { PROFILI, type IdProfilo } from "@data/area";
import { gsap } from "@/lib/gsap";
import { useArea } from "@/lib/area/store";
import { esagono, rivellini, stella } from "@/lib/pianta";
import { movimentoRidotto } from "@/lib/preferenze";
import { oraRoma } from "@/lib/tempo";
import { Monogramma } from "../segno/Logo";
import { Sca } from "./Sca";

const DESCR: Record<IdProfilo, string> = {
  privato: "Conto corrente, conto deposito, carta di debito, carta di credito, mutuo casa in corso.",
  impresa: "Conto aziendale, incassi POS, due carte aziendali, fido di cassa.",
};

/**
 * Accesso DIMOSTRATIVO: nessun campo da compilare. Si sceglie un cliente inventato
 * e si simula la conferma dall'app (autenticazione forte).
 */
export function Accesso() {
  const router = useRouter();
  const entra = useArea((s) => s.entra);
  const sessione = useArea((s) => s.sessione);
  const [scelto, setScelto] = useState<IdProfilo>("privato");
  const [fase, setFase] = useState<"scegli" | "sca">("scegli");
  const pianta = useRef<SVGSVGElement>(null);
  const uscito = useSearchParams().get("uscito");

  useEffect(() => {
    if (!pianta.current || movimentoRidotto()) return;
    const tr = pianta.current.querySelectorAll<SVGPathElement>("path");
    const tw = gsap.fromTo(
      tr,
      { strokeDasharray: (_i: number, t: SVGPathElement) => t.getTotalLength(), strokeDashoffset: (_i: number, t: SVGPathElement) => t.getTotalLength() },
      { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.12 },
    );
    return () => {
      tw.revert();
    };
  }, []);

  const conferma = () => {
    entra(scelto, oraRoma().iso);
    router.push("/area-clienti/home");
  };

  return (
    <div className="grid min-h-[calc(100dvh-var(--h-banner))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* lato pianta */}
      <div className="su-notte relative hidden overflow-hidden bg-notte p-12 text-avorio lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="flex items-center gap-3 self-start">
          <Monogramma className="h-11 w-11 text-avorio" />
          <span className="font-serif text-[1.3rem]">Credito Cittadella</span>
        </Link>
        <svg ref={pianta} viewBox="-104 -104 208 208" className="mx-auto w-[min(26rem,80%)] text-ottone" fill="none" stroke="currentColor" strokeWidth="0.7" aria-hidden>
          <path d={stella(100)} />
          <path d={stella(88)} opacity="0.55" />
          <path d={rivellini(100)} opacity="0.8" />
          <path d={esagono(34)} opacity="0.6" />
        </svg>
        <p className="max-w-sm text-[1rem] text-avorio/80">
          Area clienti dimostrativa. Saldi e movimenti sono inventati e restano in questo browser.
        </p>
      </div>

      {/* lato accesso */}
      <div className="flex items-center px-5 py-12 md:px-12">
        <div className="mx-auto w-full max-w-xl">
          {fase === "scegli" ? (
            <>
              <p className="occhiello flex items-center gap-2">
                <LockSimple size={16} weight="light" aria-hidden /> Area clienti
              </p>
              <h1 className="titolo-2 mt-3">Entra nell&apos;area clienti demo</h1>
              {uscito && (
                <p role="status" className="mt-4 rounded-[6px] border-l-4 border-salvia bg-carta p-4 font-semibold text-salvia-testo">
                  {uscito === "inattivita" ? "Ti abbiamo disconnesso dopo 5 minuti senza attività. I tuoi dati demo sono al sicuro." : "Sessione chiusa: sei fuori dall'area clienti."}
                </p>
              )}
              <p className="mt-4 flex items-start gap-3 rounded-[6px] border border-pietra-2 bg-carta p-4 text-[1rem]">
                <Info size={22} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
                <span>
                  <strong>Questa è una demo di presentazione.</strong> Non ci sono nome utente né password: scegli uno dei due clienti inventati ed entra.
                </span>
              </p>

              <fieldset className="mt-8">
                <legend className="etichetta">Con quale cliente vuoi entrare?</legend>
                <div className="mt-2 grid gap-3">
                  {(Object.keys(PROFILI) as IdProfilo[]).map((id) => {
                    const p = PROFILI[id];
                    const I = id === "privato" ? User : Buildings;
                    return (
                      <label key={id} className="scelta">
                        <input type="radio" name="profilo" value={id} checked={scelto === id} onChange={() => setScelto(id)} className="sr-only" />
                        <span className="flex items-start gap-4">
                          <I size={30} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
                          <span>
                            <span className="block font-semibold text-notte">
                              {p.nome} <span className="font-normal text-muto">· {p.etichetta}</span>
                            </span>
                            <span className="mt-1 block text-[0.95rem] text-muto">{DESCR[id]}</span>
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <button type="button" className="btn btn-primario mt-8 w-full sm:w-auto" onClick={() => setFase("sca")}>
                Entra con il cliente demo
              </button>
              {sessione && (
                <p className="mt-5">
                  Sei già dentro come {PROFILI[sessione.profilo].nome}.{" "}
                  <Link href="/area-clienti/home" className="link">
                    Torna all&apos;area clienti
                  </Link>
                </p>
              )}
              <p className="mt-10 text-[0.95rem] text-muto">
                <Link href="/" className="link">
                  ← Torna al sito della filiale
                </Link>
              </p>
            </>
          ) : (
            <Sca
              titolo="Conferma l'accesso dall'app sul tuo telefono"
              sotto={`Abbiamo inviato una richiesta all'app Cittadella di ${PROFILI[scelto].nome}. Hai 60 secondi per confermare.`}
              conferma={conferma}
              annulla={() => setFase("scegli")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
