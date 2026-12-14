"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { traccia } from "@/lib/traccia";
import { Button } from "@/components/ui/Button";
import { Avviso } from "@/components/ui/Icone";
import { useSound } from "@/components/ui/useSound";
import { LIMITI_PROMEMORIA, controllaPromemoria, dataInChiaro, leggiData, oggi, type CampiPromemoria, type ErroriPromemoria, type MessaggiPromemoria } from "./regole";

export type TestiPromemoria = {
  nome: string;
  telefono: string;
  telefonoEsempio: string;
  attivita: string;
  data: string;
  dataAiuto: string;
  privacyPrima: string;
  privacyLink: string;
  privacyDopo: string;
  pulsante: string;
  conferma: string;
  prossima: string;
  passata: string;
  passataDopo: string;
  connessione: string;
  messaggi: MessaggiPromemoria;
};

const VUOTO: CampiPromemoria = { nome: "", telefono: "", attivita: "", ultima_verifica: "", privacy: false };
const ORDINE = ["nome", "telefono", "attivita", "ultima_verifica", "privacy"] as const;

function Errore({ id, testo }: { id: string; testo?: string }) {
  if (!testo) return null;
  return (
    <p id={id} className="errore-campo">
      <Avviso />
      <span>{testo}</span>
    </p>
  );
}

/** "Avvisami prima della scadenza": quattro campi e il consenso. */
export function PromemoriaForm({ pagina, testi }: { pagina: string; testi: TestiPromemoria }) {
  const M = testi.messaggi;
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const { play } = useSound();
  const [campi, setCampi] = useState<CampiPromemoria>(VUOTO);
  const [errori, setErrori] = useState<ErroriPromemoria>({});
  const [stato, setStato] = useState<"fermo" | "invio" | "fatto">("fermo");
  const [erroreInvio, setErroreInvio] = useState<string | null>(null);
  const [scadenza, setScadenza] = useState("");
  // la data di oggi dipende dal dispositivo: si legge dopo il primo disegno
  const [massimo, setMassimo] = useState<string | undefined>(undefined);
  const esca = useRef<HTMLInputElement>(null);
  const modulo = useRef<HTMLFormElement>(null);
  const conferma = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setMassimo(oggi()), 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (stato === "fatto") conferma.current?.focus();
  }, [stato]);

  const imposta = <K extends keyof CampiPromemoria>(k: K, v: CampiPromemoria[K]) => {
    setCampi((c) => ({ ...c, [k]: v }));
    if (k in errori) setErrori((e) => ({ ...e, [k]: undefined }));
  };
  const alBlur = (k: "nome" | "telefono" | "attivita" | "ultima_verifica") => {
    if (!campi[k].trim()) return;
    const e = controllaPromemoria(campi, M);
    setErrori((prec) => ({ ...prec, [k]: e[k] }));
  };

  async function invia(ev: React.FormEvent) {
    ev.preventDefault();
    if (stato === "invio") return;
    setErroreInvio(null);
    const e = controllaPromemoria(campi, M);
    setErrori(e);
    const primo = ORDINE.find((k) => e[k]);
    if (primo) {
      modulo.current?.querySelector<HTMLElement>(`[data-campo="${primo}"]`)?.focus();
      return;
    }
    setStato("invio");
    try {
      const r = await fetch("/api/promemoria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...campi, sito_web: esca.current?.value ?? "" }),
      });
      const dati = (await r.json().catch(() => ({}))) as { ok?: boolean; errori?: ErroriPromemoria; messaggio?: string; prossima_scadenza?: string };
      if (r.ok && dati.ok) {
        setScadenza(dati.prossima_scadenza ?? "");
        setStato("fatto");
        play("conferma");
        traccia("promemoria_submit", { pagina });
        return;
      }
      if (dati.errori && Object.keys(dati.errori).length) setErrori(dati.errori);
      setErroreInvio(dati.messaggio ?? M.generico);
    } catch {
      setErroreInvio(testi.connessione);
    }
    setStato("fermo");
  }

  if (stato === "fatto") {
    const passata = scadenza ? leggiData(scadenza)! < leggiData(oggi())! : false;
    return (
      <div className="dissolvenza flex items-start gap-5" role="status">
        <svg className="spunta mt-1 h-14 w-14 flex-none text-[color:var(--color-ocra)]" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" />
          <path d="M15.5 27 23 34.5 37 19" />
        </svg>
        <div>
          <h3 ref={conferma} tabIndex={-1} className="titolo-voce !text-[clamp(1.5rem,1.2rem+1vw,2rem)] outline-none">
            {testi.conferma}
          </h3>
          {scadenza && (
            <p className="mono mt-4 text-[15px] text-[color:var(--testo-2)]">
              {passata ? testi.passata : testi.prossima}{" "}
              <span className="text-[color:var(--testo)]">{dataInChiaro(scadenza)}</span>
              {passata ? `: ${testi.passataDopo}` : "."}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <form ref={modulo} onSubmit={invia} noValidate aria-label="Promemoria della verificazione periodica" className="space-y-7">
      <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
        <div>
          <label htmlFor={id("nome")} className="etichetta-campo">
            {testi.nome}
          </label>
          <input
            id={id("nome")}
            data-campo="nome"
            className="campo"
            type="text"
            name="nome"
            autoComplete="given-name"
            autoCapitalize="words"
            maxLength={LIMITI_PROMEMORIA.nome}
            required
            value={campi.nome}
            onChange={(e) => imposta("nome", e.target.value)}
            onBlur={() => alBlur("nome")}
            aria-invalid={errori.nome ? true : undefined}
            aria-describedby={errori.nome ? id("nome-errore") : undefined}
          />
          <Errore id={id("nome-errore")} testo={errori.nome} />
        </div>
        <div>
          <label htmlFor={id("telefono")} className="etichetta-campo">
            {testi.telefono}
          </label>
          <input
            id={id("telefono")}
            data-campo="telefono"
            className="campo numeri"
            type="tel"
            inputMode="tel"
            name="telefono"
            autoComplete="tel"
            maxLength={30}
            required
            placeholder={testi.telefonoEsempio}
            value={campi.telefono}
            onChange={(e) => imposta("telefono", e.target.value)}
            onBlur={() => alBlur("telefono")}
            aria-invalid={errori.telefono ? true : undefined}
            aria-describedby={errori.telefono ? id("telefono-errore") : undefined}
          />
          <Errore id={id("telefono-errore")} testo={errori.telefono} />
        </div>
        <div>
          <label htmlFor={id("attivita")} className="etichetta-campo">
            {testi.attivita}
          </label>
          <input
            id={id("attivita")}
            data-campo="attivita"
            className="campo"
            type="text"
            name="attivita"
            autoComplete="organization"
            maxLength={LIMITI_PROMEMORIA.attivita}
            required
            value={campi.attivita}
            onChange={(e) => imposta("attivita", e.target.value)}
            onBlur={() => alBlur("attivita")}
            aria-invalid={errori.attivita ? true : undefined}
            aria-describedby={errori.attivita ? id("attivita-errore") : undefined}
          />
          <Errore id={id("attivita-errore")} testo={errori.attivita} />
        </div>
        <div>
          <label htmlFor={id("data")} className="etichetta-campo">
            {testi.data}
          </label>
          <input
            id={id("data")}
            data-campo="ultima_verifica"
            className="campo campo-data numeri"
            type="date"
            name="ultima_verifica"
            max={massimo}
            required
            value={campi.ultima_verifica}
            onChange={(e) => imposta("ultima_verifica", e.target.value)}
            onBlur={() => alBlur("ultima_verifica")}
            aria-invalid={errori.ultima_verifica ? true : undefined}
            aria-describedby={errori.ultima_verifica ? id("data-errore") : id("data-aiuto")}
          />
          {errori.ultima_verifica ? (
            <Errore id={id("data-errore")} testo={errori.ultima_verifica} />
          ) : (
            <p id={id("data-aiuto")} className="mt-2 text-[14.5px] text-[color:var(--testo-2)]">
              {testi.dataAiuto}
            </p>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Sito web (lascia vuoto)
          <input ref={esca} type="text" name="sito_web" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div>
        <label className="privacy-check">
          <input
            type="checkbox"
            name="privacy"
            data-campo="privacy"
            required
            checked={campi.privacy}
            onChange={(e) => imposta("privacy", e.target.checked)}
            aria-invalid={errori.privacy ? true : undefined}
            aria-describedby={errori.privacy ? id("privacy-errore") : undefined}
          />
          <span>
            {testi.privacyPrima}
            <Link href="/privacy" className="link text-[color:var(--testo)]">
              {testi.privacyLink}
            </Link>{" "}
            {testi.privacyDopo}
          </span>
        </label>
        <Errore id={id("privacy-errore")} testo={errori.privacy} />
      </div>

      <div>
        <Button type="submit" variante="primary" freccia caricamento={stato === "invio"} className="max-sm:w-full" conSuono={false}>
          {testi.pulsante}
        </Button>
        {erroreInvio && (
          <p className="errore-campo mt-4" role="alert">
            <Avviso />
            <span>{erroreInvio}</span>
          </p>
        )}
      </div>
    </form>
  );
}
