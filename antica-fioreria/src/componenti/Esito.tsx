"use client";

/* Conferma d'ordine. Per la carta chiede al server se il pagamento è andato a buon fine (la registrazione
   dell'ordine la fa solo l'avviso firmato del circuito di pagamento); per il contrassegno l'ordine è già registrato. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { euro } from "@/lib/testo";
import { evento } from "@/lib/traccia";
import { useNegozio, type Riga } from "./Negozio";

const CHIAVE_ORDINE = "afc-ordine-pending";
const CHIAVE_TRACCIATI = "afc-acquisti-tracciati";

interface Riepilogo { righe: Riga[]; totale: number; ritiro: boolean; metodo: string; coupon: string }
type Stato = { tipo: "attesa" } | { tipo: "fatto"; numero: string; totale: number | null } | { tipo: "sospeso" } | { tipo: "errore" };

export function Esito() {
  const { svuota, pronto } = useNegozio();
  const [stato, setStato] = useState<Stato>({ tipo: "attesa" });
  const [riepilogo, setRiepilogo] = useState<Riepilogo | null>(null);

  useEffect(() => {
    if (!pronto) return;
    const q = new URLSearchParams(location.search);
    const sessione = q.get("sessione") || q.get("session_id") || "";
    const ordine = (q.get("ordine") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
    let r: Riepilogo | null = null;
    try { r = JSON.parse(localStorage.getItem(CHIAVE_ORDINE) || "null"); } catch { /* niente */ }
    setRiepilogo(r);

    function chiudi(numero: string, totale: number | null) {
      setStato({ tipo: "fatto", numero, totale });
      try {
        const visti: string[] = JSON.parse(localStorage.getItem(CHIAVE_TRACCIATI) || "[]");
        if (!visti.includes(numero)) {
          evento("purchase", {
            transaction_id: numero, value: totale ?? r?.totale ?? 0, coupon: r?.coupon || undefined,
            items: (r?.righe || []).map((x) => ({ item_id: x.slug || x.extra || x.nome, item_name: x.nome, item_variant: x.taglia || undefined, price: x.prezzo, quantity: x.qty })),
          });
          localStorage.setItem(CHIAVE_TRACCIATI, JSON.stringify([...visti, numero].slice(-20)));
        }
      } catch { /* niente */ }
      if (r) svuota();
    }

    if (ordine && !sessione) { chiudi(ordine, r ? r.totale : null); return; }
    if (!sessione) { setStato({ tipo: "errore" }); return; }

    let tentativi = 0, fermo = false;
    async function controlla() {
      try {
        const risposta = await fetch(`/api/esito-pagamento?sessione=${encodeURIComponent(sessione)}`);
        const d = await risposta.json();
        if (fermo) return;
        if (risposta.ok && d.pagato) return chiudi(d.numeroOrdine, d.totaleCentesimi / 100);
        if (risposta.ok && d.inAttesa && ++tentativi < 8) { setTimeout(controlla, 2500); return; }
        setStato({ tipo: risposta.ok ? "sospeso" : "errore" });
      } catch { if (!fermo) setStato({ tipo: "errore" }); }
    }
    controlla();
    return () => { fermo = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pronto]);

  if (stato.tipo === "attesa") return <p className="testo" role="status" aria-busy="true">Controllo il pagamento.</p>;

  if (stato.tipo === "fatto") {
    const ritiro = !!riepilogo?.ritiro;
    return (
      <div className="esito">
        <h1 className="titolo-2">Ordine confermato</h1>
        <p className="dato">Numero d’ordine {stato.numero}</p>
        <p className="testo">
          {ritiro
            ? "La prepariamo in bottega e ti scriviamo appena è pronta per il ritiro in Via Emilio Faà di Bruno 6, Alessandria."
            : "La prepariamo in bottega e la spediamo con corriere assicurato: arriva in 48/72 ore lavorative."}{" "}
          Ti abbiamo mandato la conferma via email{riepilogo?.metodo === "contrassegno" ? ": paghi al corriere alla consegna." : "."}
        </p>
        {riepilogo && riepilogo.righe.length > 0 && (
          <ul className="righe righe--strette esito__righe">
            {riepilogo.righe.map((r) => (
              <li key={r.nome}><span>{r.qty > 1 ? `${r.qty} × ` : ""}{r.nome}</span><span className="prezzo">{euro(r.prezzo * r.qty)}</span></li>
            ))}
            {stato.totale !== null && <li className="esito__totale"><span>Totale</span><span className="prezzo">{euro(stato.totale)}</span></li>}
          </ul>
        )}
        <div className="esito__azioni">
          <Link className="pulsante pulsante--linea" href={`/traccia-ordine?numero=${encodeURIComponent(stato.numero)}`}>Segui il tuo ordine</Link>
          <Link className="collegamento" href="/composizioni">Torna alle composizioni</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="esito">
      <h1 className="titolo-2">{stato.tipo === "sospeso" ? "Il pagamento non risulta ancora completato" : "Non troviamo questo ordine"}</h1>
      <p className="testo">
        {stato.tipo === "sospeso"
          ? "Se hai appena pagato, la conferma arriva via email entro qualche minuto. Il carrello è ancora lì: puoi riprovare quando vuoi."
          : "Se hai pagato e non ricevi la conferma via email, scrivici su WhatsApp al 327 337 0547 con il tuo nome: controlliamo subito."}
      </p>
      <div className="esito__azioni">
        <Link className="pulsante pulsante--linea" href="/pagamento">Torna al pagamento</Link>
        <Link className="collegamento" href="/traccia-ordine">Segui un ordine</Link>
      </div>
    </div>
  );
}
