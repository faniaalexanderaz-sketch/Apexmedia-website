"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ALIMENTAZIONI, MARCHE, TARGHE, targaLeggibile, type Alimentazione } from "@/data/auto";
import { PREZZO_DIAGNOSI, SERVIZI, SINTOMI, durata, euro } from "@/data/listino";
import { NO_ELETTRICA, numeroPreventivo, prezzoDa, righe, totali, type AutoScelta, type Preventivo } from "@/lib/preventivo";
import { CHIAVE_PREVENTIVO, leggi, scrivi } from "@/lib/archivio";
import { scaricaBlob } from "@/lib/prenotazione";
import CampoTarga, { erroreTarga } from "./CampoTarga";

type Passo = 1 | 2 | 3;
const PASSI = ["Targa", "Lavori", "Foglio di lavoro"];

export default function Configuratore() {
  const router = useRouter();
  const params = useSearchParams();
  const [passo, setPasso] = useState<Passo>(1);
  const [targa, setTarga] = useState("");
  const [erroreT, setErroreT] = useState<string | null>(null);
  const [cerca, setCerca] = useState<"no" | "cerco" | "trovata" | "manuale">("no");
  const [marca, setMarca] = useState("");
  const [modello, setModello] = useState("");
  const [alim, setAlim] = useState<Alimentazione | "">("");
  const [erroreManuale, setErroreManuale] = useState<string | null>(null);
  const [servizi, setServizi] = useState<string[]>([]);
  const [sintomi, setSintomi] = useState<string[]>([]);
  const [erroreLavori, setErroreLavori] = useState<string | null>(null);
  const [pdf, setPdf] = useState<"pronto" | "preparo" | "fatto" | "errore">("pronto");
  const [aperto, setAperto] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);
  const primoGiro = useRef(true);

  // servizio scelto dal listino, oppure ritorno da "Modifica" della prenotazione
  useEffect(() => {
    const s = params.get("servizio");
    if (params.get("modifica")) {
      const p = leggi<Preventivo>(CHIAVE_PREVENTIVO);
      if (p) {
        /* eslint-disable react-hooks/set-state-in-effect -- ripristino una bozza salvata al primo caricamento */
        setTarga(p.auto.targa);
        setMarca(p.auto.marca);
        setModello(p.auto.modello);
        setAlim(p.auto.alimentazione);
        setCerca(p.auto.riconosciuta ? "trovata" : "manuale");
        setServizi(p.servizi);
        setSintomi(p.sintomi);
        setPasso(2);
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } else if (s && SERVIZI.some((x) => x.codice === s)) {
      setServizi([s]);
    }
  }, [params]);

  // a ogni cambio di passo il fuoco va sul titolo, per chi usa tastiera o lettore di schermo
  useEffect(() => {
    if (primoGiro.current) {
      primoGiro.current = false;
      return;
    }
    titolo.current?.focus();
    titolo.current?.scrollIntoView({ block: "start" });
  }, [passo]);

  const trovata = TARGHE[targa];
  const auto: AutoScelta | null = useMemo(() => {
    if (cerca === "trovata" && trovata) return { targa, ...trovata, riconosciuta: true };
    if (cerca === "manuale" && marca && modello && alim) {
      const classe = MARCHE[marca]?.find((m) => m.modello === modello)?.classe ?? "media";
      return { targa, marca, modello, alimentazione: alim, classe, riconosciuta: false };
    }
    return null;
  }, [cerca, trovata, targa, marca, modello, alim]);

  const elettrica = auto?.alimentazione === "Elettrica";
  const serviziValidi = elettrica ? servizi.filter((s) => !NO_ELETTRICA.includes(s)) : servizi;
  const preventivo: Preventivo | null = auto ? { auto, servizi: serviziValidi, sintomi } : null;
  const anteprima: Preventivo = preventivo ?? {
    auto: { targa, marca: "", modello: "", alimentazione: "Benzina", classe: "city", riconosciuta: false },
    servizi: serviziValidi,
    sintomi,
  };
  const r = righe(anteprima);
  const t = totali(r);

  function cercaTarga() {
    const e = erroreTarga(targa);
    setErroreT(e);
    if (e) return;
    setCerca("cerco");
    // finto collegamento all'archivio targhe: mezzo secondo, come una ricerca vera
    setTimeout(() => setCerca(TARGHE[targa] ? "trovata" : "manuale"), 550);
  }

  function avantiDaTarga() {
    if (cerca === "manuale") {
      if (!marca || !modello || !alim) {
        setErroreManuale(
          `Scegli ${[!marca && "la marca", !modello && "il modello", !alim && "l'alimentazione"].filter(Boolean).join(", ")} per avere i prezzi giusti.`,
        );
        return;
      }
    }
    if (!auto) return;
    setErroreManuale(null);
    setPasso(2);
  }

  function avantiDaLavori() {
    if (!serviziValidi.length && !sintomi.length) {
      setErroreLavori("Scegli almeno un lavoro dal listino o un sintomo.");
      return;
    }
    setErroreLavori(null);
    if (preventivo) scrivi(CHIAVE_PREVENTIVO, preventivo);
    setPasso(3);
  }

  async function scaricaPdf() {
    if (!preventivo) return;
    setPdf("preparo");
    try {
      const { creaPdfPreventivo } = await import("@/lib/pdf");
      const { blob, numero } = await creaPdfPreventivo(preventivo);
      scaricaBlob(`Preventivo-${numero}-Officina-Bormida.pdf`, blob);
      setPdf("fatto");
    } catch (e) {
      console.error(e);
      setPdf("errore");
    }
  }

  function prenota() {
    if (!preventivo) return;
    scrivi(CHIAVE_PREVENTIVO, preventivo);
    router.push("/prenota?da=preventivo");
  }

  const toggle = (lista: string[], set: (v: string[]) => void, c: string) => {
    set(lista.includes(c) ? lista.filter((x) => x !== c) : [...lista, c]);
    setErroreLavori(null);
  };

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      {/* ── colonna di lavoro ── */}
      <div className="pb-40 lg:col-span-8 lg:border-r-[1.5px] lg:border-nero lg:pb-16 lg:pr-10">
        <ol className="mb-8 grid grid-cols-3 border-[1.5px] border-nero" aria-label="Passaggi">
          {PASSI.map((p, i) => {
            const n = (i + 1) as Passo;
            const stato = n === passo ? "ora" : n < passo ? "fatto" : "dopo";
            return (
              <li
                key={p}
                aria-current={stato === "ora" ? "step" : undefined}
                className={`flex min-h-12 items-center gap-2 border-r-[1.5px] border-nero px-3 last:border-r-0 ${stato === "ora" ? "bg-giallo" : stato === "fatto" ? "bg-cemento" : "bg-carta"}`}
              >
                <span className="font-mono text-[13px] font-semibold">{n}</span>
                <span className="t-etichetta truncate">{p}</span>
                {stato === "fatto" ? <span className="sr-only">(fatto)</span> : null}
              </li>
            );
          })}
        </ol>

        {passo === 1 ? (
          <section aria-labelledby="t-passo">
            <h2 id="t-passo" ref={titolo} tabIndex={-1} className="t-largo text-[28px] outline-none md:text-[34px]">
              Di che auto parliamo?
            </h2>
            <p className="mt-2 max-w-[50ch] text-[16px]">Dalla targa riconosciamo modello e motore, così i prezzi sono quelli della tua auto.</p>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <CampoTarga
                  id="targa"
                  valore={targa}
                  onCambia={(v) => {
                    setTarga(v);
                    setErroreT(null);
                    if (cerca !== "no") setCerca("no");
                  }}
                  errore={erroreT}
                  onInvio={cercaTarga}
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" className={`btn ${cerca === "trovata" || cerca === "manuale" ? "btn-carta" : "btn-giallo"}`} onClick={cercaTarga} disabled={cerca === "cerco"}>
                {cerca === "cerco" ? "Cerco la targa…" : "Riconosci l'auto"}
              </button>
              <button
                type="button"
                className="min-h-11 font-mono text-[13px] underline underline-offset-4"
                onClick={() => {
                  setTarga("GE482KT");
                  setErroreT(null);
                  setCerca("no");
                }}
              >
                Prova con GE482KT
              </button>
            </div>

            <div aria-live="polite" className="mt-6">
              {cerca === "trovata" && trovata ? (
                <div className="border-[1.5px] border-nero bg-white">
                  <p className="t-etichetta border-b border-nero bg-nero px-3 py-1.5 text-carta">Auto riconosciuta</p>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 p-4 md:grid-cols-4">
                    {[
                      ["Marca", trovata.marca],
                      ["Modello", trovata.modello],
                      ["Anno", String(trovata.anno)],
                      ["Alimentazione", trovata.alimentazione],
                    ].map(([k2, v]) => (
                      <div key={k2}>
                        <dt className="t-etichetta text-grigio">{k2}</dt>
                        <dd className="font-mono text-[15px]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <button type="button" onClick={() => setCerca("manuale")} className="min-h-11 px-4 pb-2 font-mono text-[13px] underline underline-offset-4">
                    Non è la tua? Inseriscila a mano
                  </button>
                </div>
              ) : null}

              {cerca === "manuale" ? (
                <fieldset className="border-[1.5px] border-nero bg-white p-4">
                  <legend className="t-etichetta bg-nero px-2 py-1 text-carta">Inserisci l&apos;auto a mano</legend>
                  {!trovata ? (
                    <p className="mb-4 text-[15px]">
                      Non troviamo <span className="font-mono">{targaLeggibile(targa)}</span> nel nostro archivio: dicci tu che auto è.
                    </p>
                  ) : null}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="marca" className="t-etichetta mb-2 block">
                        Marca
                      </label>
                      <select
                        id="marca"
                        className="campo"
                        value={marca}
                        onChange={(e) => {
                          setMarca(e.target.value);
                          setModello("");
                          setErroreManuale(null);
                        }}
                      >
                        <option value="">Scegli…</option>
                        {Object.keys(MARCHE).map((m) => (
                          <option key={m} value={m}>
                            {m === "Altra" ? "Altra marca" : m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="modello" className="t-etichetta mb-2 block">
                        Modello
                      </label>
                      <select
                        id="modello"
                        className="campo"
                        value={modello}
                        disabled={!marca}
                        onChange={(e) => {
                          setModello(e.target.value);
                          setErroreManuale(null);
                        }}
                      >
                        <option value="">{marca ? "Scegli…" : "Prima la marca"}</option>
                        {(MARCHE[marca] ?? []).map((m) => (
                          <option key={m.modello} value={m.modello}>
                            {m.modello}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <fieldset className="mt-4">
                    <legend className="t-etichetta mb-2">Alimentazione</legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {ALIMENTAZIONI.map((a) => (
                        <label key={a} className="scelta items-center !py-2">
                          <input
                            type="radio"
                            name="alim"
                            value={a}
                            checked={alim === a}
                            onChange={() => {
                              setAlim(a);
                              setErroreManuale(null);
                            }}
                          />
                          <span className="casella !rounded-full" aria-hidden="true" />
                          <span className="text-[15px]">{a}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {erroreManuale ? (
                    <p className="errore" role="alert">
                      {erroreManuale}
                    </p>
                  ) : null}
                </fieldset>
              ) : null}
            </div>

            {cerca === "trovata" || cerca === "manuale" ? (
              <button type="button" className="btn btn-giallo mt-6" onClick={avantiDaTarga}>
                Avanti: scegli i lavori →
              </button>
            ) : null}
          </section>
        ) : null}

        {passo === 2 ? (
          <section aria-labelledby="t-passo">
            <h2 id="t-passo" ref={titolo} tabIndex={-1} className="t-largo text-[28px] outline-none md:text-[34px]">
              Cosa facciamo?
            </h2>
            <p className="mt-2 text-[16px]">Scegli uno o più lavori. Se non sai cosa serve, segna il sintomo: ci pensiamo noi.</p>

            <fieldset className="mt-6">
              <legend className="t-etichetta mb-3">Dal listino · prezzi per {auto ? `${auto.marca} ${auto.modello}` : "la tua auto"}</legend>
              <div className="grid gap-2">
                {SERVIZI.map((s) => {
                  const off = elettrica && NO_ELETTRICA.includes(s.codice);
                  const da = prezzoDa(s, auto?.classe ?? "city");
                  return (
                    <label key={s.codice} className="scelta">
                      <input
                        type="checkbox"
                        checked={servizi.includes(s.codice) && !off}
                        disabled={off}
                        onChange={() => toggle(servizi, setServizi, s.codice)}
                        aria-describedby={`d-${s.codice}`}
                      />
                      <span className="casella" aria-hidden="true" />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-3">
                          <span className="font-mono text-[12px]">{s.codice}</span>
                          <span className="text-[17px] font-semibold">{s.nome}</span>
                        </span>
                        <span id={`d-${s.codice}`} className="block text-[14px]">
                          {off ? "Le auto elettriche non hanno olio motore: qui non serve." : s.descrizione}
                        </span>
                      </span>
                      <span className="text-right font-mono">
                        <span className="block text-[16px] font-semibold">da {euro(da)}</span>
                        <span className="block text-[12px]">{s.minuti ? durata(s.minuti) : s.unita}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="t-etichetta mb-1">Ho un problema</legend>
              <p className="mb-3 text-[15px] text-grigio">
                Ogni sintomo è una diagnosi da {euro(PREZZO_DIAGNOSI)}: se poi fai la riparazione da noi, la scaliamo dal conto.
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                {SINTOMI.map((d) => (
                  <label key={d.codice} className="scelta">
                    <input type="checkbox" checked={sintomi.includes(d.codice)} onChange={() => toggle(sintomi, setSintomi, d.codice)} aria-describedby={`d-${d.codice}`} />
                    <span className="casella" aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block text-[16px] font-semibold">{d.nome}</span>
                      <span id={`d-${d.codice}`} className="block text-[14px]">
                        {d.spiegazione}
                      </span>
                    </span>
                    <span className="font-mono text-[14px] font-semibold">+{euro(PREZZO_DIAGNOSI)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {erroreLavori ? (
              <p className="errore" role="alert">
                {erroreLavori}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn btn-giallo" onClick={avantiDaLavori}>
                Avanti: vedi il foglio di lavoro →
              </button>
              <button type="button" className="btn btn-carta" onClick={() => setPasso(1)}>
                ← Cambia auto
              </button>
            </div>
          </section>
        ) : null}

        {passo === 3 && preventivo ? (
          <section aria-labelledby="t-passo">
            <h2 id="t-passo" ref={titolo} tabIndex={-1} className="t-largo text-[28px] outline-none md:text-[34px]">
              Il tuo foglio di lavoro
            </h2>
            <FoglioDiLavoro p={preventivo} />

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn btn-giallo" onClick={prenota}>
                Prenota il lavoro →
              </button>
              <button type="button" className="btn btn-carta" onClick={scaricaPdf} disabled={pdf === "preparo"}>
                {pdf === "preparo" ? "Preparo il PDF…" : "Scarica il preventivo (PDF)"}
              </button>
            </div>
            <p className="mt-3 min-h-6 font-mono text-[13px]" aria-live="polite">
              {pdf === "fatto" ? `Scaricato: ${numeroPreventivo(preventivo)}.pdf, lo trovi nei download.` : null}
              {pdf === "errore" ? <span className="text-rosso">Il PDF non si è generato. Riprova: se succede ancora, chiamaci.</span> : null}
            </p>
            <button type="button" className="mt-2 min-h-11 font-mono text-[13px] underline underline-offset-4" onClick={() => setPasso(2)}>
              ← Modifica i lavori
            </button>
          </section>
        ) : null}
      </div>

      {/* ── riepilogo: a lato su desktop, in basso ed espandibile su mobile ── */}
      <aside
        aria-label="Riepilogo del preventivo"
        className="fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-nero bg-carta lg:static lg:col-span-4 lg:border-t-0 lg:bg-transparent lg:pl-8"
      >
        <div className="lg:sticky lg:top-24">
          <button
            type="button"
            className="flex min-h-14 w-full items-center gap-3 px-4 pl-10 text-left lg:hidden"
            aria-expanded={aperto}
            aria-controls="riepilogo-corpo"
            onClick={() => setAperto((v) => !v)}
          >
            <span className="flex-1">
              <span className="t-etichetta block text-grigio">
                Riepilogo · {r.length} {r.length === 1 ? "voce" : "voci"}
              </span>
              <span className="font-mono text-[18px] font-semibold">{r.length ? `${euro(t.da)} – ${euro(t.a)}` : "—"}</span>
            </span>
            <span className="t-etichetta border-[1.5px] border-nero px-2 py-1">{aperto ? "Chiudi" : "Dettagli"}</span>
          </button>
          <div id="riepilogo-corpo" className={`${aperto ? "block" : "hidden"} max-h-[55vh] overflow-auto border-t border-nero px-4 pb-4 pl-10 lg:block lg:max-h-none lg:border-t-0 lg:p-0`}>
            <p className="t-etichetta mb-3 hidden lg:block">Riepilogo</p>
            <div className="border-[1.5px] border-nero bg-white">
              <div className="border-b border-nero p-3">
                <p className="t-etichetta text-grigio">Auto</p>
                <p className="font-mono text-[15px] font-semibold">{targa.length === 7 ? targaLeggibile(targa) : "— — —"}</p>
                <p className="text-[14px]">{auto ? `${auto.marca} ${auto.modello} · ${auto.alimentazione}` : "Da riconoscere"}</p>
              </div>
              <ul>
                {r.length === 0 ? <li className="p-3 text-[14px] text-grigio">Ancora nessun lavoro scelto.</li> : null}
                {r.map((x) => (
                  <li key={x.codice} className="flex gap-2 border-b border-[var(--filo)] p-3 text-[14px]">
                    <span className="font-mono text-[12px] text-grigio">{x.codice}</span>
                    <span className="flex-1">{x.nome}</span>
                    <span className="whitespace-nowrap font-mono">{x.da === x.a ? euro(x.da) : `${x.da}–${x.a} €`}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t-[1.5px] border-nero bg-giallo p-3">
                <p className="t-etichetta">Totale indicativo</p>
                <p className="font-mono text-[24px] font-semibold">{r.length ? `${euro(t.da)} – ${euro(t.a)}` : "—"}</p>
                <p className="font-mono text-[13px]">
                  {r.length ? `${durata(t.minuti)} di lavoro · ${t.sosta}` : "Scegli un lavoro per vedere il prezzo"}
                </p>
              </div>
            </div>
            {!auto && r.length ? <p className="mt-2 text-[13px] text-grigio">Prezzi per un&apos;utilitaria: con la targa li adattiamo alla tua auto.</p> : null}
            <p className="mt-3 text-[13px]">Il prezzo finale te lo diciamo prima di toccare la macchina. Sempre.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

/** Il riepilogo finale, impaginato come il modulo cartaceo dell'accettazione. */
function FoglioDiLavoro({ p }: { p: Preventivo }) {
  const r = righe(p);
  const t = totali(r);
  const oggi = new Date().toLocaleDateString("it-IT");
  return (
    <div className="mt-6 border-[1.5px] border-nero bg-white">
      <div className="grid grid-cols-2 border-b-[1.5px] border-nero md:grid-cols-4">
        {[
          ["Mod. OB-07", "Preventivo indicativo"],
          ["N.", numeroPreventivo(p)],
          ["Data", oggi],
          ["Targa", targaLeggibile(p.auto.targa)],
        ].map(([k, v], i) => (
          <div key={k} className={`p-3 ${i % 2 === 0 ? "border-r border-nero" : ""} ${i < 2 ? "border-b border-nero md:border-b-0" : ""} md:border-r md:last:border-r-0`}>
            <p className="t-etichetta text-grigio">{k}</p>
            <p className="font-mono text-[15px] font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <p className="border-b border-nero px-3 py-2 text-[15px]">
        <span className="t-etichetta mr-2 text-grigio">Veicolo</span>
        {p.auto.marca} {p.auto.modello}
        {p.auto.anno ? ` · ${p.auto.anno}` : ""} · {p.auto.alimentazione}
      </p>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Lavori del preventivo</caption>
        <thead>
          <tr className="bg-nero text-carta">
            <th scope="col" className="t-etichetta px-3 py-2">
              Cod.
            </th>
            <th scope="col" className="t-etichetta px-3 py-2">
              Lavoro
            </th>
            <th scope="col" className="t-etichetta hidden px-3 py-2 sm:table-cell">
              Tempo
            </th>
            <th scope="col" className="t-etichetta px-3 py-2 text-right">
              Da – a
            </th>
          </tr>
        </thead>
        <tbody>
          {r.map((x) => (
            <tr key={x.codice} className="border-b border-[var(--filo-forte)] align-top">
              <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] font-semibold sm:text-[13px]">{x.codice}</td>
              <td className="px-3 py-3">
                <span className="block text-[15px] font-medium">{x.nome}</span>
                <span className="block text-[13px] text-grigio">{x.nota}</span>
              </td>
              <td className="hidden px-3 py-3 font-mono text-[13px] sm:table-cell">{durata(x.minuti)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-[14px]">
                {x.da === x.a ? euro(x.da) : `${x.da} – ${x.a} €`}
                {x.unita ? <span className="block text-[11px] text-grigio">{x.unita}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="grid md:grid-cols-[1fr_auto]">
        <dl className="grid grid-cols-2 gap-3 p-3">
          <div>
            <dt className="t-etichetta text-grigio">Tempo di lavoro</dt>
            <dd className="font-mono text-[16px] font-semibold">{durata(t.minuti)}</dd>
          </div>
          <div>
            <dt className="t-etichetta text-grigio">L&apos;auto resta da noi</dt>
            <dd className="text-[15px]">{t.sosta}</dd>
          </div>
        </dl>
        <div className="border-t-[1.5px] border-nero bg-giallo p-3 md:border-l-[1.5px] md:border-t-0">
          <p className="t-etichetta">Totale indicativo, IVA inclusa</p>
          <p className="font-mono text-[28px] font-semibold leading-tight">
            {euro(t.da)} – {euro(t.a)}
          </p>
        </div>
      </div>
      <p className="flex gap-3 border-t-[1.5px] border-nero p-3 text-[15px]">
        <span className="t-etichetta flex-none bg-rosso px-1.5 py-0.5 text-white">Avviso</span>
        <span>Prezzo indicativo: il definitivo lo confermiamo dopo l&apos;accettazione, prima di toccare la macchina.</span>
      </p>
    </div>
  );
}
