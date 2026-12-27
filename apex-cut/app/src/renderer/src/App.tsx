import { useEffect } from "react";
import { Editor } from "./Editor";
import { Impostazioni } from "./Impostazioni";
import { Inizio } from "./Inizio";
import { chiudiAvviso, useStato } from "./stato";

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

export function App() {
  const aperto = useStato((s) => s.progetto !== null);
  return (
    <>
      {aperto ? <Editor /> : <Inizio />}
      <Impostazioni />
      <Avviso />
    </>
  );
}
