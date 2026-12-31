import { SALA } from "@data/sala";

export default function Piede() {
  return (
    <footer className="piede" id="piede">
      <p className="piede-nome">{SALA.nome}</p>
      <address>
        {SALA.indirizzo}, {SALA.cap} {SALA.citta}
        <br />
        <a href={`mailto:${SALA.email}`}>{SALA.email}</a>
      </address>
      <nav aria-label="Tutte le sezioni">
        <a href="#cartellone">Film</a>
        <a href="#programma">Programma</a>
        <a href="#rassegne">Rassegne</a>
        <a href="#cineforum">Cineforum</a>
        <a href="#biglietti">Prezzi</a>
        <a href="#sala">La sala</a>
        <a href="#arrivare">Come arrivare</a>
        <a href="#scuole">Scuole</a>
      </nav>
      <p className="disclaimer">
        Attività non reale. Sito dimostrativo realizzato da{" "}
        <a href="https://infoapex.eu" target="_blank" rel="noopener">
          Apex Media
        </a>
        : film, registi, persone, orari e prezzi sono inventati, nessun biglietto viene venduto.
      </p>
    </footer>
  );
}
