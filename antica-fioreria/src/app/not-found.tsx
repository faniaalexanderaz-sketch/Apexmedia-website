import Link from "next/link";

export default function NonTrovata() {
  return (
    <div className="contenitore pagina pagina--stretta">
      <div className="esito">
        <h1 className="titolo-2">Questa pagina non c’è più</h1>
        <p className="testo">Può darsi che l’indirizzo sia cambiato. Le composizioni sono tutte qui.</p>
        <div className="esito__azioni">
          <Link className="pulsante pulsante--linea" href="/composizioni">Vedi tutte le composizioni</Link>
          <Link className="collegamento" href="/cerca">Cerca una composizione</Link>
        </div>
      </div>
    </div>
  );
}
