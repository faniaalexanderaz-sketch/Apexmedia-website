"use client";

/* Pagamento: dati di consegna, spedizione o ritiro in bottega, carta o contrassegno.
   Non serve registrarsi. I prezzi li ricalcola sempre il server: qui si mostra solo l'anteprima. */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { euro } from "@/lib/testo";
import { evento } from "@/lib/traccia";
import { MAX_BIGLIETTO, calcolaSpedizione, useNegozio, type Riga } from "./Negozio";

const CHIAVE_COUPON = "afc-coupon-attivo";
const CHIAVE_ORDINE = "afc-ordine-pending";

function articolo(r: Riga) {
  return { item_id: r.slug || r.extra || r.nome, item_name: r.nome, item_variant: r.taglia || undefined, price: r.prezzo, quantity: r.qty };
}

export function Pagamento({ coupon: codici, contrassegno, arrivo }: { coupon: Record<string, number>; contrassegno: number; arrivo: string }) {
  const c = useNegozio();
  const [ritiro, setRitiro] = useState(false);
  const [metodo, setMetodo] = useState<"carta" | "contrassegno">("carta");
  const [codice, setCodice] = useState("");
  const [iscrivimi, setIscrivimi] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    try { setCodice(localStorage.getItem(CHIAVE_COUPON) || ""); } catch { /* niente */ }
  }, []);
  useEffect(() => { if (ritiro) setMetodo("carta"); }, [ritiro]);

  const conti = useMemo(() => {
    const pct = codici[codice.trim().toUpperCase()] || 0;
    const sub = c.righe.reduce((s, r) => s + Math.round(r.prezzo * 100) * r.qty, 0);
    const merce = c.righe.reduce((s, r) => s + Math.round((r.prezzo * 100 * (100 - pct)) / 100) * r.qty, 0);
    const spedizione = metodo === "contrassegno" ? 0 : ritiro ? 0 : calcolaSpedizione(c.righe, merce / 100, c.regole.soglia) * 100;
    const supplemento = metodo === "contrassegno" ? contrassegno * 100 : 0;
    return { pct, sub, sconto: sub - merce, spedizione, supplemento, totale: merce + spedizione + supplemento };
  }, [c.righe, c.regole.soglia, codice, codici, metodo, ritiro, contrassegno]);

  useEffect(() => {
    if (c.pronto && c.righe.length) evento("begin_checkout", { value: conti.totale / 100, items: c.righe.map(articolo) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.pronto]);

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (invio) return;
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) || "").trim();
    const corpo = {
      items: c.righe.map((r) => (r.extra ? { extra: r.extra, qty: 1 } : { slug: r.slug, taglia: r.taglia || "U", nome: r.nome, qty: r.qty })),
      coupon: conti.pct ? codice.trim().toUpperCase() : "",
      email: v("email"),
      ritiro,
      iscrivimi,
      consegna: { nome: v("nome"), telefono: v("telefono"), via: v("via"), cap: v("cap"), citta: v("citta"), giorno: "", messaggio: c.biglietto },
    };
    setInvio(true); setErrore("");
    try {
      localStorage.setItem(CHIAVE_COUPON, corpo.coupon);
      localStorage.setItem(CHIAVE_ORDINE, JSON.stringify({ righe: c.righe, totale: conti.totale / 100, ritiro, metodo, coupon: corpo.coupon }));
    } catch { /* niente */ }
    evento(metodo === "carta" ? "add_payment_info" : "add_shipping_info", { value: conti.totale / 100, items: c.righe.map(articolo) });
    try {
      const r = await fetch(metodo === "carta" ? "/api/create-checkout-session" : "/api/ordine-contrassegno", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo),
      });
      const dati = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (dati.codice === "coupon-iscrizione") throw new Error("Il codice BENVENUTO10 è riservato a chi è iscritto alla newsletter: metti la spunta su «Iscrivimi alla newsletter» qui sotto e riprova.");
        if (dati.codice === "anteprima") throw new Error(dati.error);
        if (r.status === 503) throw new Error("In questo momento il pagamento online non è attivo. Scrivici su WhatsApp al 327 337 0547: completiamo l’ordine insieme.");
        throw new Error(dati.error || "Non siamo riusciti a registrare l’ordine. Riprova tra un momento.");
      }
      if (metodo === "carta") { window.location.href = dati.url; return; }
      window.location.href = `/ordine-completato?ordine=${encodeURIComponent(dati.numeroOrdine)}`;
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Non siamo riusciti a registrare l’ordine. Riprova tra un momento.");
      setInvio(false);
    }
  }

  if (!c.pronto) return <p className="testo" aria-busy="true">Carico il carrello.</p>;
  if (c.righe.length === 0) {
    return (
      <div className="vuoto">
        <p className="testo">Il carrello è vuoto: scegli una composizione per continuare.</p>
        <Link className="pulsante pulsante--linea" href="/composizioni">Vedi le composizioni</Link>
      </div>
    );
  }

  return (
    <form className="pagamento" onSubmit={invia}>
      <div className="pagamento__dati">
        <fieldset className="gruppo">
          <legend className="nome">1. Dove mandiamo la conferma</legend>
          <div className="campo">
            <label htmlFor="pg-email">Email</label>
            <input id="pg-email" name="email" type="email" autoComplete="email" required />
            <p className="campo__aiuto">Ti arriva la conferma con il numero d’ordine. Non serve creare un account.</p>
          </div>
        </fieldset>

        <fieldset className="gruppo">
          <legend className="nome">2. Consegna</legend>
          <div className="scelte">
            <label className="scelta">
              <input type="radio" name="modo" checked={!ritiro} onChange={() => setRitiro(false)} />
              <span className="scelta__corpo"><strong>Spedizione assicurata</strong><span>In tutta Italia in 48/72 ore lavorative. {arrivo}</span></span>
            </label>
            <label className="scelta">
              <input type="radio" name="modo" checked={ritiro} onChange={() => setRitiro(true)} />
              <span className="scelta__corpo"><strong>Ritiro in bottega, gratuito</strong><span>Via Emilio Faà di Bruno 6, Alessandria. Ti scriviamo quando è pronta.</span></span>
            </label>
          </div>
          <div className="modulo__due">
            <div className="campo">
              <label htmlFor="pg-nome">{ritiro ? "Nome e cognome di chi ritira" : "Nome e cognome di chi riceve"}</label>
              <input id="pg-nome" name="nome" type="text" autoComplete="name" required minLength={3} />
            </div>
            <div className="campo">
              <label htmlFor="pg-telefono">Telefono</label>
              <input id="pg-telefono" name="telefono" type="tel" autoComplete="tel" required inputMode="tel" />
              <p className="campo__aiuto">{ritiro ? "Per avvisarti quando è pronta." : "Serve al corriere per la consegna."}</p>
            </div>
          </div>
          {!ritiro && (
            <>
              <div className="campo">
                <label htmlFor="pg-via">Via e numero civico</label>
                <input id="pg-via" name="via" type="text" autoComplete="street-address" required minLength={5} />
              </div>
              <div className="modulo__due modulo__due--stretta">
                <div className="campo">
                  <label htmlFor="pg-cap">CAP</label>
                  <input id="pg-cap" name="cap" type="text" autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} />
                </div>
                <div className="campo">
                  <label htmlFor="pg-citta">Città</label>
                  <input id="pg-citta" name="citta" type="text" autoComplete="address-level2" required />
                </div>
              </div>
            </>
          )}
        </fieldset>

        <fieldset className="gruppo">
          <legend className="nome">3. Biglietto scritto a mano, in omaggio</legend>
          <div className="campo">
            <label htmlFor="pg-biglietto">Il testo del biglietto (facoltativo)</label>
            <textarea id="pg-biglietto" rows={3} maxLength={MAX_BIGLIETTO} value={c.biglietto} onChange={(e) => c.scriviBiglietto(e.target.value)} aria-describedby="pg-biglietto-conta" />
            <p className="campo__aiuto" id="pg-biglietto-conta">{c.biglietto.length} / {MAX_BIGLIETTO} caratteri. Lo ricopiamo a penna e lo mettiamo nella confezione.</p>
          </div>
        </fieldset>

        <fieldset className="gruppo">
          <legend className="nome">4. Come paghi</legend>
          <div className="scelte">
            <label className="scelta">
              <input type="radio" name="metodo" checked={metodo === "carta"} onChange={() => setMetodo("carta")} />
              <span className="scelta__corpo"><strong>Carta, Apple Pay o Google Pay</strong><span>Paghi su una pagina protetta. Non conserviamo i dati della carta.</span></span>
            </label>
            <label className={"scelta" + (ritiro ? " scelta--spenta" : "")}>
              <input type="radio" name="metodo" checked={metodo === "contrassegno"} onChange={() => setMetodo("contrassegno")} disabled={ritiro} />
              <span className="scelta__corpo"><strong>Contrassegno: paghi al corriere</strong><span>{euro(contrassegno)} in più, spedizione compresa.{ritiro ? " Non disponibile con il ritiro in bottega." : ""}</span></span>
            </label>
          </div>
        </fieldset>
      </div>

      <aside className="pagamento__riepilogo" aria-label="Riepilogo dell’ordine">
        <h2 className="nome">Il tuo ordine</h2>
        <ul className="righe righe--strette">
          {c.righe.map((r) => (
            <li key={(r.slug || r.extra || r.nome) + (r.taglia || "")}>
              <span>{r.qty > 1 ? `${r.qty} × ` : ""}{r.nome}</span>
              <span className="prezzo">{euro(r.prezzo * r.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="campo">
          <label htmlFor="pg-codice">Codice sconto</label>
          <input id="pg-codice" type="text" value={codice} onChange={(e) => setCodice(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          {codice.trim() !== "" && !conti.pct && <p className="campo__aiuto">Questo codice non è valido.</p>}
          {conti.pct > 0 && <p className="campo__aiuto">Sconto del {conti.pct}% sul primo ordine, per chi è iscritto alla newsletter.</p>}
        </div>
        <label className="spunta">
          <input type="checkbox" checked={iscrivimi} onChange={(e) => setIscrivimi(e.target.checked)} />
          <span>Iscrivimi alla newsletter della bottega</span>
        </label>

        <dl className="conti">
          <div><dt>Subtotale</dt><dd className="prezzo">{euro(conti.sub / 100)}</dd></div>
          {conti.sconto > 0 && <div><dt>Sconto {conti.pct}%</dt><dd className="prezzo">−{euro(conti.sconto / 100)}</dd></div>}
          {metodo === "contrassegno"
            ? <div><dt>Contrassegno, spedizione compresa</dt><dd className="prezzo">{euro(conti.supplemento / 100)}</dd></div>
            : <div><dt>{ritiro ? "Ritiro in bottega" : "Spedizione assicurata"}</dt><dd className="prezzo">{conti.spedizione === 0 ? "Gratuita" : euro(conti.spedizione / 100)}</dd></div>}
          <div className="conti__totale"><dt>Totale</dt><dd className="prezzo">{euro(conti.totale / 100)}</dd></div>
        </dl>

        {errore && <p className="errore" role="alert">{errore}</p>}
        <button className="pulsante pulsante--acquisto pulsante--pieno" type="submit" disabled={invio}>
          {invio ? "Un momento" : metodo === "carta" ? `Paga ${euro(conti.totale / 100)}` : "Conferma l’ordine"}
        </button>
        <p className="pagamento__nota">Confermando accetti le <Link href="/termini">condizioni di vendita</Link> e l’<Link href="/privacy">informativa sulla privacy</Link>. Reso gratuito entro 14 giorni.</p>
      </aside>
    </form>
  );
}
