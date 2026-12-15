"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { CORSI } from "@/data/catalogo";
import { dataBreve, dataOra, oggi } from "@/lib/date";
import { statoAbbonamento } from "@/lib/repo";
import { Logo } from "@/components/ui/Logo";
import { useCliente } from "./comune";

export function CheckIn() {
  const { dati, io } = useCliente();
  const [svg, setSvg] = useState("");
  const codice = io ? `KIN-${io.id.toUpperCase()}-${io.abbonamento.scadenza.replaceAll("-", "")}` : "";

  useEffect(() => {
    if (!codice) return;
    QRCode.toString(codice, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#16181D", light: "#FFFFFF" } }).then(setSvg);
  }, [codice]);

  if (!dati || !io) return null;
  const stato = statoAbbonamento(io);
  const adesso = new Date();
  const prossima = dati.lezioni
    .filter((l) => l.iscritti.includes(io.id) && l.data === oggi() && dataOra(l.data, l.ora).getTime() > adesso.getTime() - 3600000)
    .sort((a, b) => (a.ora < b.ora ? -1 : 1))[0];

  return (
    <div className="su-cobalto flex min-h-[calc(100dvh-76px)] flex-col bg-cobalto px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-gesso">
      <div className="flex items-center justify-between">
        <Logo tono="chiaro" className="text-[1.15rem]" />
        <span className="occhiello text-cipria">Check-in</span>
      </div>
      <div className="my-auto py-6">
        <div className="mx-auto w-full max-w-[340px] rounded-[var(--radius-l)] bg-carta p-6 text-grafite shadow-[var(--ombra-l)]">
          <div className="aspect-square w-full" role="img" aria-label={`Codice QR personale di ${io.nome} ${io.cognome}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="mt-5 border-t border-linea pt-4 text-center">
            <p className="titolo-m text-[1.4rem]">
              {io.nome} {io.cognome}
            </p>
            <p className="num mt-1 text-[0.85rem] tracking-[0.06em] text-grafite-2">{codice}</p>
          </div>
        </div>
        <div className="mx-auto mt-5 max-w-[340px] text-center">
          {stato === "scaduto" ? (
            <p className="rounded-[var(--radius-m)] bg-arancio px-4 py-3 font-semibold text-grafite">Abbonamento scaduto: rinnovalo dal profilo prima di entrare.</p>
          ) : (
            <p className="text-[1.02rem]">
              Mostralo al banco all&apos;ingresso. Abbonamento valido fino al <span className="num font-semibold">{dataBreve(io.abbonamento.scadenza)}</span>.
            </p>
          )}
          {prossima && (
            <p className="mt-3 text-[0.95rem] text-cipria">
              Oggi: {CORSI[prossima.corso].nome} alle <span className="num">{prossima.ora}</span>
            </p>
          )}
          <p className="mt-4 text-[0.82rem] text-gesso/70">Alza la luminosità dello schermo se il lettore non lo legge. Demo: il codice è finto.</p>
        </div>
      </div>
    </div>
  );
}
