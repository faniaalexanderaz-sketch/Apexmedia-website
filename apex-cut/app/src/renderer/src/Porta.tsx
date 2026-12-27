// La porta d'ingresso: finche' non scrivo la password, l'app non parte e non chiede niente al motore.
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { collega } from "./stato";

type Stato = "attesa" | "aperta" | "bloccata" | "da-creare";
interface Esito { ok: boolean; dati?: { stato: Stato; attesa: number }; errore?: { messaggio: string; cosaFare: string | null } }

let collegata = false;

export function Porta({ children }: { children: ReactNode }) {
  const [stato, setStato] = useState<Stato>("attesa");
  const [password, setPassword] = useState("");
  const [ripeti, setRipeti] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const [lavoro, setLavoro] = useState(false);

  const leggi = (r: Esito): void => {
    if (r.ok && r.dati) {
      if (r.dati.stato === "aperta" && !collegata) { collegata = true; collega(); }
      setStato(r.dati.stato); setErrore(null); setPassword(""); setRipeti("");
    } else setErrore([r.errore?.messaggio, r.errore?.cosaFare].filter(Boolean).join(" ") || "Non sono riuscito ad aprire.");
  };
  useEffect(() => { void window.apex.accesso.stato().then((r) => leggi(r as Esito)); }, []);

  if (stato === "aperta") return <>{children}</>;
  if (stato === "attesa") return null;
  const nuova = stato === "da-creare";

  const invia = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (lavoro) return;
    if (nuova && password.length < 6) return setErrore("La password deve avere almeno 6 caratteri.");
    if (nuova && password !== ripeti) return setErrore("Le due password non sono uguali.");
    setLavoro(true);
    try { leggi((await (nuova ? window.apex.accesso.crea(password) : window.apex.accesso.sblocca(password))) as Esito); }
    finally { setLavoro(false); }
  };

  return (
    <main className="porta" data-prova="porta">
      <form className="porta-scheda" onSubmit={(e) => void invia(e)}>
        <div className="porta-marchio">APEX CUT</div>
        <h1>{nuova ? "Scegli una password" : "Scrivi la password"}</h1>
        <p>{nuova
          ? "Te la chiedo ogni volta che apri Apex Cut. Senza, nessuno può usare la tua chiave di Claude o il tuo account Higgsfield da questo Mac."
          : "Apex Cut è bloccata. La chiave di Claude e Higgsfield restano chiusi finché non entri."}</p>
        <label>Password
          <input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={nuova ? "new-password" : "current-password"} data-prova="porta-password" />
        </label>
        {nuova && (
          <label>Ripeti la password
            <input type="password" value={ripeti} onChange={(e) => setRipeti(e.target.value)} autoComplete="new-password" data-prova="porta-ripeti" />
          </label>
        )}
        {errore && <div className="porta-errore" role="alert">{errore}</div>}
        <button className="tasto principale largo" type="submit" disabled={lavoro || !password} data-prova="porta-entra">{lavoro ? "Un attimo…" : nuova ? "Salva ed entra" : "Entra"}</button>
        {!nuova && <button className="porta-dimenticata" type="button" onClick={() => void window.apex.accesso.azzera().then((r) => leggi(r as Esito))}>Ho dimenticato la password</button>}
        {nuova && <small>Scrivila da qualche parte: se la dimentichi dovrai reinserire la chiave di Claude e ricollegare Higgsfield.</small>}
      </form>
    </main>
  );
}
