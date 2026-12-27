// La sala di montaggio: libreria a sinistra, anteprima al centro, proprieta' a destra, timeline sotto.
import { useEffect } from "react";
import { Agente } from "./Agente";
import { Parlato } from "./Parlato";
import { Anteprima } from "./Anteprima";
import { Icona } from "./Icona";
import { Ispettore } from "./Ispettore";
import { Libreria } from "./Libreria";
import { Timeline } from "./Timeline";
import { annulla, annullaLavoro, avvisa, chiudiProgetto, comando, esporta, importaDaFinestra, nuovoGruppo, ripeti, riproduciOPausa, svuotaCache, useStato, vaiA } from "./stato";
import { nelCampoDiTesto, peso } from "./util";

function tagliaAllaTestina(): void {
  const s = useStato.getState();
  const doc = s.progetto?.doc;
  if (!doc) return;
  const dentro = (id: string) => { const c = doc.clip[id]; return c && s.fotogramma > c.inizio && s.fotogramma < c.inizio + c.durata; };
  if (s.selezione) {
    if (!dentro(s.selezione)) return avvisa("La testina non è sopra la clip scelta.", "Sposta la testina dentro la clip, poi premi S.", "info");
    return void comando({ tipo: "taglia_clip", clip: s.selezione, fotogramma: s.fotogramma });
  }
  // nessuna clip scelta: taglio tutto quello che sta sotto la testina (video e audio insieme), in un solo passo di Annulla
  const libere = new Set(doc.tracce.filter((t) => !t.bloccata).map((t) => t.id));
  const sotto = Object.values(doc.clip).filter((c) => libere.has(c.traccia) && dentro(c.id));
  if (sotto.length === 0) return avvisa("Sotto la testina non c'è niente da tagliare.", "Sposta la testina sopra una clip e premi S.", "info");
  const gruppo = nuovoGruppo();
  void (async () => { for (const c of sotto) await comando({ tipo: "taglia_clip", clip: c.id, fotogramma: s.fotogramma }, gruppo); })();
}

function eliminaScelta(): void {
  const s = useStato.getState();
  if (s.selezione) void comando({ tipo: "rimuovi_clip", clip: s.selezione });
}

function Lavori() {
  const lavori = useStato((s) => s.lavori);
  const spazio = useStato((s) => s.progetto!.spazio);
  const motoreAttivo = useStato((s) => s.motoreAttivo);
  const presentazione = useStato((s) => s.presentazione);
  const esportazioni = lavori.filter((l) => l.tipo === "esportazione");
  const ultima = esportazioni[esportazioni.length - 1];
  return (
    <footer className="stato-barra">
      {!motoreAttivo && <span className="stato-errore">Motore fermo</span>}
      {ultima && (ultima.stato === "in corso" || ultima.stato === "in coda") && (
        <span className="stato-lavoro">
          Esporto {presentazione ? "il video" : ultima.nome}… {Math.round(ultima.avanzamento * 100)}%
          <span className="barra"><i style={{ width: `${ultima.avanzamento * 100}%` }} /></span>
          <button className="tasto piccolo scuro" onClick={() => void annullaLavoro(ultima.id)}>Ferma</button>
        </span>
      )}
      {ultima && ultima.stato === "finito" && ultima.risultato && (
        <span className="stato-lavoro">
          Esportato{presentazione ? "" : `: ${ultima.nome}`}
          <button className="tasto piccolo scuro" onClick={() => void window.apex.mostraNelFinder(ultima.risultato!)}><Icona nome="cartella" misura={14} /> Mostra nel Finder</button>
        </span>
      )}
      {ultima && ultima.stato === "annullato" && <span className="stato-lavoro">Esportazione fermata.</span>}
      <span className="stato-spazio">
        {!presentazione && <>Il progetto occupa {peso(spazio)}</>}
        <button className="tasto piccolo scuro" onClick={() => void svuotaCache()} title="Cancella solo le copie leggere e i file temporanei. Originali e progetto restano.">Svuota cache</button>
        <button className="tasto piccolo scuro" onClick={() => void window.apex.copiaErrori().then(() => avvisa("Dettagli copiati.", "Incollali a Claude per farti aiutare. Non contengono chiavi né contenuti dei clienti.", "info"))}>Copia dettagli errore</button>
      </span>
    </footer>
  );
}

export function Editor() {
  const nome = useStato((s) => s.progetto!.doc.nome);
  const puoAnnullare = useStato((s) => s.progetto!.puoAnnullare);
  const puoRipetere = useStato((s) => s.progetto!.puoRipetere);
  const esportaInCorso = useStato((s) => s.lavori.some((l) => l.tipo === "esportazione" && (l.stato === "in corso" || l.stato === "in coda")));
  const modo = useStato((s) => s.modo);
  const presentazione = useStato((s) => s.presentazione);
  const parlatoAperto = useStato((s) => s.parlatoAperto);

  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      if (nelCampoDiTesto() || e.metaKey || e.ctrlKey || e.altKey) return;
      const s = useStato.getState();
      if (e.code === "Space") { e.preventDefault(); riproduciOPausa(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); vaiA(s.fotogramma - (e.shiftKey ? 10 : 1)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); vaiA(s.fotogramma + (e.shiftKey ? 10 : 1)); }
      else if (e.key === "Home") vaiA(0);
      else if (e.key === "End") vaiA(Infinity);
      else if (e.key === "s" || e.key === "S") tagliaAllaTestina();
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); eliminaScelta(); }
      else if (e.key === "Escape") useStato.setState({ selezione: null });
    };
    // Spazio serve a riprodurre: non deve anche "premere" l'ultimo tasto cliccato
    const rilascio = (e: KeyboardEvent) => { if (e.code === "Space" && !nelCampoDiTesto()) e.preventDefault(); };
    window.addEventListener("keydown", tasto);
    window.addEventListener("keyup", rilascio);
    const viaMenu = window.apex.suMenu((voce) => {
      const inCampo = nelCampoDiTesto();
      if (voce === "annulla") { if (inCampo) document.execCommand("undo"); else void annulla(); }
      else if (voce === "ripeti") { if (inCampo) document.execCommand("redo"); else void ripeti(); }
      else if (voce === "importa") void importaDaFinestra();
      else if (voce === "esporta") void esporta();
      else if (voce === "chiudi" || voce === "nuovo") void chiudiProgetto();
    });
    return () => { window.removeEventListener("keydown", tasto); window.removeEventListener("keyup", rilascio); viaMenu(); };
  }, []);

  return (
    <div className={`editor modo-${modo}${presentazione ? " presentazione" : ""}${parlatoAperto ? " con-parlato" : ""}`}>
      <header className="barra-alta">
        <button className="tasto piccolo scuro" onClick={() => void chiudiProgetto()} title="Torna ai progetti"><Icona nome="casa" misura={14} /> Progetti</button>
        <h1 className="titolo-progetto">{nome}</h1>
        <span className="salvato" title="Ogni modifica viene salvata subito">Salvato</span>
        <div className="spazio" />
        <div className="interruttore" role="group" aria-label="Modalità di lavoro">
          <button aria-pressed={modo === "semplice"} onClick={() => useStato.setState({ modo: "semplice" })} title="Solo anteprima, agente e timeline">Semplice</button>
          <button aria-pressed={modo === "studio"} onClick={() => useStato.setState({ modo: "studio" })} title="Anche libreria e proprietà: per ritoccare tutto a mano">Studio</button>
        </div>
        <button className={presentazione ? "tasto piccolo scuro accesa" : "tasto piccolo scuro"} aria-pressed={presentazione} onClick={() => useStato.setState({ presentazione: !presentazione })} title="Presentazione: nasconde costi, nomi dei file e dati dei clienti"><Icona nome="schermo" misura={14} /> Presentazione</button>
        <button className="tasto piccolo scuro" disabled={!puoAnnullare} onClick={() => void annulla()} title="Annulla (⌘Z)"><Icona nome="annulla" misura={14} /> Annulla</button>
        <button className="tasto piccolo scuro" disabled={!puoRipetere} onClick={() => void ripeti()} title="Ripeti (⇧⌘Z)"><Icona nome="ripeti" misura={14} /> Ripeti</button>
        <button className="tasto piccolo scuro" onClick={tagliaAllaTestina} title="Taglia alla testina la clip scelta; senza scelta, tutto quello che c'è sotto (S)"><Icona nome="forbici" misura={14} /> Taglia</button>
        <button className={parlatoAperto ? "tasto piccolo scuro accesa" : "tasto piccolo scuro"} aria-pressed={parlatoAperto} onClick={() => useStato.setState({ parlatoAperto: !parlatoAperto })} title="Leggi quello che è stato detto, correggi le parole e taglia dal testo"><Icona nome="testo" misura={14} /> Parlato</button>
        <button className="tasto piccolo scuro" onClick={() => useStato.setState({ voceAperta: true })} title="Registra la voce leggendo le frasi a schermo"><Icona nome="microfono" misura={14} /> Voce</button>
        <button className="tasto principale piccolo" disabled={esportaInCorso} onClick={() => void esporta()} title="Esporta il video (⌘E)"><Icona nome="esporta" misura={14} /> {esportaInCorso ? "Esporto…" : "Esporta"}</button>
      </header>
      <div className="banco">
        {modo === "studio" && <Libreria />}
        <Anteprima />
        {modo === "studio" && <Ispettore />}
        <Agente />
        <Parlato />
      </div>
      <Timeline />
      <Lavori />
    </div>
  );
}
