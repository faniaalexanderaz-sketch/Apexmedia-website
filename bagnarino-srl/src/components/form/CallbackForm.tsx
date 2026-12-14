"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { FASCE_ORARIE, SITO, TIPI_RICHIESTA } from "@/config/site";
import { ID_TIPI, LIMITI, MESSAGGI, PRECOMPILATO, controlla, etichettaFascia, etichettaTipo, formattaTelefono, type CampiModulo, type ErroriModulo } from "@/lib/richiesta";
import { traccia } from "@/lib/traccia";
import { Button } from "@/components/ui/Button";
import { Avviso } from "@/components/ui/Icone";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { useSound } from "@/components/ui/useSound";

const VUOTO: CampiModulo = { tipo: "", nome: "", telefono: "", attivita: "", fascia_oraria: "", messaggio: "", privacy: false };
const CHIAVE_UTM = "bagnarino-utm";

/** utm_source e utm_campaign dall'indirizzo: restano per tutta la visita, anche cambiando pagina */
function leggiUtm(): { utm_source: string; utm_campaign: string } {
  const vuoto = { utm_source: "", utm_campaign: "" };
  try {
    const p = new URLSearchParams(window.location.search);
    const ora = { utm_source: p.get("utm_source") ?? "", utm_campaign: p.get("utm_campaign") ?? "" };
    if (ora.utm_source || ora.utm_campaign) {
      window.sessionStorage.setItem(CHIAVE_UTM, JSON.stringify(ora));
      return ora;
    }
    const salvato = window.sessionStorage.getItem(CHIAVE_UTM);
    return salvato ? { ...vuoto, ...JSON.parse(salvato) } : vuoto;
  } catch {
    return vuoto;
  }
}

type DaIndirizzo = { tipo: string; modello: string; consulenza: boolean };

/**
 * Chi arriva dalla pagina Prodotti ha nell'indirizzo ?tipo=stampante&modello=d-Copia 5200MF:
 * il modulo sceglie il tipo e scrive il modello al posto suo. Sta in un componente a parte
 * (dentro <Suspense>) perché leggere l'indirizzo non blocchi il resto del modulo.
 */
function LeggiIndirizzo({ alCambio }: { alCambio: (p: DaIndirizzo) => void }) {
  const sp = useSearchParams();
  const tipo = sp.get("tipo") ?? "";
  const modello = (sp.get("modello") ?? "").trim().slice(0, LIMITI.modello);
  const consulenza = sp.has("consulenza");
  useEffect(() => {
    if (tipo || modello || consulenza) alCambio({ tipo, modello, consulenza });
  }, [tipo, modello, consulenza, alCambio]);
  return null;
}

function Errore({ id, testo }: { id: string; testo?: string }) {
  if (!testo) return null;
  return (
    <p id={id} className="errore-campo">
      <Avviso />
      <span>{testo}</span>
    </p>
  );
}

export function CallbackForm({ pagina }: { pagina: string }) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const { play } = useSound();
  const [campi, setCampi] = useState<CampiModulo>(VUOTO);
  const [errori, setErrori] = useState<ErroriModulo>({});
  const [stato, setStato] = useState<"fermo" | "invio" | "fatto">("fermo");
  const [erroreInvio, setErroreInvio] = useState<string | null>(null);
  const [quando, setQuando] = useState("");
  const esca = useRef<HTMLInputElement>(null);
  const modulo = useRef<HTMLFormElement>(null);
  const conferma = useRef<HTMLHeadingElement>(null);
  const utm = useRef({ utm_source: "", utm_campaign: "" });
  const [modello, setModello] = useState("");

  const daIndirizzo = useCallback((p: DaIndirizzo) => {
    setModello(p.modello);
    setCampi((c) => {
      const scrittoDaNoi = !c.messaggio.trim() || c.messaggio === PRECOMPILATO.consulenza || c.messaggio.startsWith(PRECOMPILATO.modello(""));
      const testo = p.modello ? PRECOMPILATO.modello(p.modello) : p.consulenza ? PRECOMPILATO.consulenza : c.messaggio;
      return {
        ...c,
        tipo: (ID_TIPI as readonly string[]).includes(p.tipo) ? p.tipo : c.tipo,
        messaggio: scrittoDaNoi ? testo : c.messaggio, // quello che ha scritto la persona non si tocca
      };
    });
  }, []);

  useEffect(() => {
    utm.current = leggiUtm();
  }, []);

  useEffect(() => {
    if (stato === "fatto") conferma.current?.focus({ preventScroll: false });
  }, [stato]);

  const imposta = <K extends keyof CampiModulo>(k: K, v: CampiModulo[K]) => {
    setCampi((c) => ({ ...c, [k]: v }));
    if (k in errori) setErrori((e) => ({ ...e, [k]: undefined }));
  };

  /** Controllo quando si esce dal campo: l'errore compare solo dopo aver finito di scrivere */
  const alBlur = (k: "nome" | "telefono") => {
    if (!campi[k].trim()) return; // vuoto: lo diciamo all'invio, non mentre compila
    const e = controlla(campi);
    setErrori((prec) => ({ ...prec, [k]: e[k] }));
  };

  async function invia(ev: React.FormEvent) {
    ev.preventDefault();
    if (stato === "invio") return;
    setErroreInvio(null);
    const e = controlla(campi);
    setErrori(e);
    const primo = (["tipo", "nome", "telefono", "privacy"] as const).find((k) => e[k]);
    if (primo) {
      const el = modulo.current?.querySelector<HTMLElement>(`[data-campo="${primo}"]`);
      el?.focus();
      return;
    }
    setStato("invio");
    try {
      const r = await fetch("/api/richiamami", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...campi, modello, sito_web: esca.current?.value ?? "", pagina_origine: pagina, ...utm.current }),
      });
      const dati = (await r.json().catch(() => ({}))) as { ok?: boolean; errori?: ErroriModulo; messaggio?: string };
      if (r.ok && dati.ok) {
        setQuando(new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date()).replace(",", ""));
        setStato("fatto");
        play("conferma");
        traccia("form_submit", { tipo: campi.tipo, pagina, modello: modello || null, utm_source: utm.current.utm_source || null, utm_campaign: utm.current.utm_campaign || null });
        return;
      }
      if (dati.errori && Object.keys(dati.errori).length) setErrori(dati.errori);
      setErroreInvio(dati.messaggio ?? MESSAGGI.generico);
    } catch {
      setErroreInvio("Sembra che manchi la connessione. Controlla e riprova.");
    }
    setStato("fermo");
  }

  if (stato === "fatto") {
    const nome = campi.nome.trim();
    return (
      <div className="dissolvenza" role="status">
        <h3 ref={conferma} tabIndex={-1} className="titolo-voce !text-[clamp(1.5rem,1.2rem+1vw,2rem)] outline-none">
          Ricevuto, {nome}. Ti richiamiamo al più presto al numero che ci hai lasciato.
        </h3>

        {/* La conferma è uno scontrino: esce dalla cassa con il segno di spunta che si disegna */}
        <div className="scontrino mt-8" aria-label="Riepilogo della richiesta">
          <div className="flex items-start justify-between gap-4">
            <p className="font-medium uppercase tracking-[0.08em]">
              {SITO.ragioneSociale}
              <span className="block font-normal normal-case tracking-normal text-grigio">
                {SITO.indirizzo.via}, {SITO.citta}
              </span>
            </p>
            <svg className="spunta h-12 w-12 flex-none text-inchiostro" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="24" />
              <path d="M15.5 27 23 34.5 37 19" />
            </svg>
          </div>
          <hr />
          <p className="flex flex-wrap justify-between gap-x-4 uppercase tracking-[0.06em]">
            <span className="whitespace-nowrap">Richiesta di richiamo</span>
            <span className="numeri whitespace-nowrap normal-case tracking-normal">{quando}</span>
          </p>
          <hr />
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
            <dt className="text-grigio">Per</dt>
            <dd className="text-right">{etichettaTipo(campi.tipo)}</dd>
            {modello && (
              <>
                <dt className="text-grigio">Modello</dt>
                <dd className="text-right break-words">{modello}</dd>
              </>
            )}
            <dt className="text-grigio">Nome</dt>
            <dd className="text-right break-words">{nome}</dd>
            <dt className="text-grigio">Telefono</dt>
            <dd className="numeri text-right">{formattaTelefono(campi.telefono)}</dd>
            {campi.fascia_oraria && (
              <>
                <dt className="text-grigio">Quando</dt>
                <dd className="text-right">{etichettaFascia(campi.fascia_oraria)}</dd>
              </>
            )}
          </dl>
          <hr />
          <p className="text-center uppercase tracking-[0.08em]">Nessun impegno</p>
        </div>

        <p className="mt-8 text-[color:var(--testo-2)]">
          È urgente? Chiama il <PhoneLink origine="conferma" className="link !inline-flex font-medium text-[color:var(--testo)]" />
        </p>
      </div>
    );
  }

  return (
    <form ref={modulo} onSubmit={invia} noValidate aria-label="Richiesta di essere richiamati" className="space-y-8">
      <Suspense fallback={null}>
        <LeggiIndirizzo alCambio={daIndirizzo} />
      </Suspense>
      {/* 1 — di cosa hai bisogno: tre tasti grandi, non una tendina */}
      <fieldset aria-describedby={errori.tipo ? id("tipo-errore") : undefined}>
        <legend className="etichetta-campo">Di cosa hai bisogno?</legend>
        <div className="tasti" data-invalido={errori.tipo ? "true" : undefined}>
          {TIPI_RICHIESTA.map((t, i) => (
            <label key={t.id} className="tasto">
              <input
                type="radio"
                name="tipo"
                value={t.id}
                required
                checked={campi.tipo === t.id}
                data-campo={i === 0 ? "tipo" : undefined}
                onChange={() => {
                  imposta("tipo", t.id);
                  play("tick");
                }}
              />
              <span className="tasto-cappello">
                {t.etichetta}
                <span className="tasto-spia" aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
        <Errore id={id("tipo-errore")} testo={errori.tipo} />
      </fieldset>

      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
        {/* 2 — nome */}
        <div>
          <label htmlFor={id("nome")} className="etichetta-campo">
            Nome
          </label>
          <input
            id={id("nome")}
            data-campo="nome"
            className="campo"
            type="text"
            name="nome"
            autoComplete="given-name"
            autoCapitalize="words"
            maxLength={LIMITI.nome}
            required
            value={campi.nome}
            onChange={(e) => imposta("nome", e.target.value)}
            onBlur={() => alBlur("nome")}
            aria-invalid={errori.nome ? true : undefined}
            aria-describedby={errori.nome ? id("nome-errore") : undefined}
          />
          <Errore id={id("nome-errore")} testo={errori.nome} />
        </div>

        {/* 3 — telefono */}
        <div>
          <label htmlFor={id("telefono")} className="etichetta-campo">
            Telefono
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
            placeholder="347 123 4567"
            value={campi.telefono}
            onChange={(e) => imposta("telefono", e.target.value)}
            onBlur={() => alBlur("telefono")}
            aria-invalid={errori.telefono ? true : undefined}
            aria-describedby={errori.telefono ? id("telefono-errore") : undefined}
          />
          <Errore id={id("telefono-errore")} testo={errori.telefono} />
        </div>
      </div>

      {/* 4 — nome dell'attività */}
      <div>
        <label htmlFor={id("attivita")} className="etichetta-campo">
          Nome dell’attività <span className="facoltativo">(facoltativo)</span>
        </label>
        <input
          id={id("attivita")}
          className="campo"
          type="text"
          name="attivita"
          autoComplete="organization"
          maxLength={LIMITI.attivita}
          value={campi.attivita}
          onChange={(e) => imposta("attivita", e.target.value)}
        />
      </div>

      {/* 5 — quando richiamare */}
      <fieldset>
        <legend className="etichetta-campo">
          Quando preferisci essere richiamato? <span className="facoltativo">(facoltativo)</span>
        </legend>
        <div className="chips">
          {FASCE_ORARIE.map((f) => (
            <label key={f.id} className="chip">
              <input
                type="radio"
                name="fascia_oraria"
                value={f.id}
                checked={campi.fascia_oraria === f.id}
                onChange={() => {
                  imposta("fascia_oraria", f.id);
                  play("tick");
                }}
                onClick={() => {
                  // facoltativo: un secondo tocco sulla stessa scelta la toglie
                  if (campi.fascia_oraria === f.id) imposta("fascia_oraria", "");
                }}
              />
              <span>{f.etichetta}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* 6 — due parole sul problema */}
      <div>
        <label htmlFor={id("messaggio")} className="etichetta-campo">
          Due parole sul problema <span className="facoltativo">(facoltativo)</span>
        </label>
        <textarea
          id={id("messaggio")}
          className="campo"
          name="messaggio"
          rows={3}
          maxLength={LIMITI.messaggio}
          value={campi.messaggio}
          onChange={(e) => imposta("messaggio", e.target.value)}
        />
      </div>

      {/* Campo esca per i bot: le persone non lo vedono e non ci arrivano con la tastiera */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Sito web (lascia vuoto)
          <input ref={esca} type="text" name="sito_web" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {/* 7 — privacy */}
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
            Ho letto l’
            <Link href="/privacy" className="link text-[color:var(--testo)]">
              informativa sulla privacy
            </Link>{" "}
            e acconsento a essere richiamato.
          </span>
        </label>
        <Errore id={id("privacy-errore")} testo={errori.privacy} />
      </div>

      {erroreInvio && (
        <div role="alert" className="errore-campo !mt-0 rounded-[5px] p-4 text-[16px] shadow-[inset_0_0_0_1.5px_var(--errore)]">
          <Avviso />
          <span>
            {erroreInvio} Oppure chiamaci al{" "}
            <a href={`tel:${SITO.telefono.e164}`} className="font-medium underline underline-offset-2">
              {SITO.telefono.visibile}
            </a>
            .
          </span>
        </div>
      )}

      <Button type="submit" variante="primary" freccia caricamento={stato === "invio"} className="max-sm:w-full sm:min-w-[220px]">
        Richiamami
      </Button>
    </form>
  );
}
