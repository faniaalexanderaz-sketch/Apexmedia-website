import { useEffect, useRef } from "react";
import { Editor } from "./Editor";
import { Impostazioni } from "./Impostazioni";
import { Voce } from "./Voce";
import { Inizio } from "./Inizio";
import { Crea } from "./Crea";
import { Reel } from "./Reel";
import { chiudiAvviso, esporta, useStato } from "./stato";

function Avviso() {
  const avviso = useStato((s) => s.avviso);
  useEffect(() => {
    if (!avviso) return;
    const t = window.setTimeout(chiudiAvviso, avviso.tipo === "errore" ? 12000 : 6000);
    return () => window.clearTimeout(t);
  }, [avviso]);
  if (!avviso) return null;
  return (
    <div className={`avviso avviso-${avviso.tipo}`} role={avviso.tipo === "errore" ? "alert" : "status"}>
      <div>
        <strong>{avviso.testo}</strong>
        {avviso.cosaFare && <p>{avviso.cosaFare}</p>}
      </div>
      <button className="tasto-icona" onClick={chiudiAvviso} aria-label="Chiudi avviso">×</button>
    </div>
  );
}

/** Prima di esportare: cosa manca (licenza di un brano, motivo di un logo). Decido io se esportare lo stesso. */
function PrimaDiEsportare() {
  const avvisi = useStato((s) => s.avvisiEsportazione);
  const finestra = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = finestra.current;
    if (!el) return;
    if (avvisi && !el.open) el.showModal();
    if (!avvisi && el.open) el.close();
  }, [avvisi]);
  const chiudi = (): void => useStato.setState({ avvisiEsportazione: null });
  return (
    <dialog ref={finestra} className="prima-di-esportare" aria-label="Prima di esportare" onClose={chiudi}>
      {avvisi && (
        <>
          <h2>Prima di esportare</h2>
          <ul>{avvisi.map((a, i) => <li key={i}>{a.messaggio}</li>)}</ul>
          <p>Quello che manca si scrive nelle Impostazioni ({[avvisi.some((a) => a.tipo === "musica") ? "Musica per i brani" : "", avvisi.some((a) => a.tipo === "logo") ? "Clienti per i loghi" : ""].filter(Boolean).join(", ")}). Oppure esporti lo stesso.</p>
          <div className="dialogo-azioni">
            <button className="tasto piccolo scuro" onClick={() => void esporta(true)}>Esporta lo stesso</button>
            <button className="tasto piccolo scuro" onClick={chiudi}>Annulla</button>
            <button className="tasto piccolo principale" autoFocus onClick={() => useStato.setState({ avvisiEsportazione: null, impostazioniAperte: true })}>Apri le Impostazioni</button>
          </div>
        </>
      )}
    </dialog>
  );
}

export function App() {
  const aperto = useStato((s) => s.progetto !== null);
  const reel = useStato((s) => s.reelAperto);
  const manuale = useStato((s) => s.manuale);
  return (
    <>
      {/* si apre sempre su «Di cosa parla il video?»: timeline e pannelli stanno dietro «Modifica a mano» */}
      {aperto ? <Editor /> : reel ? <Reel /> : manuale ? <Inizio /> : <Crea />}
      <Impostazioni />
      <PrimaDiEsportare />
      <Voce />
      <Avviso />
    </>
  );
}
