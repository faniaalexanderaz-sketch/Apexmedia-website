"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LOCALE } from "@/data/locale";
import { nomeRiga, prezzoUnitario } from "@/lib/carrello";
import { avanzamento, faseAttuale, fasi, spintaPerProssimaFase } from "@/lib/ordini";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { zonaPerId } from "@/lib/zone";
import { CoperchioCartone } from "../Cartone";
import { IcoRipeti, IcoSpunta, IcoTelefono } from "../Icone";

const TESTI_CONSEGNA = [
  "L'abbiamo letto. Il pizzaiolo ha già preso il panetto dalla cella.",
  "Stesa a mano, senza mattarello: il cornicione deve restare pieno d'aria.",
  "430 gradi, novanta secondi. Il momento in cui non si parla.",
  "È uscita con il tuo cartone. Tieni il telefono a portata di mano.",
  "Consegnata. Buon appetito, e il cartone va nella carta se non è troppo unto.",
];
const TESTI_ASPORTO = [
  "L'abbiamo letto. Il pizzaiolo ha già preso il panetto dalla cella.",
  "Stesa a mano, senza mattarello: il cornicione deve restare pieno d'aria.",
  "430 gradi, novanta secondi. Il momento in cui non si parla.",
  "È sul banco, in via dei Martiri 31. Dì il tuo nome, il resto lo sappiamo.",
  "Ritirata. Buon appetito!",
];

/** Ora corrente aggiornata due volte al secondo finché serve (0 prima del montaggio). */
function useOrologio(attivo: boolean) {
  const [ora, setOra] = useState(0);
  useEffect(() => {
    setOra(Date.now());
    if (!attivo) return;
    const t = window.setInterval(() => setOra(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [attivo]);
  return ora;
}

export function Tracking() {
  const { id } = useParams<{ id: string }>();
  const pronto = useIdratato((s) => s.pronto);
  const ordine = useTondo((s) => s.ordini.find((o) => o.id === id));
  const spingi = useTondo((s) => s.spingi);
  const riordina = useTondo((s) => s.riordina);
  const [finito, setFinito] = useState(false);
  const adesso = useOrologio(!!ordine && !finito);
  useEffect(() => {
    if (ordine && adesso) setFinito(faseAttuale(ordine, adesso) >= 4);
  }, [ordine, adesso]);

  const binario = useRef<HTMLDivElement>(null);
  const [lunghezza, setLunghezza] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = binario.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLunghezza({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ordine]);

  if (!pronto) return <div className="contenitore min-h-[70vh]" aria-busy="true" />;
  if (!ordine) {
    return (
      <div className="contenitore grid min-h-[60vh] place-items-center py-16 text-center">
        <div>
          <h1 className="titolo titolo-l">Questo ordine non lo troviamo.</h1>
          <p className="mx-auto mt-4 max-w-[42ch] text-[var(--color-nero-2)]">
            Gli ordini restano salvati solo nel browser dove li hai fatti. Se l&apos;hai fatto qui, lo trovi nella lista.
          </p>
          <Link href="/ordini" className="btn btn-blu mt-6">
            Vai ai miei ordini
          </Link>
        </div>
      </div>
    );
  }

  const t = adesso || ordine.creato;
  const fase = faseAttuale(ordine, t);
  const quota = avanzamento(ordine, t);
  const nomi = fasi(ordine.modalita);
  const testi = ordine.modalita === "consegna" ? TESTI_CONSEGNA : TESTI_ASPORTO;
  const zona = ordine.zona ? zonaPerId(ordine.zona) : null;
  const nomePizza = ordine.righe.find((r) => r.tipo === "pizza")?.tipo === "pizza" ? nomeRiga(ordine.righe.find((r) => r.tipo === "pizza")!) : ordine.cliente.nome;
  // cartone: orizzontale da md in su, verticale su mobile
  const cartone = 76;
  const orizzontale = lunghezza.w > lunghezza.h;
  const sposta = orizzontale ? `translateX(${quota * Math.max(0, lunghezza.w - cartone)}px)` : `translateY(${quota * Math.max(0, lunghezza.h - cartone)}px)`;

  return (
    <div>
      <section data-tinta="pistacchio" className="bg-[var(--color-pistacchio)]">
        <div className="contenitore py-8 md:py-12">
          <p className="occhiello">
            Ordine {ordine.id} · {ordine.modalita === "consegna" ? "consegna" : "asporto"}
          </p>
          <h1 className="titolo titolo-l mt-2" aria-live="polite">
            {nomi[fase]}.
          </h1>
          <p className="mt-3 max-w-[52ch] text-[1.08rem]">{testi[fase]}</p>
          <p className="mt-2 font-semibold">
            {ordine.orario.giorno} · {ordine.orario.etichetta}
            {ordine.modalita === "consegna" && ordine.cliente.indirizzo ? ` · ${ordine.cliente.indirizzo}` : ""}
          </p>

          {/* Binario: cerchi delle fasi; il cartone corre sulla corsia accanto */}
          <div className="relative mt-8 md:mt-[124px]">
            <ol className="relative flex flex-col gap-4 md:flex-row md:justify-between md:gap-0" aria-label="Avanzamento dell'ordine">
              <span
                className="absolute top-2 bottom-2 left-[36px] w-2 rounded-full bg-[var(--color-crema)]/70 md:top-[34px] md:right-8 md:bottom-auto md:left-8 md:h-2 md:w-auto"
                aria-hidden="true"
              />
              {nomi.map((n, i) => (
                <li key={n} className="relative flex items-center gap-4 md:w-[76px] md:flex-col md:justify-center md:gap-0" aria-current={i === fase ? "step" : undefined}>
                  <span
                    className={`grid h-[76px] w-[76px] flex-none place-items-center rounded-full border-[3px] border-[var(--color-nero)] transition-colors ${i < fase ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : i === fase ? "bg-[var(--color-pesca)]" : "bg-[var(--color-crema)]"}`}
                  >
                    {i < fase ? <IcoSpunta size={26} /> : <span className="titolo text-[1.1rem]">{i + 1}</span>}
                  </span>
                  <span className={`text-[0.98rem] font-semibold md:absolute md:top-[88px] md:w-[130px] md:text-center ${i === fase ? "" : "text-[var(--color-nero-2)]"}`}>
                    {n}
                    <span className="sr-only">{i < fase ? ", fatto" : i === fase ? ", adesso" : ", da fare"}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div ref={binario} className="absolute top-0 right-0 bottom-0 w-[76px] md:-top-[100px] md:right-0 md:bottom-auto md:left-0 md:h-[76px] md:w-auto" aria-hidden="true">
              <div className="absolute top-0 left-0 h-[76px] w-[76px] transition-transform duration-500 ease-linear motion-reduce:transition-none" style={{ transform: sposta }}>
                <CoperchioCartone className="h-full w-full -rotate-6" piccolo />
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3 md:mt-20">
            <a href={LOCALE.telefonoHref} className="btn btn-nero">
              <IcoTelefono size={20} /> Chiama la pizzeria
            </a>
            {fase < 4 ? (
              <button type="button" className="btn btn-crema" onClick={() => spingi(ordine.id, spintaPerProssimaFase(ordine, adesso || ordine.creato))}>
                Avanza (demo)
              </button>
            ) : (
              <Link href="/" onClick={() => riordina(ordine.id)} className="btn btn-blu">
                <IcoRipeti size={20} /> Riordina uguale
              </Link>
            )}
          </div>
          <p className="mt-3 text-[0.9rem]">Demo: l&apos;ordine avanza da solo in circa un minuto.</p>
        </div>
      </section>

      <section className="contenitore grid gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:py-14">
        <div>
          <h2 className="titolo titolo-m">Cosa c&apos;è nel cartone</h2>
          <ul className="mt-4 divide-y-2 divide-dashed divide-black/15 border-y-2 border-[var(--color-nero)]">
            {ordine.righe.map((r) => (
              <li key={r.id} className="flex justify-between gap-3 py-3">
                <span>
                  <strong>{r.qta}×</strong> {nomeRiga(r)}
                  {r.note && <span className="block text-[0.88rem] text-[var(--color-nero-2)]">Nota: {r.note}</span>}
                </span>
                <span className="whitespace-nowrap">{euro(prezzoUnitario(r) * r.qta)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1">
            {ordine.totali.sconto > 0 && (
              <div className="flex justify-between font-semibold text-[var(--color-pomodoro-testo)]">
                <dt>Pizza gratis ({ordine.codice})</dt>
                <dd>{euro(-ordine.totali.sconto)}</dd>
              </div>
            )}
            {ordine.modalita === "consegna" && (
              <div className="flex justify-between">
                <dt>Consegna{zona ? ` · ${zona.nome}` : ""}</dt>
                <dd>{ordine.totali.consegna ? euro(ordine.totali.consegna) : "Gratis"}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="titolo text-[1.1rem]">Totale</dt>
              <dd className="titolo text-[1.4rem]">{euro(ordine.totali.totale)}</dd>
            </div>
            <div className="flex justify-between text-[var(--color-nero-2)]">
              <dt>Pagamento</dt>
              <dd>{ordine.pagamento === "contanti" ? "Contanti" : "Carta"} {ordine.modalita === "consegna" ? "alla consegna" : "al ritiro"}</dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col items-center gap-4 text-center">
          <CoperchioCartone nome={nomePizza} className="w-[220px]" />
          {ordine.timbri > 0 && (
            <Link href="/fedelta" className="rounded-[22px] bg-[var(--color-pomodoro)] px-5 py-4 font-[family-name:var(--font-titolo)] text-[1.2rem] font-bold text-[var(--color-crema)] shadow-[0_5px_0_#a8301d]">
              +{ordine.timbri} {ordine.timbri === 1 ? "timbro" : "timbri"} sulla tessera →
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
