"use client";

/* Modulo «su misura»: compone un messaggio e apre WhatsApp, l'unico contatto diretto del sito.
   Senza JavaScript il modulo manda comunque a WhatsApp il testo scritto nel campo libero. */
import { BOTTEGA } from "@/lib/bottega";
import { evento } from "@/lib/traccia";

const OCCASIONI = ["Un regalo", "Un anniversario", "Un matrimonio o una cerimonia", "La casa", "Un negozio o uno studio", "Altro"];
const SPESA = ["Fino a 60 €", "Da 60 a 100 €", "Da 100 a 200 €", "Oltre 200 €", "Non lo so ancora"];

export function SuMisura({ id = "su-misura" }: { id?: string }) {
  function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) || "").trim();
    const righe = [
      "Buongiorno, vorrei una composizione su misura.",
      v("occasione") && `Occasione: ${v("occasione")}`,
      v("colori") && `Colori e fiori: ${v("colori")}`,
      v("spesa") && `Spesa: ${v("spesa")}`,
      v("quando") && `Mi serve per: ${v("quando")}`,
      v("text") && v("text"),
      v("nome") && `Mi chiamo ${v("nome")}.`,
    ].filter(Boolean);
    evento("generate_lead");
    window.open(`https://wa.me/${BOTTEGA.whatsapp}?text=${encodeURIComponent(righe.join("\n"))}`, "_blank", "noopener");
  }

  return (
    <form className="modulo" action={`https://wa.me/${BOTTEGA.whatsapp}`} method="get" target="_blank" onSubmit={invia}>
      <div className="modulo__due">
        <div className="campo">
          <label htmlFor={`${id}-occasione`}>Per che occasione</label>
          <select id={`${id}-occasione`} name="occasione" defaultValue="">
            <option value="" disabled>Scegli</option>
            {OCCASIONI.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="campo">
          <label htmlFor={`${id}-spesa`}>Quanto vuoi spendere</label>
          <select id={`${id}-spesa`} name="spesa" defaultValue="">
            <option value="" disabled>Scegli</option>
            {SPESA.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <div className="campo">
        <label htmlFor={`${id}-colori`}>Colori e fiori che ti piacciono</label>
        <input id={`${id}-colori`} name="colori" type="text" placeholder="Per esempio: rose antiche, toni del rosa e del verde" />
      </div>
      <div className="modulo__due">
        <div className="campo">
          <label htmlFor={`${id}-quando`}>Per quando ti serve</label>
          <input id={`${id}-quando`} name="quando" type="text" placeholder="Per esempio: fine gennaio" />
        </div>
        <div className="campo">
          <label htmlFor={`${id}-nome`}>Il tuo nome</label>
          <input id={`${id}-nome`} name="nome" type="text" autoComplete="given-name" />
        </div>
      </div>
      <div className="campo">
        <label htmlFor={`${id}-testo`}>Dove andrà e cosa hai in mente</label>
        <textarea id={`${id}-testo`} name="text" rows={3} placeholder="Per esempio: per l’ingresso, su una consolle larga 80 cm" />
      </div>
      <button className="pulsante pulsante--acquisto-notte" type="submit">Chiedi una composizione su misura</button>
      <p className="modulo__nota">Si apre WhatsApp con il messaggio già scritto: ti rispondiamo dalla bottega, negli orari di apertura.</p>
    </form>
  );
}
