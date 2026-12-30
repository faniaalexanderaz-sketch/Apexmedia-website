"use client";

import { Check, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Finestra } from "@/components/ui/Finestra";
import { Punteggio } from "@/components/ui/Punteggio";
import { toast } from "@/components/ui/Toast";
import { getAgent, nomeCompleto, proposeMatches, type MatchContatto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { Immobile } from "@/lib/tipi";
import { useUI } from "@/lib/ui";
import { linkWa, testoProposta } from "@/lib/whatsapp";

/**
 * Un messaggio WhatsApp per ogni acquirente, scritto con il suo nome, la zona, il prezzo e il link
 * della scheda. Si apre uno alla volta (WhatsApp non permette invii di massa) e la riga si spunta.
 */
export function AvvisaWhatsApp({ aperta, onChiudi, immobile, lista }: { aperta: boolean; onChiudi: () => void; immobile: Immobile; lista: MatchContatto[] }) {
  const d = useDati()!;
  const agenteId = useUI((s) => s.agente)!;
  const agente = getAgent(d, agenteId);
  const [inviati, setInviati] = useState<string[]>([]);
  const chiudi = () => {
    if (inviati.length) toast(`${inviati.length === 1 ? "1 acquirente avvisato" : `${inviati.length} acquirenti avvisati`}: lo trovi nella loro timeline`);
    setInviati([]);
    onChiudi();
  };
  return (
    <Finestra aperta={aperta} onChiudi={chiudi} titolo={`Avvisa ${lista.length === 1 ? "1 acquirente" : `${lista.length} acquirenti`}`} sottotitolo={`${immobile.indirizzo} · un messaggio personalizzato per ciascuno`} larghezza={640}
      piede={<><span className="mr-auto text-sm text-carbone-2">{inviati.length} di {lista.length} aperti in WhatsApp</span><button className="btn btn-linea" onClick={chiudi}>Fatto</button></>}
    >
      <ul className="space-y-3">
        {lista.map(({ contatto: c, match }) => {
          const testo = testoProposta(c, immobile, agente);
          const fatto = inviati.includes(c.id);
          return (
            <li key={c.id} className={`rounded-[var(--radius-m)] border p-3 transition-colors ${fatto ? "border-ok/40 bg-ok-velo/40" : "border-linea bg-white"}`}>
              <div className="mb-2 flex items-center gap-3">
                <Punteggio valore={match.punteggio} size={34} />
                <p className="flex-1 font-semibold">{nomeCompleto(c)} <span className="num font-normal text-carbone-3">{c.telefono}</span></p>
                <a
                  href={linkWa(c.telefono, testo)}
                  target="_blank"
                  rel="noopener"
                  onClick={() => { if (!fatto) { setInviati((x) => [...x, c.id]); proposeMatches(immobile.id, [c.id], agenteId); } }}
                  className={`btn btn-s ${fatto ? "btn-linea" : "btn-azione"}`}
                >
                  {fatto ? <><Check size={15} /> Aperto</> : <><MessageCircle size={15} /> Apri WhatsApp</>}
                </a>
              </div>
              <p className="whitespace-pre-line rounded-[var(--radius-s)] bg-nebbia/70 px-3 py-2 text-[0.875rem] text-carbone-2">{testo}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-carbone-3">Demo: i numeri sono inventati, WhatsApp si apre con il testo pronto ma senza destinatario.</p>
    </Finestra>
  );
}
