"use client";

import { useEffect, useRef, useState } from "react";
import { targaLeggibile } from "@/data/auto";
import { euro, type Zona } from "@/data/listino";
import { OFFICINA } from "@/data/officina";
import { AGGIUNTIVE_GENERICHE, FASE_APPROVAZIONE, FASI, PRATICA_ESEMPIO, type Pratica } from "@/data/pratica";
import { chiaveStato, leggi, pratiche, scrivi } from "@/lib/archivio";
import { righe as righePreventivo } from "@/lib/preventivo";
import { dataBreve } from "@/lib/prenotazione";
import { AutoPianta } from "../Disegni";
import CampoTarga from "./CampoTarga";

type Scelta = "si" | "no";
type Memoria = { fase: number; scelte: Record<string, Scelta> };

/** Cerca la pratica: quella di esempio o una creata dalla prenotazione della demo. */
function trova(numero: string, targa: string): Pratica | null {
  if (numero === PRATICA_ESEMPIO.numero && targa === PRATICA_ESEMPIO.targa) return PRATICA_ESEMPIO;
  const p = pratiche().find((x) => x.numero === numero && x.targa === targa);
  if (!p) return null;
  const r = p.preventivo ? righePreventivo(p.preventivo) : [];
  return {
    numero: p.numero,
    targa: p.targa,
    auto: p.auto,
    km: "da segnare in accettazione",
    cliente: p.nome,
    ritiro: `${dataBreve(p.data)}, in giornata`,
    faseIniziale: 0,
    righe: r.map((x) => ({ codice: x.codice, nome: x.nome, prezzo: x.da, zone: x.zone })),
    aggiuntive: AGGIUNTIVE_GENERICHE,
    passi: [
      { ora: `${dataBreve(p.data)} · ${p.fascia.split(" ")[0]}`, chi: "Giulia", nota: "Ti aspettiamo con il libretto. Quando lasci l'auto la pratica parte da qui." },
      { ora: "+40 min", chi: "Luca", nota: "Auto sul ponte. Controlliamo quello che hai chiesto e i 32 punti del tagliando." },
      { ora: "+1 h 20", chi: "Giulia", nota: "Abbiamo trovato 2 voci in più. Decidi tu, una per una." },
      { ora: "+2 h", chi: "Samir", nota: "Lavori in corso con i ricambi indicati sul preventivo." },
      { ora: "+4 h", chi: "Luca", nota: "Prova su strada e controllo finale." },
      { ora: "+5 h", chi: "Giulia", nota: "Puoi passare fino alle 18:30. Paghi al ritiro." },
    ],
  };
}

export default function StatoRiparazione() {
  const [numero, setNumero] = useState("");
  const [targa, setTarga] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const [pratica, setPratica] = useState<Pratica | null>(null);
  const [mem, setMem] = useState<Memoria>({ fase: 0, scelte: {} });
  const [avviso, setAvviso] = useState<string | null>(null);
  const [appena, setAppena] = useState<number | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  function apri(n: string, t: string) {
    const p = trova(n, t);
    if (!p) {
      setErrore(
        !n || !t
          ? "Scrivi il numero di pratica e la targa: li trovi sul foglio di accettazione."
          : `Non troviamo la pratica ${n} con la targa ${targaLeggibile(t)}. Controlla i due dati sul foglio di accettazione.`,
      );
      return;
    }
    setErrore(null);
    setPratica(p);
    setMem(leggi<Memoria>(chiaveStato(p.numero)) ?? { fase: p.faseIniziale, scelte: {} });
    history.replaceState(null, "", `/stato?pratica=${p.numero}&targa=${p.targa}`);
    requestAnimationFrame(() => titolo.current?.focus());
  }

  // link diretto dalla conferma di prenotazione: /stato?pratica=…&targa=…
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const n = (q.get("pratica") ?? "").toUpperCase();
    const t = (q.get("targa") ?? "").toUpperCase();
    if (n && t) {
      /* eslint-disable react-hooks/set-state-in-effect -- apertura da link, solo al primo caricamento */
      setNumero(n);
      setTarga(t);
      apri(n, t);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  useEffect(() => {
    if (pratica) scrivi(chiaveStato(pratica.numero), mem);
  }, [pratica, mem]);

  if (!pratica) {
    return (
      <section aria-labelledby="t-cerca" className="max-w-[640px] pb-16">
        <h2 id="t-cerca" className="t-largo text-[26px]">
          Trova la tua pratica
        </h2>
        <form
          noValidate
          className="mt-6 grid gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            apri(numero.trim().toUpperCase(), targa);
          }}
        >
          <div>
            <label htmlFor="pratica" className="t-etichetta mb-2 block">
              Numero di pratica
            </label>
            <input
              id="pratica"
              className="campo max-w-[360px] font-mono text-[20px] uppercase"
              value={numero}
              placeholder="OB-0000-0000"
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setNumero(e.target.value.toUpperCase());
                setErrore(null);
              }}
              aria-describedby="pratica-aiuto"
            />
            <p id="pratica-aiuto" className="mt-2 text-[14px] text-grigio">
              È sul foglio di accettazione e nel messaggio di conferma.
            </p>
          </div>
          <CampoTarga
            id="targa-s"
            valore={targa}
            onCambia={(v) => {
              setTarga(v);
              setErrore(null);
            }}
          />
          {errore ? (
            <p className="errore !mt-0" role="alert">
              {errore}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn btn-giallo">
              Vedi a che punto è
            </button>
            <button
              type="button"
              className="min-h-11 font-mono text-[14px] underline underline-offset-4"
              onClick={() => {
                setNumero(PRATICA_ESEMPIO.numero);
                setTarga(PRATICA_ESEMPIO.targa);
                apri(PRATICA_ESEMPIO.numero, PRATICA_ESEMPIO.targa);
              }}
            >
              Prova con una pratica di esempio
            </button>
          </div>
        </form>
      </section>
    );
  }

  const fase = mem.fase;
  const ultima = FASI.length - 1;
  const decisa = (id: string) => mem.scelte[id];
  const approvate = pratica.aggiuntive.filter((a) => decisa(a.id) === "si");
  const daDecidere = pratica.aggiuntive.filter((a) => !decisa(a.id));
  const base = pratica.righe.reduce((s, r) => s + r.prezzo, 0);
  const extra = approvate.reduce((s, a) => s + a.prezzo, 0);
  // la diagnosi si scala se la riparazione la facciamo noi
  const scalata = approvate.length ? pratica.righe.filter((r) => r.codice.startsWith("DGN")).reduce((s, r) => s + r.prezzo, 0) : 0;
  const totale = base + extra - scalata;
  const zone = Array.from(new Set<Zona>([...pratica.righe.flatMap((r) => r.zone), ...approvate.flatMap((a) => a.zone)]));
  const bloccate = fase > FASE_APPROVAZIONE;
  const visibileApprovazione = fase >= FASE_APPROVAZIONE;

  function scegli(id: string, s: Scelta) {
    if (bloccate) return;
    setMem((m) => ({ ...m, scelte: { ...m.scelte, [id]: s } }));
    setAvviso(null);
  }

  function avanza() {
    if (fase >= ultima) return;
    if (fase === FASE_APPROVAZIONE && daDecidere.length) {
      setAvviso(`Prima scegli Sì o No per ${daDecidere.length === 1 ? "l'ultima voce" : `le ${daDecidere.length} voci`}: senza la tua risposta il lavoro resta fermo.`);
      document.getElementById("approvazione")?.scrollIntoView({ block: "start" });
      return;
    }
    setAvviso(null);
    setAppena(fase + 1);
    setMem((m) => ({ ...m, fase: m.fase + 1 }));
  }

  const msgWa = `Buongiorno, sono ${pratica.cliente}. Pratica ${pratica.numero}, targa ${targaLeggibile(pratica.targa)}: `;
  const linkWa = `https://wa.me/${OFFICINA.whatsapp}?text=${encodeURIComponent(msgWa)}`;

  return (
    <div className="grid gap-10 pb-16 lg:grid-cols-12">
      {/* ── intestazione pratica e disegno ── */}
      <section className="lg:col-span-12" aria-labelledby="t-pratica">
        <div className="grid border-[1.5px] border-nero bg-white md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div className="border-b border-nero p-3 md:border-b-0 md:border-r">
            <p className="t-etichetta text-grigio">Pratica</p>
            <h2 id="t-pratica" ref={titolo} tabIndex={-1} className="font-mono text-[24px] font-semibold outline-none">
              {pratica.numero}
            </h2>
          </div>
          <div className="border-b border-nero p-3 md:border-b-0 md:border-r">
            <p className="t-etichetta text-grigio">Targa</p>
            <p className="font-mono text-[20px] font-semibold">{targaLeggibile(pratica.targa)}</p>
          </div>
          <div className="border-b border-nero p-3 md:border-b-0 md:border-r">
            <p className="t-etichetta text-grigio">Auto</p>
            <p className="text-[15px]">{pratica.auto}</p>
            <p className="font-mono text-[12px] text-grigio">{pratica.km}</p>
          </div>
          <div className={`p-3 ${fase === ultima ? "bg-giallo" : ""}`}>
            <p className="t-etichetta text-grigio">{fase === ultima ? "Pronta" : "Ritiro previsto"}</p>
            <p className="text-[15px] font-medium">{fase === ultima ? "Puoi passare a prenderla" : pratica.ritiro}</p>
          </div>
        </div>

        <figure className="mt-6 border-[1.5px] border-nero bg-carta p-3 md:p-5">
          <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="t-etichetta">DIS. S.1 · Dove stiamo lavorando</span>
            <span className="font-mono text-[12px] text-grigio">in giallo le zone del lavoro approvato</span>
          </figcaption>
          <div className="mx-auto max-w-[820px]">
            <AutoPianta zone={zone} />
          </div>
        </figure>
      </section>

      {/* ── scheda di lavorazione ── */}
      <section className="lg:col-span-7" aria-labelledby="t-scheda">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="t-scheda" className="t-largo text-[26px]">
            Scheda di lavorazione
          </h2>
          <p className="font-mono text-[14px]" aria-live="polite">
            Fase {fase + 1} di {FASI.length} · <strong>{FASI[fase].nome}</strong>
          </p>
        </div>

        <ol className="relative mt-6">
          {/* binario che si riempie */}
          <span className="absolute bottom-6 left-[95px] top-3 w-[3px] bg-cemento md:left-[111px]" aria-hidden="true" />
          <span
            className="absolute left-[95px] top-3 w-[3px] origin-top bg-nero transition-transform duration-500 ease-[var(--secco)] md:left-[111px]"
            style={{ height: "calc(100% - 36px)", transform: `scaleY(${fase / ultima})` }}
            aria-hidden="true"
          />
          {FASI.map((f, i) => {
            const stato = i < fase ? "fatta" : i === fase ? "ora" : "dopo";
            const p = pratica.passi[i];
            return (
              <li
                key={f.chiave}
                className={`relative grid grid-cols-[72px_24px_1fr] gap-x-3 pb-6 md:grid-cols-[88px_24px_1fr] ${appena === i ? "fase-entra" : ""}`}
                aria-current={stato === "ora" ? "step" : undefined}
              >
                <span className={`pt-1 text-right font-mono text-[13px] ${stato === "dopo" ? "text-grigio" : ""}`}>
                  {stato === "dopo" ? <span className="block text-[11px]">previsto</span> : null}
                  {p.ora}
                </span>
                <span
                  className={`relative z-10 mt-1 size-[18px] justify-self-center border-[1.5px] border-nero ${stato === "fatta" ? "bg-nero" : stato === "ora" ? "bg-giallo" : "border-dashed bg-carta"}`}
                  aria-hidden="true"
                />
                <div className={stato === "ora" ? "border-[1.5px] border-nero bg-giallo p-3 shadow-[4px_4px_0_var(--nero)]" : "pt-0.5"}>
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className={`text-[17px] font-semibold ${stato === "dopo" ? "text-grigio" : ""}`}>{f.nome}</span>
                    <span className="sr-only">{stato === "fatta" ? "(fatta)" : stato === "ora" ? "(in corso)" : "(da fare)"}</span>
                    {stato !== "dopo" ? <span className="font-mono text-[12px]">{p.chi}</span> : null}
                  </p>
                  {stato !== "dopo" ? <p className="mt-1 text-[15px]">{p.nota}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-2 border-t-[1.5px] border-nero pt-4">
          {avviso ? (
            <p className="errore !mt-0 mb-3" role="alert">
              {avviso}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-blu su-scuro" onClick={avanza} disabled={fase >= ultima}>
              {fase >= ultima ? "Pratica completa" : `Avanza (demo) → ${FASI[fase + 1].nome}`}
            </button>
            <button
              type="button"
              className="min-h-11 font-mono text-[13px] underline underline-offset-4"
              onClick={() => {
                setMem({ fase: pratica.faseIniziale, scelte: {} });
                setAvviso(null);
                setAppena(null);
              }}
            >
              Ricomincia la demo
            </button>
          </div>
          <p className="mt-2 text-[13px] text-grigio">Nella realtà la pratica avanza da sola: la aggiorna chi lavora sull&apos;auto.</p>
        </div>
      </section>

      {/* ── approvazione e contatti ── */}
      <aside className="flex flex-col gap-6 lg:col-span-5" aria-label="Preventivo e contatti">
        <section id="approvazione" aria-labelledby="t-appr" className="scroll-mt-28 border-[1.5px] border-nero bg-white">
          <h2 id="t-appr" className="t-etichetta border-b border-nero bg-nero px-3 py-2 text-carta">
            {visibileApprovazione ? (bloccate ? "Voci in più · decise" : "Voci in più · decidi tu") : "Preventivo approvato"}
          </h2>
          <ul>
            {pratica.righe.map((r) => (
              <li key={r.codice} className="flex gap-3 border-b border-[var(--filo)] px-3 py-2 text-[15px]">
                <span className="font-mono text-[12px] text-grigio">{r.codice}</span>
                <span className="flex-1">{r.nome}</span>
                <span className="font-mono">{euro(r.prezzo)}</span>
              </li>
            ))}
          </ul>

          {visibileApprovazione ? (
            <ul>
              {pratica.aggiuntive.map((a) => {
                const s = decisa(a.id);
                return (
                  <li key={a.id} className={`border-b-[1.5px] border-nero p-3 ${s === "si" ? "bg-giallo" : s === "no" ? "bg-cemento" : ""}`}>
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <p className="text-[16px] font-semibold">{a.nome}</p>
                        <p className="t-etichetta mt-0.5 text-blu">{a.livello}</p>
                      </div>
                      <p className="font-mono text-[17px] font-semibold">+{euro(a.prezzo)}</p>
                    </div>
                    <p className="mt-1 text-[14px]">{a.perche}</p>
                    {bloccate ? (
                      <p className="mt-2 font-mono text-[13px] font-semibold">{s === "si" ? "Approvata" : "Rifiutata"}</p>
                    ) : (
                      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={`${a.nome}: la facciamo?`}>
                        <button type="button" aria-pressed={s === "si"} onClick={() => scegli(a.id, "si")} className={`btn btn-piccolo !shadow-none ${s === "si" ? "!bg-nero !text-giallo" : "btn-carta"}`}>
                          {s === "si" ? "✓ Sì, fatela" : "Sì, fatela"}
                        </button>
                        <button type="button" aria-pressed={s === "no"} onClick={() => scegli(a.id, "no")} className={`btn btn-piccolo !shadow-none ${s === "no" ? "!bg-nero !text-carta" : "btn-carta"}`}>
                          {s === "no" ? "✓ No, grazie" : "No, grazie"}
                        </button>
                      </div>
                    )}
                    {s === "no" ? (
                      <p className="mt-2 border-l-[3px] border-nero pl-2 text-[14px]">
                        <span className="font-semibold">Se non la facciamo: </span>
                        {a.seRifiuti}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="border-b border-nero p-3 text-[14px] text-grigio">
              Se in diagnosi troviamo altro, le voci compaiono qui: le approvi o le rifiuti una per una.
            </p>
          )}

          {scalata ? (
            <p className="flex gap-3 border-b border-[var(--filo)] px-3 py-2 text-[15px]">
              <span className="flex-1">Diagnosi scalata: la riparazione la facciamo noi</span>
              <span className="font-mono">−{euro(scalata)}</span>
            </p>
          ) : null}
          <div className="bg-nero p-3 text-carta" aria-live="polite">
            <p className="t-etichetta text-giallo">{bloccate || !visibileApprovazione ? "Totale" : "Totale aggiornato"}</p>
            <p className="font-mono text-[28px] font-semibold leading-tight">{euro(totale)}</p>
            <p className="font-mono text-[12px]">
              {euro(base)} base{extra ? ` + ${euro(extra)} approvate` : ""}
              {scalata ? ` − ${euro(scalata)} diagnosi` : ""}
            </p>
          </div>
          {visibileApprovazione && !bloccate ? (
            <p className="p-3 text-[14px]">
              Quello che rifiuti non lo facciamo e non lo paghi. Lo scriviamo sul foglio di lavoro con la misura, così al prossimo controllo sai a che punto è.
            </p>
          ) : null}
        </section>

        <section aria-labelledby="t-contatti" className="border-[1.5px] border-nero bg-carta p-3">
          <h2 id="t-contatti" className="t-etichetta">
            Hai una domanda su questa pratica?
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <a href={OFFICINA.telefonoHref} className="btn btn-giallo btn-piccolo">
              Chiama l&apos;officina
            </a>
            <a href={linkWa} className="btn btn-carta btn-piccolo" target="_blank" rel="noopener">
              Scrivi su WhatsApp
            </a>
          </div>
          <p className="mt-2 font-mono text-[12px] text-grigio">Il messaggio parte già con numero di pratica e targa.</p>
        </section>
      </aside>
    </div>
  );
}
