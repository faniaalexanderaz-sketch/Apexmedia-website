"use client";

import Link from "next/link";
import { CORSI } from "@/data/catalogo";
import { NOME_ABBONAMENTO } from "@/data/catalogo";
import { dataBreve, dataOra, giorniTra, giornoLungo, oggi } from "@/lib/date";
import { ingressiRimasti, statoAbbonamento } from "@/lib/repo";
import { presenzeMese } from "@/lib/calcoli";
import { Anello } from "@/components/ui/Anello";
import { Icona } from "@/components/ui/Icona";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { RigaLezione } from "./RigaLezione";
import { useCliente } from "./comune";

export function HomeArea() {
  const { dati, io } = useCliente();
  if (!dati || !io) return null;
  const g = oggi();
  const a = io.abbonamento;
  const stato = statoAbbonamento(io, g);
  const giorni = Math.max(0, giorniTra(g, a.scadenza));
  const totaleGiorni = Math.max(1, giorniTra(a.inizio, a.scadenza));
  const ingressi = ingressiRimasti(io);
  const adesso = new Date();
  const prossime = dati.lezioni
    .filter((l) => l.iscritti.includes(io.id) && dataOra(l.data, l.ora) > adesso)
    .sort((x, y) => (x.data + x.ora < y.data + y.ora ? -1 : 1));
  const attese = dati.lezioni.filter((l) => l.attesa.includes(io.id) && dataOra(l.data, l.ora) > adesso);
  const mese = presenzeMese(dati, io.id).reduce((s, n) => s + n, 0);
  const ora = adesso.getHours();
  const saluto = ora < 12 ? "Buongiorno" : ora < 18 ? "Buon pomeriggio" : "Buonasera";

  return (
    <>
      <section className="su-cobalto relative overflow-hidden bg-cobalto px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-gesso">
        <LineeCinetiche variante="corta" className="pointer-events-none absolute -right-6 bottom-3 w-28 text-gesso opacity-50" />
        <p className="text-[0.9rem] capitalize text-gesso/80">{giornoLungo(g)}</p>
        <h1 className="titolo-m mt-1 text-[2rem]">
          {saluto}, {io.nome}.
        </h1>
        <div className="mt-6 flex items-center gap-5 rounded-[var(--radius-l)] bg-gesso/10 p-4">
          {ingressi !== null ? (
            <Anello valore={ingressi} massimo={a.ingressiTotali ?? 10} dimensione={104} spessore={10} su="cobalto" segmenti etichetta={`${ingressi} ingressi rimasti su ${a.ingressiTotali}`}>
              <span className="text-center leading-none">
                <span className="num block text-[1.9rem] font-semibold">{ingressi}</span>
                <span className="text-[0.72rem]">ingressi</span>
              </span>
            </Anello>
          ) : (
            <Anello valore={giorni} massimo={totaleGiorni} dimensione={104} spessore={10} su="cobalto" segmenti={false} etichetta={`${giorni} giorni rimasti su ${totaleGiorni}`}>
              <span className="text-center leading-none">
                <span className="num block text-[1.9rem] font-semibold">{giorni}</span>
                <span className="text-[0.72rem]">{giorni === 1 ? "giorno" : "giorni"}</span>
              </span>
            </Anello>
          )}
          <div className="min-w-0">
            <p className="occhiello text-cipria">Abbonamento {NOME_ABBONAMENTO[a.tipo].toLowerCase()}</p>
            <p className="mt-1 text-[1.05rem] font-semibold">
              {stato === "scaduto" ? "Scaduto il " : "Valido fino al "}
              <span className="num">{dataBreve(a.scadenza)}</span>
            </p>
            {stato !== "attivo" ? (
              <Link href="/area/profilo" className="btn btn-s btn-azione mt-3">
                Rinnova ora
              </Link>
            ) : (
              <p className="mt-1 text-[0.88rem] text-gesso/80">
                Questo mese: <span className="num font-semibold text-gesso">{mese}</span> {mese === 1 ? "allenamento" : "allenamenti"}.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 px-5 pt-5">
        <Link href="/area/prenota" className="flex min-h-[64px] items-center gap-3 rounded-[var(--radius-m)] bg-arancio px-4 font-semibold text-grafite">
          <Icona nome="calendario" /> Prenota
        </Link>
        <Link href="/area/check-in" className="flex min-h-[64px] items-center gap-3 rounded-[var(--radius-m)] bg-grafite px-4 font-semibold text-gesso">
          <Icona nome="qr" /> Mostra il QR
        </Link>
      </div>

      <section className="px-5 pt-7" aria-labelledby="prossime">
        <div className="flex items-baseline justify-between">
          <h2 id="prossime" className="titolo-m text-[1.3rem]">
            Le tue prenotazioni
          </h2>
          <span className="num text-[0.9rem] text-grafite-2">{prossime.length}</span>
        </div>
        {prossime.length ? (
          <ul className="mt-3 grid gap-3">
            {prossime.map((l) => (
              <RigaLezione key={l.id} l={l} io={io.id} mostraGiorno />
            ))}
          </ul>
        ) : (
          <div className="mt-3 rounded-[var(--radius-m)] border border-dashed border-linea-forte p-5">
            <p className="font-semibold">Nessuna lezione prenotata.</p>
            <p className="mt-1 text-[0.92rem] text-grafite-2">I posti della sera finiscono prima: prenota con un giorno di anticipo.</p>
            <Link href="/area/prenota" className="btn btn-s btn-primario mt-4">
              Vedi i corsi dei prossimi 7 giorni
            </Link>
          </div>
        )}
        {attese.length > 0 && (
          <div className="mt-6">
            <h3 className="occhiello text-grafite-2">In lista d&apos;attesa</h3>
            <ul className="mt-2 grid gap-2">
              {attese.map((l) => (
                <li key={l.id} className="flex items-center justify-between rounded-[var(--radius-m)] bg-cipria-velo px-4 py-3 text-[0.92rem]">
                  <span>
                    {CORSI[l.corso].nome} · <span className="num">{l.ora}</span>
                  </span>
                  <span className="num font-semibold">{l.attesa.indexOf(io.id) + 1}ª</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
