"use client";
import { filmDa } from "@data/film";
import { SALA, TARIFFE } from "@data/sala";
import { insegna, titoloInsegna } from "@/lib/insegna";
import { dataLunga, euro } from "@/lib/tempo";
import { useCinema } from "../contesto";
import Locandina from "../Locandina";

const linguaCorta = (l: string) => l.replace(", sottotitoli in italiano", ", sottotitolato");

export default function Insegna() {
  const { apriBiglietti, adesso } = useCinema();
  const blocchi = insegna(adesso);
  const primo = blocchi[0].spettacoli[0];
  const quarta = blocchi.flatMap((b) => b.spettacoli)[3]?.id; // sui telefoni bassi si ferma a tre righe
  // due locandine diverse accanto allo schermo: il prossimo film e quello dopo
  const film = [...new Set(blocchi.flatMap((b) => b.spettacoli.map((s) => s.film)))].slice(0, 2).map(filmDa);

  return (
    <section className="insegna" id="inizio" aria-labelledby="insegna-titolo">
      <div className="luce" aria-hidden />
      <div className="schermo">
        <h1 id="insegna-titolo">{titoloInsegna(blocchi[0])} al cinema</h1>
        <p className="dove">
          Sala d&apos;essai, {SALA.posti} poltrone. {SALA.indirizzo}, {SALA.citta}.
        </p>
        <div className="orari">
          {blocchi.map((b, i) => (
            <div key={b.giorno.iso} className={`orari-giorno${b.spettacoli[0].id === quarta ? " quarta" : ""}`}>
              <h2>{i === 0 ? dataLunga(b.giorno) : b.nome === "domani" ? `Domani, ${dataLunga(b.giorno)}` : dataLunga(b.giorno)}</h2>
              <ul>
                {b.spettacoli.map((s) => {
                  const f = filmDa(s.film);
                  return (
                    <li key={s.id} className={s.id === quarta ? "quarta" : undefined}>
                      <button className={`riga${s.id === primo.id ? " prossimo" : ""}`} onClick={() => apriBiglietti(s.id)} aria-label={`${s.ora}, ${f.titolo}: scegli il posto`}>
                        <span className="riga-ora">{s.ora}</span>
                        <span className="riga-film">{f.titolo}</span>
                        <span className="riga-dati">
                          {s.tipo === "muto" ? "Muto, pianoforte dal vivo" : linguaCorta(f.lingua)}, {f.durata} min
                        </span>
                        <span className="riga-prezzo">{euro(s.tipo === "cineforum" ? TARIFFE.cineforum.prezzo : TARIFFE.intero.prezzo)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <button className="bottone" onClick={() => apriBiglietti(primo.id)}>
          Scegli il posto <span>ore {primo.ora}</span>
        </button>
      </div>
      <div className="insegna-locandine" aria-hidden>
        {film.map((f) => (
          <Locandina key={f.id} film={f} sizes="(max-width: 760px) 34vw, 20vw" subito muta />
        ))}
      </div>
      <div className="fila" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio WebP già pronto */}
        <img src="/img/poltrone-fila-1200.webp" srcSet="/img/poltrone-fila-1200.webp 1200w, /img/poltrone-fila-2400.webp 2400w" sizes="(max-width: 760px) 200vw, 100vw" alt="" width={2400} height={694} fetchPriority="high" />
        <span style={{ left: "22.7%" }}>7</span>
        <span style={{ left: "50%" }}>8</span>
        <span style={{ left: "77.2%" }}>9</span>
      </div>
    </section>
  );
}
