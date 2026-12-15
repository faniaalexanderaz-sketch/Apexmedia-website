"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DURATA_ABBONAMENTO, NOME_ABBONAMENTO, PREZZO_ABBONAMENTO } from "@/data/catalogo";
import { dataBreve, euro, giorniTra, oggi, piuGiorni } from "@/lib/date";
import { ingressiRimasti, renewSubscription, statoAbbonamento } from "@/lib/repo";
import type { TipoAbbonamento } from "@/lib/tipi";
import { Finestra } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { StatoBadge } from "@/components/ui/StatoBadge";
import { TestataArea, useCliente } from "./comune";

type EventoInstalla = Event & { prompt: () => Promise<void> };

export function Profilo() {
  const { dati, io } = useCliente();
  const [rinnovo, setRinnovo] = useState(false);
  const [scelta, setScelta] = useState<TipoAbbonamento>("trimestrale");
  const [pagando, setPagando] = useState(false);
  const [installa, setInstalla] = useState<EventoInstalla | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const f = (e: Event) => {
      e.preventDefault();
      setInstalla(e as EventoInstalla);
    };
    window.addEventListener("beforeinstallprompt", f);
    setIos(/iphone|ipad/i.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches);
    return () => window.removeEventListener("beforeinstallprompt", f);
  }, []);

  if (!dati || !io) return null;
  const a = io.abbonamento;
  const stato = statoAbbonamento(io);
  const ingressi = ingressiRimasti(io);
  const g = oggi();
  const parteDa = (t: TipoAbbonamento) => (a.scadenza >= g && a.tipo !== "dieci" && t !== "dieci" ? piuGiorni(a.scadenza, 1) : g);
  const pagamenti = dati.pagamenti.filter((p) => p.iscritto === io.id).slice(0, 4);

  const paga = () => {
    setPagando(true);
    setTimeout(() => {
      renewSubscription(io.id, scelta);
      setPagando(false);
      setRinnovo(false);
      toast(`Rinnovato: ${NOME_ABBONAMENTO[scelta]} fino al ${dataBreve(piuGiorni(parteDa(scelta), DURATA_ABBONAMENTO[scelta]))}.`);
    }, 900);
  };

  return (
    <>
      <TestataArea titolo="Profilo" />
      <div className="grid gap-4 px-5">
        <section className="rounded-[var(--radius-l)] bg-carta p-5" aria-labelledby="abb">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="occhiello text-grafite-2" id="abb">
                Abbonamento
              </p>
              <p className="titolo-m mt-1 text-[1.5rem]">{NOME_ABBONAMENTO[a.tipo]}</p>
            </div>
            <StatoBadge stato={stato} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-y-3 text-[0.95rem]">
            <dt className="text-grafite-2">Iniziato</dt>
            <dd className="num text-right">{dataBreve(a.inizio)}</dd>
            <dt className="text-grafite-2">{stato === "scaduto" ? "Scaduto" : "Scade"}</dt>
            <dd className="num text-right font-semibold">{dataBreve(a.scadenza)}</dd>
            {ingressi !== null ? (
              <>
                <dt className="text-grafite-2">Ingressi rimasti</dt>
                <dd className="num text-right font-semibold">
                  {ingressi} su {a.ingressiTotali}
                </dd>
              </>
            ) : (
              <>
                <dt className="text-grafite-2">Giorni rimasti</dt>
                <dd className="num text-right font-semibold">{Math.max(0, giorniTra(g, a.scadenza))}</dd>
              </>
            )}
          </dl>
          <button className="btn btn-azione mt-5 w-full" onClick={() => setRinnovo(true)}>
            Rinnova
          </button>
        </section>

        <section className="rounded-[var(--radius-l)] bg-carta p-5" aria-labelledby="dati">
          <h2 id="dati" className="occhiello text-grafite-2">
            I tuoi dati
          </h2>
          <dl className="mt-3 grid gap-3 text-[0.95rem]">
            {[
              ["Nome", `${io.nome} ${io.cognome}`],
              ["Telefono", io.telefono],
              ["Email", io.email],
              ["Con noi dal", dataBreve(io.iscrittoIl)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-linea pb-2">
                <dt className="text-grafite-2">{k}</dt>
                <dd className="num min-w-0 truncate text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-[var(--radius-l)] bg-carta p-5" aria-labelledby="pag">
          <h2 id="pag" className="occhiello text-grafite-2">
            Pagamenti
          </h2>
          {pagamenti.length ? (
            <ul className="mt-3 grid gap-2 text-[0.95rem]">
              {pagamenti.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span>
                    {NOME_ABBONAMENTO[p.tipo]} <span className="num text-grafite-2">· {dataBreve(p.data)}</span>
                  </span>
                  <span className="num font-semibold">{euro(p.importo)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-grafite-2">Nessun pagamento negli ultimi sei mesi.</p>
          )}
        </section>

        <section className="rounded-[var(--radius-l)] border border-dashed border-cobalto bg-cobalto-velo p-5" aria-labelledby="app">
          <h2 id="app" className="font-semibold">
            Tienila sulla schermata Home
          </h2>
          {installa ? (
            <button
              className="btn btn-primario btn-s mt-3"
              onClick={async () => {
                await installa.prompt();
                setInstalla(null);
              }}
            >
              Installa l&apos;app Kinetica
            </button>
          ) : (
            <p className="mt-1 text-[0.92rem] text-grafite-2">
              {ios
                ? "Su iPhone: tocca il tasto Condividi di Safari, poi “Aggiungi alla schermata Home”."
                : "Dal menu del browser scegli “Installa app” o “Aggiungi a schermata Home”. Si apre a tutto schermo, come un'app."}
            </p>
          )}
        </section>

        <Link href="/accesso" className="btn btn-quieto mb-4 justify-self-center">
          <Icona nome="esci" size={18} /> Esci dalla demo
        </Link>
      </div>

      <Finestra
        aperta={rinnovo}
        onChiudi={() => !pagando && setRinnovo(false)}
        titolo="Rinnova l'abbonamento"
        sottotitolo="Demo: nessun pagamento. Il rinnovo arriva subito nel gestionale."
        piede={
          <button className="btn btn-azione w-full sm:w-auto" onClick={paga} disabled={pagando} aria-busy={pagando}>
            {pagando ? "Pagamento in corso…" : `Paga ${euro(PREZZO_ABBONAMENTO[scelta])}`}
          </button>
        }
      >
        <fieldset>
          <legend className="sr-only">Scegli l&apos;abbonamento</legend>
          <div className="grid gap-2">
            {(["mensile", "trimestrale", "dieci"] as TipoAbbonamento[]).map((t) => (
              <label key={t} className={`flex min-h-[64px] cursor-pointer items-center gap-3 rounded-[var(--radius-m)] border-[1.5px] px-4 ${scelta === t ? "border-cobalto bg-cobalto-velo" : "border-linea-forte"}`}>
                <input type="radio" name="rinnovo" checked={scelta === t} onChange={() => setScelta(t)} className="h-5 w-5 accent-[var(--color-cobalto)]" />
                <span className="flex-1">
                  <span className="block font-semibold">{NOME_ABBONAMENTO[t]}</span>
                  <span className="block text-[0.85rem] text-grafite-2">
                    {t === "dieci" ? "10 ingressi, validi 3 mesi" : `Dal ${dataBreve(parteDa(t))} al ${dataBreve(piuGiorni(parteDa(t), DURATA_ABBONAMENTO[t]))}`}
                  </span>
                </span>
                <span className="num text-[1.15rem] font-semibold">{euro(PREZZO_ABBONAMENTO[t])}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 flex items-center gap-2 text-[0.85rem] text-grafite-2">
          <Icona nome="info" size={16} /> Se rinnovi prima della scadenza, i giorni che ti restano non si perdono.
        </p>
      </Finestra>
    </>
  );
}
