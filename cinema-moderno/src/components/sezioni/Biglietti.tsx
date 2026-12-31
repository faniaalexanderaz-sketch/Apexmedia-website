"use client";
import { TARIFFE } from "@data/sala";
import { euro } from "@/lib/tempo";
import { useCinema } from "../contesto";

export default function Biglietti() {
  const { apriBiglietti } = useCinema();
  return (
    <section className="biglietti" id="biglietti" aria-labelledby="biglietti-titolo">
      <div className="rotolo" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- ritagli WebP già pronti */}
        <img className="rotolo-ombra" src="/img/rotolo-ombra.webp" alt="" width={700} height={504} loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/rotolo-1400.webp" srcSet="/img/rotolo-700.webp 700w, /img/rotolo-1400.webp 1400w" sizes="(max-width: 760px) 100vw, 50vw" alt="" width={1400} height={1008} loading="lazy" />
      </div>
      <div className="bg-testo">
        <h2 className="titolo" id="biglietti-titolo">
          Quanto costa
        </h2>
        <dl className="listino">
          {Object.entries(TARIFFE).map(([k, t]) => (
            <div key={k}>
              <dt>{t.nome}</dt>
              <dd className="prezzo">{euro(t.prezzo)}</dd>
              <dd className="nota">{t.nota}</dd>
            </div>
          ))}
        </dl>
        <div className="azioni">
          <button className="bottone" onClick={() => apriBiglietti()}>
            Scegli giorno e posto
          </button>
          <button className="link" onClick={() => apriBiglietti(undefined, "dieci")}>
            Compra la tessera 10 ingressi
          </button>
        </div>
        <p className="piccolo">Si entra fino a 15 minuti dopo l&apos;inizio.</p>
      </div>
    </section>
  );
}
