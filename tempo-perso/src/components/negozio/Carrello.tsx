"use client";
import Link from "next/link";
import { carrello, euro, useCarrello } from "@/lib/carrello";
import "./cassa.css";

export function Carrello() {
  const righe = useCarrello();
  const totale = righe.reduce((s, r) => s + r.prezzo, 0);
  return (
    <main className="cassa avorio-page">
      <header className="k-testa">
        <p className="mono">Carrello · {righe.length} {righe.length === 1 ? "orologio" : "orologi"}</p>
        <h1 className="t-xl">{righe.length ? "Sul banco, pronti." : "Il banco è vuoto."}</h1>
      </header>
      {righe.length === 0 ? (
        <div className="k-vuoto">
          <p className="corpo">Cinque orologi, da 890 €. Oppure portaci il tuo: lo rimettiamo in marcia.</p>
          <div className="azioni-k">
            <Link href="/collezione" className="corona-btn nero"><span className="tacche" /> La collezione</Link>
            <Link href="/revisione" className="corona-btn vuoto"><span>Prenota una revisione</span></Link>
          </div>
        </div>
      ) : (
        <div className="k-griglia">
          <ol className="k-righe">
            {righe.map((r) => (
              <li key={r.id} className="k-riga">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/orologi/${r.slug}-fronte-xs.webp`} alt="" />
                <div>
                  <p className="t-m">{r.nome}</p>
                  <p className="mono">{r.coloreNome}</p>
                  <p className="mono k-grigio">{r.incisione ? `Inciso: “${r.incisione}”` : "Senza incisione"}</p>
                  <button className="mono filo k-togli" onClick={() => carrello.togli(r.id)}>Togli</button>
                </div>
                <p className="cifre k-prezzo">{euro(r.prezzo)}</p>
              </li>
            ))}
          </ol>
          <aside className="k-totale">
            <dl className="mono-m">
              <div><dt>Orologi</dt><dd className="cifre">{euro(totale)}</dd></div>
              <div><dt>Spedizione assicurata</dt><dd>gratis</dd></div>
              <div><dt>Incisioni</dt><dd>incluse</dd></div>
              <div className="k-tot"><dt>Totale, IVA inclusa</dt><dd className="cifre">{euro(totale)}</dd></div>
            </dl>
            <Link href="/cassa" className="corona-btn nero"><span className="tacche" /> Vai alla cassa</Link>
            <p className="mono k-grigio">Garanzia 3 anni · 14 giorni per il reso · Demo: nessun pagamento.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
