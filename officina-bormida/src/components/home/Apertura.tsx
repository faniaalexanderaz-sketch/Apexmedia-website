"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { OFFICINA, ORARI_TABELLA } from "@/data/officina";
import { pulisciTarga } from "@/data/auto";
import CampoTarga, { erroreTarga } from "../moduli/CampoTarga";
import { Freccia } from "../Icone";
import { caricaGsap, quandoLibero } from "@/lib/gsap";

const ESEMPIO = "GE482KT";

/** Apertura: il nome dell'officina, cosa fa e dove, poi il preventivo dalla targa. La gomma entra rotolando e gira con lo scroll. */
const APERTI = ORARI_TABELLA.filter((o) => o.fasce !== "Chiuso");
export default function Apertura() {
  const router = useRouter();
  const [targa, setTarga] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const sezione = useRef<HTMLElement>(null);
  const giro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let annulla: (() => void) | undefined;
    let vivo = true;
    quandoLibero(() => {
      caricaGsap().then(({ gsap }) => {
        if (!vivo || !sezione.current || !giro.current) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          // solo rotazione, legata allo scroll: la gomma "rotola" mentre la pagina scende
          gsap.to(giro.current, {
            rotation: -150,
            ease: "none",
            scrollTrigger: { trigger: sezione.current, start: "top top", end: "bottom+=600 top", scrub: 0.5 },
          });
        });
        annulla = () => mm.revert();
      });
    });
    return () => {
      vivo = false;
      annulla?.();
    };
  }, []);

  function vai(t: string) {
    const e = erroreTarga(t);
    setErrore(e);
    if (e) {
      document.getElementById("targa-apertura")?.focus();
      return;
    }
    router.push(`/preventivo?targa=${t}`);
  }

  return (
    <section ref={sezione} className="apertura" aria-labelledby="titolo-apertura">
      <div className="fascia">
      <div className="apertura-dentro dentro relative pt-9 lg:pt-16">
        <h1 id="titolo-apertura" className="apertura-titolo t-espanso relative">
          Officina <br className="lg:hidden" />
          Morandini
        </h1>
        <p className="relative mt-4 max-w-[30ch] text-[19px] font-medium leading-snug lg:mt-5 lg:text-[22px]">
          {OFFICINA.sottotitolo} in {OFFICINA.indirizzo}, {OFFICINA.citta}. Dal {OFFICINA.dal}.
        </p>

        <form
          id="form-targa"
          action="/preventivo"
          method="get"
          noValidate
          className="relative mt-7 max-w-[420px] lg:mt-9"
          onSubmit={(e) => {
            e.preventDefault();
            vai(pulisciTarga(targa));
          }}
        >
          <p className="mb-3 text-[19px] font-bold leading-snug lg:text-[20px]">Preventivo in 1 minuto</p>
          <CampoTarga
            id="targa-apertura"
            nome="targa"
            etichetta="La targa della tua auto"
            aiuto="Riconosciamo l'auto e ti diamo il prezzo da–a. Senza registrarti."
            valore={targa}
            onCambia={(t) => {
              setTarga(t);
              if (errore) setErrore(null);
            }}
            errore={errore}
          />
          <button type="submit" className="btn mt-4 w-full max-w-[360px] sm:w-auto">
            Calcola il preventivo
            <Freccia />
          </button>
          <p className="mt-3 text-[16px]">
            Non hai la targa sotto mano?{" "}
            <button
              type="button"
              className="link inline-flex min-h-11 items-center font-semibold"
              onClick={() => {
                setTarga(ESEMPIO);
                vai(ESEMPIO);
              }}
            >
              Prova con {ESEMPIO}
            </button>
          </p>
        </form>

        <div className="gomma">
          <span className="ombra-terra" aria-hidden="true" />
          <div className="gomma-entra">
            <div ref={giro} className="gomma-giro">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ritagli/gomma.webp" alt="Ruota con gomma nuova e cerchio in lega a cinque razze" width={1400} height={1400} fetchPriority="high" decoding="async" />
            </div>
          </div>
        </div>
      </div>
      </div>
      <div className="apertura-fascia fascia bg-minio">
        <div className="dentro">
          <dl className="apertura-orari">
            {APERTI.map((o) => (
              <div key={o.giorni}>
                <dt className="text-[16px] font-bold">{o.giorni}</dt>
                <dd className="t-largo cifre text-[clamp(27px,3.1vw,42px)]">{o.fasce}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[17px] font-semibold">
            <a href={OFFICINA.telefonoHref} className="link inline-flex min-h-11 items-center">
              Tel. {OFFICINA.telefono}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
