"use client";

// Le prossime quattro lezioni con i posti veri della demo. Prima che arrivino i dati (o senza script)
// si legge l'orario fisso del lunedì: nessuna data, quindi server e browser scrivono la stessa cosa.

import { CORSI, SETTIMANA, TRAINER } from "@/data/catalogo";
import { useDati } from "@/components/ui/Avvio";
import { BadgeApex } from "@/components/ui/BadgeApex";
import { dataOra, giornoSettimana, NOMI_GIORNI, oggi, piuGiorni } from "@/lib/date";
import type { IdCorso } from "@/lib/tipi";
import { useSceltaProva } from "./scelta";

type Riga = { id: string; ora: string; corso: IdCorso; trainer: string; giorno: string; quando: string; liberi: number | null };

const nomeGiorno = (data: string) => (data === oggi() ? "Oggi" : data === piuGiorni(oggi(), 1) ? "Domani" : NOMI_GIORNI[giornoSettimana(data)]);

export function OggiInSala() {
  const dati = useDati();
  const imposta = useSceltaProva((s) => s.imposta);

  const righe: Riga[] = dati
    ? dati.lezioni
        .filter((l) => l.corso !== "personal" && dataOra(l.data, l.ora) > new Date())
        .sort((a, b) => (a.data + a.ora < b.data + b.ora ? -1 : 1))
        .slice(0, 4)
        .map((l) => ({
          id: l.id,
          ora: l.ora,
          corso: l.corso,
          trainer: l.trainer,
          giorno: NOMI_GIORNI[giornoSettimana(l.data)],
          quando: nomeGiorno(l.data),
          liberi: Math.max(0, l.capienza - l.iscritti.length),
        }))
    : SETTIMANA.filter((s) => s.giorno === 1 && s.corso !== "personal")
        .slice(0, 4)
        .map((s) => ({ id: s.id, ora: s.ora, corso: s.corso, trainer: s.trainer, giorno: "Lunedì", quando: "Lunedì", liberi: null }));

  if (!righe.length) return null;
  const primo = righe[0].quando;

  return (
    <div className="oggi">
      <div className="oggi-testa">
        <h2>{primo} in sala</h2>
      </div>
      <ul className="oggi-righe">
        {righe.map((r) => (
          <li key={r.id}>
            <a href="#prova" onClick={() => imposta(r.corso, r.giorno)} aria-label={`Prova ${CORSI[r.corso].nome}, ${r.quando.toLowerCase()} alle ${r.ora}`}>
              <span className="oggi-ora">{r.ora}</span>
              <span className="oggi-corso">
                <b>{CORSI[r.corso].nome}</b>
                <small>
                  {r.quando !== primo && <em>{r.quando.toLowerCase()}, </em>}
                  {CORSI[r.corso].durata} min, {TRAINER.find((t) => t.id === r.trainer)?.breve}
                </small>
              </span>
              <span className={`oggi-posti ${r.liberi !== null && r.liberi <= 2 ? "pochi" : ""}`}>
                {r.liberi === null ? "12 posti" : r.liberi === 0 ? "pieno" : r.liberi === 1 ? "1 posto" : `${r.liberi} posti`}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="oggi-piede">
        <a href="#orari">Tutta la settimana</a>
        <BadgeApex />
      </div>
    </div>
  );
}
