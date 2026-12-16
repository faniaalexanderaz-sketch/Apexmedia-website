"use client";
import { filmDa } from "@data/film";
import { ETICHETTA } from "@data/programma";
import { TARIFFE } from "@data/sala";
import { prossimo, giornata, type Proiezione } from "@/lib/programma";
import { oggiRoma, dataLunga, euro } from "@/lib/tempo";
import { useAdesso, useCinema, useMontato } from "../contesto";
import Foto from "../Foto";

const due = (n: number) => String(n).padStart(2, "0");

function Leader({ secondi }: { secondi: number }) {
  // il cerchio del "leader" di pellicola: il settore gira una volta al secondo… qui una volta al minuto
  const a = ((60 - (secondi % 60)) / 60) * 360;
  const r = 46;
  const x = 50 + r * Math.sin((a * Math.PI) / 180);
  const y = 50 - r * Math.cos((a * Math.PI) / 180);
  return (
    <svg className="leader" viewBox="0 0 100 100" aria-hidden>
      <path d={`M50 50 L50 4 A46 46 0 ${a > 180 ? 1 : 0} 1 ${x} ${y} Z`} className="leader-settore" />
      <circle cx="50" cy="50" r="46" />
      <circle cx="50" cy="50" r="38" />
      <line x1="0" y1="50" x2="100" y2="50" />
      <line x1="50" y1="0" x2="50" y2="100" />
    </svg>
  );
}

export default function Stasera() {
  const { apriBiglietti } = useCinema();
  const montato = useMontato();
  const adesso = useAdesso(1000);
  if (!montato) return <div className="rullo-dentro stasera" aria-busy="true" />;

  const p: Proiezione = prossimo(adesso);
  const f = filmDa(p.film);
  const oggi = oggiRoma(new Date(adesso));
  const eOggi = p.giorno.iso === oggi.iso;
  const altri = giornata(p.giorno).spettacoli.filter((s) => s.id !== p.id && s.inizio > adesso);
  const manca = Math.max(0, Math.floor((p.inizio - adesso) / 1000));
  const hh = Math.floor(manca / 3600), mm = Math.floor((manca % 3600) / 60), ss = manca % 60;
  const prezzo = p.tipo === "cineforum" ? TARIFFE.cineforum.prezzo : TARIFFE.intero.prezzo;
  const foto = f.locandina.tipo === "foto" ? f.locandina.foto : "fascio";

  return (
    <div className="rullo-dentro stasera">
      <div className="stasera-foto" data-entra>
        <Foto nome={foto} alt="" sizes="(max-width: 760px) 100vw, 60vw" priorita fuoco={f.locandina.tipo === "foto" ? f.locandina.fuoco : "50% 40%"} />
      </div>
      <div className="stasera-testo">
        <p className="etichetta" data-entra>
          {eOggi ? "Stasera" : `Prossimo spettacolo · ${dataLunga(p.giorno)}`} · ore {p.ora} · {ETICHETTA[p.tipo]}
        </p>
        <h1 className="titolo-xl" data-entra>
          {f.titolo}
        </h1>
        {f.originale && (
          <p className="originale" data-entra>
            {f.originale}
          </p>
        )}
        <p className="crediti" data-entra>
          Regia di {f.regia} · {f.paese} {f.anno} · {f.durata}′ · {f.lingua}
        </p>
        <p className="sinossi" data-entra>
          {f.sinossi}
        </p>
        <div className="conto" data-entra>
          <Leader secondi={ss} />
          <div>
            <span className="etichetta">{manca > 0 ? "Le luci si spengono tra" : "In sala adesso"}</span>
            <span className="conto-cifre" aria-live="off">
              {due(hh)}:{due(mm)}:{due(ss)}
            </span>
          </div>
        </div>
        <div className="azioni" data-entra>
          <button className="bottone" onClick={() => apriBiglietti(p.id)}>
            Scegli il posto <span>{euro(prezzo)}</span>
          </button>
          {altri.length > 0 && (
            <span className="anche">
              Anche alle{" "}
              {altri.map((a, i) => (
                <button key={a.id} className="link" onClick={() => apriBiglietti(a.id)}>
                  {a.ora} {filmDa(a.film).titolo}
                  {i < altri.length - 1 ? ", " : ""}
                </button>
              ))}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
