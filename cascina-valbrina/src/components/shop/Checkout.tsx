"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Info } from "@phosphor-icons/react";
import { useIdratato, useNegozio, type Ordine } from "@/lib/store";
import { contoCassa, riepilogo } from "@/lib/carrello";
import { dataLunga } from "@/lib/date";
import { euro } from "@/lib/soldi";
import { codice } from "@/lib/ics";
import { vinoDa } from "@data/vini";
import { RITIRO } from "@data/spedizioni";

const PASSI = ["I tuoi dati", "Consegna", "Pagamento"] as const;

type Dati = { nome: string; email: string; telefono: string; via: string; cap: string; citta: string; provincia: string; note: string };
const VUOTI: Dati = { nome: "", email: "", telefono: "", via: "", cap: "", citta: "", provincia: "", note: "" };

export function Checkout() {
  const pronto = useIdratato((s) => s.pronto);
  const { righe, consegna, dataConsegna, regalo, setConsegna, aggiungiOrdine, svuota } = useNegozio();
  const [passo, setPasso] = useState(0);
  const [dati, setDati] = useState<Dati>(VUOTI);
  const [errori, setErrori] = useState<Partial<Record<keyof Dati | "eta" | "pagamento", string>>>({});
  const [eta, setEta] = useState(false);
  const [pagamento, setPagamento] = useState<"carta" | "bonifico" | "cantina">("carta");
  const [fatto, setFatto] = useState<Ordine | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const r = riepilogo(righe, consegna);

  useEffect(() => {
    titolo.current?.focus();
  }, [passo, fatto]);

  if (!pronto) return <div className="min-h-[50vh]" />;

  if (fatto) return <Conferma ordine={fatto} titolo={titolo} />;

  if (righe.length === 0)
    return (
      <div className="max-w-[36rem]">
        <h1 ref={titolo} tabIndex={-1} className="titolo t-xl outline-none">
          Il carrello è vuoto.
        </h1>
        <p className="lead mt-4">Scegli prima qualche bottiglia, poi torna qui.</p>
        <Link href="/shop" className="btn btn-rosso mt-8">
          Vai allo shop
        </Link>
      </div>
    );

  const campo = (k: keyof Dati, etichetta: string, opz: { tipo?: string; auto?: string; richiesto?: boolean; classe?: string; aiuto?: string } = {}) => (
    <label className={`campo ${opz.classe ?? ""}`}>
      <span>
        {etichetta}
        {opz.richiesto === false && <span className="font-normal text-inchiostro-2"> (facoltativo)</span>}
      </span>
      <input
        className="input"
        type={opz.tipo ?? "text"}
        autoComplete={opz.auto}
        value={dati[k]}
        aria-invalid={!!errori[k]}
        aria-describedby={errori[k] ? `err-${k}` : undefined}
        onChange={(e) => setDati({ ...dati, [k]: e.target.value })}
      />
      {opz.aiuto && !errori[k] && <span className="text-[0.8125rem] text-inchiostro-2">{opz.aiuto}</span>}
      {errori[k] && (
        <span id={`err-${k}`} className="errore">
          {errori[k]}
        </span>
      )}
    </label>
  );

  const verifica = (p: number) => {
    const e: typeof errori = {};
    if (p === 0) {
      if (dati.nome.trim().length < 2) e.nome = "Scrivi nome e cognome.";
      if (!/^\S+@\S+\.\S+$/.test(dati.email)) e.email = "Controlla l'email: serve per la conferma dell'ordine.";
      if (dati.telefono && !/^[+\d\s]{6,}$/.test(dati.telefono)) e.telefono = "Usa solo numeri, spazi e il +.";
    }
    if (p === 1 && consegna === "spedizione") {
      if (dati.via.trim().length < 4) e.via = "Scrivi via e numero civico.";
      if (!/^\d{5}$/.test(dati.cap)) e.cap = "Il CAP ha 5 cifre.";
      if (dati.citta.trim().length < 2) e.citta = "Scrivi il comune.";
      if (!/^[A-Za-z]{2}$/.test(dati.provincia)) e.provincia = "Sigla di 2 lettere, es. MI.";
    }
    if (p === 2) {
      if (!eta) e.eta = "Per comprare vino devi confermare di avere almeno 18 anni.";
    }
    setErrori(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true], #eta")?.focus());
      return false;
    }
    return true;
  };

  const avanti = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifica(passo)) return;
    if (passo < 2) {
      setPasso(passo + 1);
      return;
    }
    const ordine: Ordine = {
      codice: codice("CV"),
      righe,
      consegna,
      data: consegna === "spedizione" ? dataConsegna : null,
      regalo,
      totale: r.totale,
      nome: dati.nome.trim(),
      creato: new Date().toISOString(),
    };
    aggiungiOrdine(ordine);
    svuota();
    setFatto(ordine);
    window.scrollTo(0, 0);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ol className="flex gap-2 text-[0.875rem]" aria-label="Passi della cassa">
          {PASSI.map((p, i) => (
            <li key={p} className="flex-1">
              <span className={`block h-[3px] ${i <= passo ? "bg-rosso" : "bg-carta-3"}`} aria-hidden />
              <span className={`mt-2 block ${i === passo ? "font-semibold" : "text-inchiostro-2"}`} aria-current={i === passo ? "step" : undefined}>
                <span className="num">{i + 1}</span>. {p}
              </span>
            </li>
          ))}
        </ol>

        <form onSubmit={avanti} noValidate className="mt-10">
          <h1 ref={titolo} tabIndex={-1} className="titolo t-l outline-none">
            {PASSI[passo]}
          </h1>

          {passo === 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {campo("nome", "Nome e cognome", { auto: "name", classe: "sm:col-span-2" })}
              {campo("email", "Email", { tipo: "email", auto: "email", aiuto: "Ti mandiamo qui la conferma e il tracciamento." })}
              {campo("telefono", "Telefono", { tipo: "tel", auto: "tel", richiesto: false, aiuto: "Solo per il corriere." })}
            </div>
          )}

          {passo === 1 && (
            <div className="mt-6">
              <fieldset className="grid gap-2 sm:grid-cols-2">
                <legend className="sr-only">Come vuoi ricevere i vini</legend>
                <label className="pillola">
                  <input type="radio" name="c" checked={consegna === "spedizione"} onChange={() => setConsegna("spedizione")} />
                  <span>Spedizione in Italia · {r.spedizione ? euro(r.spedizione) : "gratis"}</span>
                </label>
                <label className="pillola">
                  <input type="radio" name="c" checked={consegna === "ritiro"} onChange={() => setConsegna("ritiro")} />
                  <span>Ritiro in cantina · gratis</span>
                </label>
              </fieldset>
              {consegna === "spedizione" ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-6">
                  {campo("via", "Via e numero civico", { auto: "street-address", classe: "sm:col-span-6" })}
                  {campo("cap", "CAP", { auto: "postal-code", classe: "sm:col-span-2" })}
                  {campo("citta", "Comune", { auto: "address-level2", classe: "sm:col-span-3" })}
                  {campo("provincia", "Prov.", { auto: "address-level1", classe: "sm:col-span-1" })}
                  {campo("note", "Note per il corriere", { richiesto: false, classe: "sm:col-span-6", aiuto: "Es. citofono, piano, orari in cui sei in casa." })}
                  <p className="text-[0.9375rem] sm:col-span-6">
                    Consegna prevista: <strong>{dataConsegna ? dataLunga(dataConsegna) : "il prima possibile, in 2–3 giorni lavorativi"}</strong>. Puoi cambiarla dal carrello.
                  </p>
                </div>
              ) : (
                <p className="mt-6 max-w-[34rem] text-inchiostro-2">{RITIRO.testo}</p>
              )}
            </div>
          )}

          {passo === 2 && (
            <div className="mt-6">
              <p className="flex items-start gap-3 rounded-md border border-rosso/40 bg-rosso/5 p-4 text-[0.9375rem]">
                <Info size={20} weight="light" className="mt-0.5 flex-none text-rosso" aria-hidden />
                <span>
                  <strong>Demo: nessun pagamento.</strong> Questo è un sito dimostrativo: non ti chiediamo dati di carta e l&apos;ordine non parte.
                </span>
              </p>
              <fieldset className="mt-6 grid gap-2">
                <legend className="mb-2 text-[0.875rem] font-medium">Come vorresti pagare</legend>
                {(
                  [
                    ["carta", "Carta di pagamento"],
                    ["bonifico", "Bonifico: spediamo quando arriva"],
                    ["cantina", consegna === "ritiro" ? "In cantina, al ritiro" : "In cantina (solo con ritiro)"],
                  ] as const
                ).map(([k, t]) => (
                  <label key={k} className="pillola">
                    <input type="radio" name="pag" checked={pagamento === k} disabled={k === "cantina" && consegna !== "ritiro"} onChange={() => setPagamento(k)} />
                    <span className={k === "cantina" && consegna !== "ritiro" ? "opacity-50" : ""}>{t}</span>
                  </label>
                ))}
              </fieldset>
              <label className="scelta mt-8">
                <input id="eta" type="checkbox" checked={eta} onChange={(e) => setEta(e.target.checked)} aria-invalid={!!errori.eta} aria-describedby={errori.eta ? "err-eta" : undefined} />
                <span>
                  Confermo di avere almeno 18 anni. <span className="text-inchiostro-2">Al momento della consegna il corriere può chiedere un documento.</span>
                </span>
              </label>
              {errori.eta && (
                <p id="err-eta" className="errore mt-1 pl-8">
                  {errori.eta}
                </p>
              )}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button type="submit" className="btn btn-rosso">
              {passo < 2 ? `Continua: ${PASSI[passo + 1].toLowerCase()}` : `Conferma l'ordine · ${euro(r.totale)}`}
            </button>
            {passo > 0 && (
              <button type="button" className="link min-h-11" onClick={() => setPasso(passo - 1)}>
                Torna indietro
              </button>
            )}
          </div>
        </form>
      </div>

      <aside className="lg:col-span-4 lg:col-start-9" aria-label="Riepilogo dell'ordine">
        <div className="cornice bg-carta-2/50 p-6 lg:sticky lg:top-[calc(var(--header)+2rem)]">
          <h2 className="occhiello text-inchiostro-2">Il tuo ordine</h2>
          <Righe />
          <dl className="num mt-4 space-y-1 border-t border-[var(--linea)] pt-4 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt>Vini</dt>
              <dd>{euro(r.pieno)}</dd>
            </div>
            {r.sconto > 0 && (
              <div className="flex justify-between text-vigna">
                <dt>Sconto cassa da 6</dt>
                <dd>{euro(-r.sconto)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>{consegna === "ritiro" ? "Ritiro in cantina" : "Spedizione"}</dt>
              <dd>{r.spedizione ? euro(r.spedizione) : "gratis"}</dd>
            </div>
            <div className="flex justify-between pt-2 text-[1.125rem] font-semibold">
              <dt>Totale</dt>
              <dd>{euro(r.totale)}</dd>
            </div>
          </dl>
          {regalo && <p className="matita mt-4">Biglietto regalo: «{regalo}»</p>}
        </div>
      </aside>
    </div>
  );
}

function Righe({ righe: daOrdine }: { righe?: Ordine["righe"] }) {
  const dalCarrello = useNegozio((s) => s.righe);
  const righe = daOrdine ?? dalCarrello;
  return (
    <ul className="mt-3 space-y-2 text-[0.9375rem]">
      {righe.map((r) =>
        r.tipo === "bottiglia" ? (
          <li key={r.slug} className="flex justify-between gap-4">
            <span>
              <span className="num">{r.qta}</span> × {vinoDa(r.slug)?.breve} {vinoDa(r.slug)?.annata}
            </span>
            <span className="num">{euro((vinoDa(r.slug)?.prezzo ?? 0) * r.qta)}</span>
          </li>
        ) : (
          <li key={r.id} className="flex justify-between gap-4">
            <span>Cassa da 6</span>
            <span className="num">{euro(contoCassa(r.bottiglie).totale)}</span>
          </li>
        ),
      )}
    </ul>
  );
}

function Conferma({ ordine, titolo }: { ordine: Ordine; titolo: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className="max-w-[40rem]">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-vigna text-carta" aria-hidden>
        <Check size={28} weight="light" />
      </span>
      <h1 ref={titolo} tabIndex={-1} className="titolo t-xl mt-6 outline-none">
        Ordine ricevuto, <span className="corsivo">{ordine.nome.split(" ")[0]}.</span>
      </h1>
      <p className="lead mt-5">
        Codice <strong className="num text-inchiostro">{ordine.codice}</strong>.{" "}
        {ordine.consegna === "ritiro"
          ? "Ti scriviamo quando la cassa è pronta in cantina."
          : ordine.data
            ? `Consegna prevista ${dataLunga(ordine.data)}.`
            : "Consegna in 2–3 giorni lavorativi."}
      </p>
      <div className="cornice mt-8 bg-carta-2/50 p-6">
        <Righe righe={ordine.righe} />
        <p className="num mt-4 flex justify-between border-t border-[var(--linea)] pt-3 font-semibold">
          <span>Totale</span>
          <span>{euro(ordine.totale)}</span>
        </p>
      </div>
      <p className="mt-6 rounded-md border border-rosso/40 bg-rosso/5 p-4 text-[0.9375rem]">
        <strong>Demo: nessun pagamento e nessuna spedizione.</strong> Il sito è dimostrativo, l&apos;ordine resta solo su questo dispositivo.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/visita" className="btn btn-rosso">
          Prenota una degustazione
        </Link>
        <Link href="/" className="btn btn-linea">
          Torna alla cascina
        </Link>
      </div>
    </div>
  );
}
