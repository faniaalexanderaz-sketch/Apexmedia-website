"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle, Info, LockSimple, UserPlus, WarningCircle } from "@phosphor-icons/react";
import { lavorativo } from "@/lib/festivi";
import { euroC, type Movimento } from "@/lib/area/movimenti";
import { useArea, useConto } from "@/lib/area/store";
import { codicePrenotazione } from "@/lib/slot";
import { aggiungiGiorni, dataLunga } from "@/lib/tempo";
import { Contatore } from "../Contatore";
import { Importo } from "./Importo";
import { Sca } from "./Sca";

const COMMISSIONE_ISTANTANEO = 150;
type Fase = "dati" | "riepilogo" | "sca" | "esito";

const leggiEuro = (s: string) => Math.round(Number(s.replace(/\./g, "").replace(",", ".")) * 100);

/** Bonifico DIMOSTRATIVO: beneficiari solo dalla rubrica finta, conferma con l'app simulata. */
export function Bonifico() {
  const conto = useConto()!;
  const aggiungi = useArea((s) => s.aggiungiBonifico);
  const bonificiFatti = useArea((s) => s.dati[s.sessione!.profilo].bonifici);
  const nascondi = useArea((s) => s.nascondi);
  const { profilo, disponibile, oggi } = conto;

  const [fase, setFase] = useState<Fase>("dati");
  const [chi, setChi] = useState<string>("");
  const [importo, setImporto] = useState("");
  const [causale, setCausale] = useState("");
  const [quando, setQuando] = useState<"oggi" | "programmato">("oggi");
  const [data, setData] = useState(aggiungiGiorni(oggi, 1));
  const [istantaneo, setIstantaneo] = useState(false);
  const [inviato, setInviato] = useState(false);
  const [esito, setEsito] = useState<{ numero: string; prima: number; dopo: number; m: Movimento } | null>(null);
  const [saldoMostrato, setSaldoMostrato] = useState(disponibile);
  const titolo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titolo.current?.focus();
  }, [fase]);

  // limite giornaliero: somma dei bonifici disposti oggi (anche programmati)
  const oggiLocale = new Date().toDateString();
  const usatoOggi = useMemo(
    () => bonificiFatti.filter((b) => b.creato && new Date(b.creato).toDateString() === oggiLocale).reduce((s, b) => s - b.importo, 0),
    [bonificiFatti, oggiLocale],
  );
  const residuoLimite = Math.max(0, profilo.limiteGiornaliero - usatoOggi);

  const cent = leggiEuro(importo || "0");
  const commissione = istantaneo && quando === "oggi" ? COMMISSIONE_ISTANTANEO : 0;
  const beneficiario = profilo.rubrica.find((r) => r.id === chi);

  const errori: Record<string, string> = {};
  if (!chi) errori.chi = "Scegli a chi mandare il bonifico.";
  if (!importo || !cent || cent <= 0) errori.importo = "Scrivi l'importo, per esempio 150,00.";
  else if (cent + commissione > residuoLimite) errori.importo = `Oggi puoi ancora mandare al massimo ${euroC(residuoLimite)}: è il limite giornaliero della demo (${euroC(profilo.limiteGiornaliero)}).`;
  else if (quando === "oggi" && cent + commissione > disponibile) errori.importo = `L'importo supera il saldo disponibile (${euroC(disponibile)}).`;
  if (causale.trim().length < 3) errori.causale = "Scrivi una causale di almeno 3 caratteri, per esempio «Regalo».";
  if (quando === "programmato" && (data <= oggi || data > aggiungiGiorni(oggi, 365))) errori.data = "Scegli una data da domani a un anno da oggi.";
  const mostra = (k: string) => inviato && errori[k];

  const continua = () => {
    setInviato(true);
    if (Object.keys(errori).length) {
      document.getElementById(`b-${Object.keys(errori)[0]}`)?.focus();
      return;
    }
    setFase("riepilogo");
  };

  const esegui = () => {
    const numero = codicePrenotazione(`${chi}|${cent}|${Date.now()}`).replace("CC-", "OP-");
    const programmato = quando === "programmato";
    const m: Movimento = {
      id: `bon-${Date.now()}`,
      data: programmato ? data : oggi,
      valuta: programmato ? data : oggi,
      descrizione: `Bonifico${istantaneo && !programmato ? " istantaneo" : ""} a ${beneficiario!.nome}`,
      dettaglio: `Bonifico SEPA${istantaneo && !programmato ? " istantaneo" : ""} · ${causale.trim()} · ${beneficiario!.iban} · Operazione ${numero}`,
      importo: -(cent + commissione),
      categoria: "bonifici",
      stato: programmato ? "programmato" : "contabilizzato",
      creato: Date.now(),
      beneficiario: beneficiario!.nome,
      istantaneo: istantaneo && !programmato,
      commissione,
    };
    const prima = disponibile;
    aggiungi(m);
    setEsito({ numero, prima, dopo: programmato ? prima : prima + m.importo, m });
    setSaldoMostrato(prima);
    setFase("esito");
    // il saldo scende con il contatore dopo un istante
    window.setTimeout(() => setSaldoMostrato(programmato ? prima : prima + m.importo), 450);
  };

  const ricomincia = () => {
    setFase("dati");
    setChi("");
    setImporto("");
    setCausale("");
    setQuando("oggi");
    setIstantaneo(false);
    setInviato(false);
    setEsito(null);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <p className="occhiello">Bonifico SEPA · demo</p>

      {fase === "dati" && (
        <>
          <h1 ref={titolo} tabIndex={-1} className="titolo-2 mt-2 outline-none">
            Fai un bonifico
          </h1>
          <p className="mt-3 flex items-start gap-2 text-muto">
            <Info size={20} weight="light" className="mt-1 shrink-0" aria-hidden />
            Demo: puoi scegliere solo i contatti della rubrica. Nessun bonifico parte davvero.
          </p>
          <p className="mt-4 text-[1rem]">
            Disponibile <Importo c={disponibile} className="font-semibold text-notte" /> · oggi puoi mandare ancora <Importo c={residuoLimite} className="font-semibold text-notte" />
          </p>

          <fieldset className="mt-8" aria-describedby={mostra("chi") ? "e-chi" : undefined}>
            <legend className="titolo-3">A chi?</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {profilo.rubrica.map((r, i) => (
                <label key={r.id} className="scelta">
                  <input id={i === 0 ? "b-chi" : undefined} type="radio" name="chi" value={r.id} checked={chi === r.id} onChange={() => setChi(r.id)} className="sr-only" />
                  <span className="block font-semibold text-notte">{r.nome}</span>
                  <span className="cifre block text-[0.9rem] text-muto">{r.iban}</span>
                  <span className="block text-[0.9rem] text-ottone-testo">{r.nota}</span>
                </label>
              ))}
              <div className="flex items-start gap-3 rounded-[6px] border border-dashed border-pietra-2 p-4 text-muto" aria-disabled="true">
                <UserPlus size={24} weight="light" className="shrink-0" aria-hidden />
                <span>
                  <span className="block font-semibold">Nuovo beneficiario</span>
                  <span className="block text-[0.9rem]">Non disponibile nella demo: qui non si scrivono IBAN.</span>
                </span>
              </div>
            </div>
            {mostra("chi") && (
              <p id="e-chi" className="errore">
                <WarningCircle size={20} weight="light" aria-hidden /> {errori.chi}
              </p>
            )}
          </fieldset>

          <div className="mt-10 grid gap-6">
            <h2 className="titolo-3">Quanto e perché?</h2>
            <div>
              <label htmlFor="b-importo" className="etichetta">
                Importo
              </label>
              <div className="relative w-56">
                <input
                  id="b-importo"
                  inputMode="decimal"
                  value={importo}
                  onChange={(e) => setImporto(e.target.value.replace(/[^\d.,]/g, ""))}
                  className="campo cifre pr-9 text-right text-[1.25rem] font-semibold"
                  aria-invalid={mostra("importo") ? true : undefined}
                  aria-describedby={mostra("importo") ? "e-importo" : undefined}
                />
                <span aria-hidden className="absolute top-1/2 right-3.5 -translate-y-1/2 text-muto">
                  €
                </span>
              </div>
              {mostra("importo") && (
                <p id="e-importo" className="errore">
                  <WarningCircle size={20} weight="light" className="shrink-0" aria-hidden /> {errori.importo}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="b-causale" className="etichetta">
                Causale
              </label>
              <input
                id="b-causale"
                value={causale}
                maxLength={140}
                onChange={(e) => setCausale(e.target.value)}
                className="campo"
                aria-invalid={mostra("causale") ? true : undefined}
                aria-describedby={`a-causale${mostra("causale") ? " e-causale" : ""}`}
              />
              <p id="a-causale" className="aiuto mt-1">
                La legge il beneficiario. Per esempio: «Affitto dicembre». <span className="cifre">{causale.length}/140</span>
              </p>
              {mostra("causale") && (
                <p id="e-causale" className="errore">
                  <WarningCircle size={20} weight="light" aria-hidden /> {errori.causale}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="etichetta">Quando</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="scelta">
                  <input type="radio" name="quando" checked={quando === "oggi"} onChange={() => setQuando("oggi")} className="sr-only" />
                  <span className="font-semibold text-notte">Oggi</span>
                </label>
                <label className="scelta">
                  <input type="radio" name="quando" checked={quando === "programmato"} onChange={() => setQuando("programmato")} className="sr-only" />
                  <span className="font-semibold text-notte">In un altro giorno</span>
                </label>
              </div>
              {quando === "programmato" && (
                <div className="mt-4">
                  <label htmlFor="b-data" className="etichetta">
                    Data di esecuzione
                  </label>
                  <input id="b-data" type="date" min={aggiungiGiorni(oggi, 1)} max={aggiungiGiorni(oggi, 365)} value={data} onChange={(e) => setData(e.target.value)} className="campo w-56" />
                  {!lavorativo(data) && data > oggi && <p className="aiuto mt-1">Non è un giorno lavorativo: il bonifico parte il primo giorno lavorativo dopo.</p>}
                  {mostra("data") && (
                    <p className="errore">
                      <WarningCircle size={20} weight="light" aria-hidden /> {errori.data}
                    </p>
                  )}
                </div>
              )}
            </fieldset>

            {quando === "oggi" && (
              <button type="button" role="switch" aria-checked={istantaneo} onClick={() => setIstantaneo(!istantaneo)} className="flex items-center justify-between gap-4 rounded-[6px] border border-pietra bg-carta p-4 text-left">
                <span>
                  <span className="block font-semibold text-notte">Bonifico istantaneo</span>
                  <span className="block text-[0.95rem] text-muto">Arriva in pochi secondi. Commissione di {euroC(COMMISSIONE_ISTANTANEO)} (finta).</span>
                </span>
                <span className="interruttore" aria-hidden />
              </button>
            )}
          </div>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-pietra pt-6">
            <button type="button" className="btn btn-primario" onClick={continua}>
              Continua
            </button>
            <Link href="/area-clienti/home" className="btn btn-secondario">
              Annulla
            </Link>
          </div>
        </>
      )}

      {fase === "riepilogo" && beneficiario && (
        <>
          <h1 ref={titolo} tabIndex={-1} className="titolo-2 mt-2 outline-none">
            Controlla il bonifico
          </h1>
          <dl className="foglio mt-8 divide-y divide-pietra">
            {[
              ["A", `${beneficiario.nome} · ${beneficiario.iban}`],
              ["Importo", <Importo key="i" c={cent} className="font-serif text-[1.6rem] text-notte" />],
              ["Causale", causale],
              ["Quando", quando === "oggi" ? (istantaneo ? "Oggi, istantaneo" : "Oggi, arriva entro domani") : dataLunga(data)],
              ["Commissione", commissione ? <Importo key="c" c={commissione} /> : "Nessuna"],
              ["Dal conto", `${profilo.conti[0].nome} · ${profilo.conti[0].iban}`],
            ].map(([k, v]) => (
              <div key={k as string} className="grid gap-1 p-5 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muto">{k}</dt>
                <dd className="font-semibold text-notte">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primario" onClick={() => setFase("sca")}>
              <LockSimple size={20} weight="light" aria-hidden /> Conferma con l&apos;app
            </button>
            <button type="button" className="btn btn-secondario" onClick={() => setFase("dati")}>
              Modifica
            </button>
          </div>
        </>
      )}

      {fase === "sca" && (
        <div className="mt-6">
          <Sca
            titolo="Conferma il bonifico dall'app"
            sotto={`Bonifico di ${euroC(cent)} a ${beneficiario?.nome}. Controlla importo e beneficiario sul telefono prima di confermare.`}
            importo={euroC(cent)}
            conferma={esegui}
            annulla={() => setFase("riepilogo")}
          />
        </div>
      )}

      {fase === "esito" && esito && (
        <>
          <p className="mt-4 flex items-center gap-2 font-semibold text-salvia-testo">
            <CheckCircle size={28} weight="light" aria-hidden /> {esito.m.stato === "programmato" ? "Bonifico programmato" : "Bonifico eseguito"}
          </p>
          <h1 ref={titolo} tabIndex={-1} className="titolo-2 mt-2 outline-none">
            {euroC(-esito.m.importo)} a {esito.m.beneficiario}
          </h1>
          <div className="su-notte mt-8 rounded-[8px] bg-notte p-6 text-avorio">
            <p className="text-avorio/80">Saldo disponibile</p>
            <p className="mt-1 font-serif text-[2.6rem] leading-none">
              <span className="importo" data-nascosto={nascondi || undefined}>
                <Contatore valore={saldoMostrato} formato={(v) => euroC(Math.round(v))} />
              </span>
            </p>
            <p className="mt-3 text-[0.95rem] text-avorio/80">
              Numero operazione <span className="cifre font-semibold text-avorio">{esito.numero}</span>
              {esito.m.stato === "programmato" && ` · partirà ${dataLunga(esito.m.data)}`}
            </p>
          </div>
          <p className="mt-6 flex items-start gap-2 text-muto">
            <Info size={20} weight="light" className="mt-1 shrink-0" aria-hidden />
            Demo: il movimento compare in cima alla lista solo in questo browser. Nessun denaro si è spostato.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/area-clienti/movimenti" className="btn btn-primario">
              Vedi il movimento
            </Link>
            <button type="button" className="btn btn-secondario" onClick={ricomincia}>
              Fai un altro bonifico
            </button>
          </div>
        </>
      )}
    </div>
  );
}
