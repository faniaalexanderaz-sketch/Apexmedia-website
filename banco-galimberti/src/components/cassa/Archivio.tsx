"use client";

// Archivio del giorno sotto lo scontrino: elenco, dettaglio, WhatsApp, PDF, "Trasforma in fattura", annullo.

import { CaretUp, FilePdf, Receipt, WhatsappLogo, XCircle, ShieldCheck } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Timbro } from "@/components/ui/Timbro";
import { CartaScontrino } from "./CartaScontrino";
import { cifre, euro } from "@/lib/fiscal/importi";
import { linkWhatsApp, testoWhatsApp } from "@/lib/documenti/scontrino";
import { ora } from "@/lib/date";
import { annullaScontrino, fatturaDaScontrino } from "@/lib/repo";
import { useDati, useRuolo } from "@/lib/store";
import type { Scontrino } from "@/lib/tipi";

export function Archivio({ scontrini, ultimo, chiudiUltimo }: { scontrini: Scontrino[]; ultimo: Scontrino | null; chiudiUltimo: () => void }) {
  const dati = useDati()!;
  const ruolo = useRuolo()!;
  const router = useRouter();
  const [aperto, setAperto] = useState(false);
  const [dettaglio, setDettaglio] = useState<string | null>(null);
  const [annullo, setAnnullo] = useState<Scontrino | null>(null);
  const validi = scontrini.filter((s) => !s.annullo);
  const totale = validi.reduce((a, s) => a + s.totale, 0);
  const sc = dati.scontrini.find((s) => s.id === dettaglio) ?? null;

  const pdf = async (s: Scontrino) => {
    const { pdfScontrino } = await import("@/lib/pdf/scontrino");
    await pdfScontrino(s, dati.negozio);
  };
  const fattura = (s: Scontrino) => {
    const id = fatturaDaScontrino(s.id);
    if (id) router.push(`/fatture/${id}`);
  };
  const azioni = (s: Scontrino, piccole = false) => (
    <div className={`grid gap-2 ${ruolo !== "titolare" ? (piccole ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2") : piccole ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3"}`}>
      <a href={linkWhatsApp(testoWhatsApp(s, dati.negozio))} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-m bg-bianco px-2 text-[14.5px] font-medium text-inchiostro ring-1 ring-inset ring-riga-forte hover:ring-inchiostro">
        <WhatsappLogo size={19} className={piccole ? "hidden" : ""} /> WhatsApp
      </a>
      <Bottone taglia="m" className="!min-h-12 !px-2 !text-[14.5px]" icona={piccole ? undefined : <FilePdf size={19} />} onClick={() => pdf(s)}>PDF</Bottone>
      {ruolo === "titolare" ? (
        <Bottone taglia="m" className="!min-h-12 !px-2 !text-[14.5px]" icona={piccole ? undefined : <Receipt size={19} />} onClick={() => fattura(s)} disabled={!!s.annullo}>
          {s.fatturaId ? "Vedi fattura" : "Fattura"}
        </Bottone>
      ) : null}
    </div>
  );

  return (
    <div className="relative border-t border-riga-forte bg-carta-2">
      <AnimatePresence>
        {ultimo && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-riga px-3 py-3" role="status">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="text-[14.5px]">
                <span className="font-semibold text-verde">Incassato</span> · n. {ultimo.numero} · <span className="num font-semibold">{euro(ultimo.totale)}</span>
                {ultimo.resto > 0 && <span className="text-grafite"> · resto <span className="num">{cifre(ultimo.resto)}</span></span>}
              </p>
              <button onClick={chiudiUltimo} className="h-9 px-2 text-[14px] text-grafite hover:text-nero">Chiudi</button>
            </div>
            {azioni(ultimo, true)}
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setAperto(true)} className="flex min-h-[60px] w-full items-center justify-between gap-2 px-4 text-left hover:bg-carta-3" aria-haspopup="dialog">
        <span>
          <span className="block text-[14.5px] font-semibold text-nero">Archivio di oggi</span>
          <span className="text-[14px] text-grafite">{validi.length} scontrini{ruolo === "commessa" ? " tuoi" : ""}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="num text-[16px] font-semibold text-inchiostro">{euro(totale)}</span>
          <CaretUp size={18} />
        </span>
      </button>

      <Modale aperta={aperto} chiudi={() => { setAperto(false); setDettaglio(null); }} titolo={sc ? `Scontrino n. ${sc.numero} delle ${ora(sc.quando)}` : "Scontrini di oggi"} larghezza={sc ? 760 : 560}>
        {sc ? (
          <div className="grid gap-5 pb-2 md:grid-cols-[300px_1fr]">
            <div className="relative">
              <CartaScontrino negozio={dati.negozio} righe={sc.righe} scontoTotale={sc.scontoTotale} nota={sc.nota} chiuso={sc} evidenziaUltima={false} />
              {sc.annullo && <Timbro tipo="ANNULLATO" className="absolute left-6 top-40" />}
            </div>
            <div className="flex flex-col gap-3">
              <Bottone variante="quieto" taglia="s" className="self-start" onClick={() => setDettaglio(null)}>← Tutti gli scontrini</Bottone>
              {azioni(sc)}
              {!sc.annullo && (
                <Bottone variante="pericolo" taglia="l" icona={<XCircle size={20} />} onClick={() => setAnnullo(sc)}>
                  Annulla scontrino
                </Bottone>
              )}
              {sc.annullo && <p className="rounded-m bg-rosso-velo px-3 py-2 text-[14.5px] text-rosso-testo">Annullato alle {ora(sc.annullo.quando)}: {sc.annullo.motivo}. Approvato da {sc.annullo.approvatoDa}.</p>}
              {sc.fatturaId && <p className="text-[14.5px] text-grafite">Da questo scontrino è stata fatta una fattura.</p>}
            </div>
          </div>
        ) : scontrini.length ? (
          <ul className="-mx-1 pb-2">
            {[...scontrini].reverse().map((s) => (
              <li key={s.id}>
                <button onClick={() => setDettaglio(s.id)} className="grid h-11 w-full grid-cols-[48px_64px_1fr_auto] items-center gap-2 px-1 text-left text-[15px] hover:bg-carta-3">
                  <span className="num text-grafite">{s.numero}</span>
                  <span className="num">{ora(s.quando)}</span>
                  <span className="truncate text-grafite">{s.righe.map((r) => r.descrizione).join(", ")}</span>
                  <span className={`num text-right font-medium ${s.annullo ? "text-rosso-testo line-through" : ""}`}>{cifre(s.totale)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pb-3 text-[16px] text-grafite">Ancora nessuno scontrino oggi. Il primo cliente è il più importante.</p>
        )}
      </Modale>

      <ModaleAnnullo s={annullo} chiudi={() => setAnnullo(null)} ruolo={ruolo} />
    </div>
  );
}

const MOTIVI = ["Battuto due volte", "Errore di prezzo o di peso", "Il cliente ha cambiato idea", "Pagamento non andato a buon fine"];

function ModaleAnnullo({ s, chiudi, ruolo }: { s: Scontrino | null; chiudi: () => void; ruolo: "titolare" | "commessa" }) {
  const [motivo, setMotivo] = useState(MOTIVI[0]);
  const [richiesta, setRichiesta] = useState(false);
  const fai = (approvatoDa: "titolare") => {
    if (!s) return;
    annullaScontrino(s.id, motivo, approvatoDa);
    setRichiesta(false);
    chiudi();
  };
  return (
    <Modale
      aperta={!!s}
      chiudi={() => { setRichiesta(false); chiudi(); }}
      titolo={s ? `Annullare lo scontrino n. ${s.numero}?` : "Annullo"}
      larghezza={460}
      piede={
        ruolo === "titolare" ? (
          <>
            <Bottone variante="quieto" taglia="l" onClick={chiudi}>Non annullare</Bottone>
            <Bottone variante="pericolo" taglia="l" onClick={() => fai("titolare")}>Annulla scontrino</Bottone>
          </>
        ) : richiesta ? (
          <>
            <Bottone variante="quieto" taglia="l" onClick={() => setRichiesta(false)}>Ritira la richiesta</Bottone>
            <Bottone variante="conferma" taglia="l" icona={<ShieldCheck size={20} />} onClick={() => fai("titolare")}>Il titolare approva</Bottone>
          </>
        ) : (
          <>
            <Bottone variante="quieto" taglia="l" onClick={chiudi}>Non annullare</Bottone>
            <Bottone variante="primario" taglia="l" onClick={() => setRichiesta(true)}>Chiedi al titolare</Bottone>
          </>
        )
      }
    >
      {s && (
        <>
          <p className="text-[16px]">
            Scontrino di <span className="num font-semibold">{euro(s.totale)}</span> delle {ora(s.quando)}. Verrà emesso un documento di annullo e la merce torna in scorta. L&apos;azione resta nel registro.
          </p>
          <fieldset className="mt-4">
            <legend className="mb-2 text-[14px] font-medium">Motivo</legend>
            <div className="grid gap-2">
              {MOTIVI.map((m) => (
                <label key={m} className={`flex min-h-12 items-center gap-3 rounded-m px-3 ring-1 ring-inset ${motivo === m ? "bg-inchiostro-velo ring-inchiostro" : "bg-bianco ring-riga"}`}>
                  <input type="radio" name="motivo" checked={motivo === m} onChange={() => setMotivo(m)} className="h-5 w-5 accent-[#1B2340]" />
                  {m}
                </label>
              ))}
            </div>
          </fieldset>
          {ruolo === "commessa" && richiesta && (
            <p className="mt-4 rounded-m bg-giallo-velo px-3 py-2.5 text-[15px] text-nero" role="status">
              Richiesta inviata al titolare. In questa demo l&apos;approvazione arriva con il bottone qui sotto; nella versione reale arriva sul suo telefono.
            </p>
          )}
        </>
      )}
    </Modale>
  );
}
