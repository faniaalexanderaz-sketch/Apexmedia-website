"use client";
import { TARIFFE } from "@data/sala";
import { euro } from "@/lib/tempo";
import { useCinema } from "../contesto";
import Foto from "../Foto";

export default function Biglietti() {
  const { apriBiglietti, apriSala } = useCinema();
  const righe = Object.entries(TARIFFE);
  return (
    <div className="rullo-dentro biglietti">
      <div className="bg-mani" data-entra>
        <Foto nome="mani" alt="Due mani strappano un biglietto lungo la linea tratteggiata" sizes="(max-width: 760px) 70vw, 34vw" />
      </div>
      <div className="bg-testo">
        <p className="etichetta" data-entra>
          Biglietti · in cassa e qui, fino all&apos;inizio del film
        </p>
        <h2 className="titolo-l" data-entra>
          Il listino
        </h2>
        <dl className="listino">
          {righe.map(([k, t]) => (
            <div key={k} data-entra>
              <dt>{t.nome}</dt>
              <dd className="riempi" aria-hidden />
              <dd className="prezzo">{euro(t.prezzo)}</dd>
              <dd className="nota">{t.nota}</dd>
            </div>
          ))}
        </dl>
        <div className="azioni" data-entra>
          <button className="bottone" onClick={() => apriBiglietti()}>
            Scegli spettacolo e posto
          </button>
          <button className="link" onClick={() => apriBiglietti(undefined, "dieci")}>
            Compra la tessera 10 ingressi
          </button>
        </div>
        <p className="piccolo" data-entra>
          Si entra fino a 15 minuti dopo l&apos;inizio; dopo, per rispetto di chi guarda, aspettiamo l&apos;intervallo che non c&apos;è.{" "}
          <button className="link" onClick={apriSala}>
            Come arrivare e com&apos;è la sala
          </button>
        </p>
      </div>
    </div>
  );
}
