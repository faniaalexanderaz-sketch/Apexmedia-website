"use client";

import { CalendarPlus, MessageCircle, X } from "lucide-react";
import { useMemo, useState } from "react";
import { NuovaVisita } from "@/components/agenda/NuovaVisita";
import { Divisore } from "@/components/ui/Divisore";
import { Finestra } from "@/components/ui/Finestra";
import { Motivi } from "@/components/ui/Motivi";
import { Planimetria } from "@/components/ui/Planimetria";
import { Punteggio } from "@/components/ui/Punteggio";
import { Segmenti } from "@/components/ui/Segmenti";
import { toastAnnulla } from "@/components/ui/Toast";
import { euro, mq, numero, prezzoImmobile } from "@/lib/formato";
import { SOGLIA_FORTE } from "@/lib/match";
import { discardMatch, getAgent, nomeCompleto, pendingMatches, proposeMatches, type MatchContatto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { Immobile } from "@/lib/tipi";
import { apriContatto, apriImmobile, useUI } from "@/lib/ui";
import { linkWa, testoProposta } from "@/lib/whatsapp";
import { AvvisaWhatsApp } from "./Avvisa";
import { MiniaturaImmobile } from "./ListaMatch";

const MOTIVI_SCARTO = ["Ha già visto un immobile simile", "Non gli piace la via", "Ha comprato da poco", "Budget reale più basso", "Altro"];

function Dettaglio({ immobile: i, lista }: { immobile: Immobile; lista: MatchContatto[] }) {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const [tutti, setTutti] = useState(false);
  const [visita, setVisita] = useState<string | null>(null);
  const [scarta, setScarta] = useState<{ id: string; motivo: string } | null>(null);
  const a = getAgent(d, io);
  return (
    <div className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-4">
        <button onClick={() => apriImmobile(i.id)} className="shrink-0"><MiniaturaImmobile i={i} className="h-20 w-28" /></button>
        <div className="min-w-0 flex-1">
          <button onClick={() => apriImmobile(i.id)} className="indirizzo text-left text-[1.4rem] leading-tight hover:text-petrolio">{i.indirizzo}</button>
          <p className="quartiere text-carbone-2">{i.zona}</p>
          <p className="num mt-0.5 text-sm text-carbone-2">{prezzoImmobile(i.prezzo, i.contratto)} · {mq(i.mq)} · {i.locali} locali · {getAgent(d, i.agenteId).nome}</p>
        </div>
        <button className="btn btn-azione" onClick={() => setTutti(true)}><MessageCircle size={16} /> Proponi a {lista.length === 1 ? "1" : `tutti e ${lista.length}`}</button>
      </div>
      <ul className="mt-5 space-y-2.5">
        {lista.map(({ contatto: c, match }) => (
          <li key={c.id} className="rounded-[var(--radius-m)] border border-linea bg-white p-3">
            <div className="flex flex-wrap items-start gap-3">
              <Punteggio valore={match.punteggio} size={46} />
              <div className="min-w-0 flex-1">
                <button onClick={() => apriContatto(c.id)} className="font-semibold hover:text-petrolio">{nomeCompleto(c)}</button>
                <p className="num text-sm text-carbone-3">Cerca {c.criteri!.zone.join(", ")} · fino a {c.criteri!.contratto === "affitto" ? `${numero(c.criteri!.budgetMax)} €/mese` : euro(c.criteri!.budgetMax)} · {c.fonte}</p>
                <div className="mt-2"><Motivi motivi={match.motivi} compatto /></div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-linea pt-2.5">
              <a className="btn btn-linea btn-s" href={linkWa(c.telefono, testoProposta(c, i, a))} target="_blank" rel="noopener" onClick={() => { proposeMatches(i.id, [c.id], io); toastAnnulla(`Proposto a ${c.nome} su WhatsApp`); }}><MessageCircle size={14} /> Proponi su WhatsApp</a>
              <button className="btn btn-linea btn-s" onClick={() => setVisita(c.id)}><CalendarPlus size={14} /> Fissa visita</button>
              <button className="btn btn-vuoto btn-s ml-auto" onClick={() => setScarta({ id: c.id, motivo: MOTIVI_SCARTO[0] })}><X size={14} /> Scarta</button>
            </div>
          </li>
        ))}
      </ul>
      <AvvisaWhatsApp aperta={tutti} onChiudi={() => setTutti(false)} immobile={i} lista={lista} />
      <NuovaVisita aperta={!!visita} onChiudi={() => { if (visita) proposeMatches(i.id, [visita], io); setVisita(null); }} immobileId={i.id} contattoId={visita ?? undefined} />
      <Finestra aperta={!!scarta} onChiudi={() => setScarta(null)} titolo="Perché lo scarti?" sottotitolo="Il match non comparirà più qui. Resta visibile nella scheda dell'immobile." larghezza={440}
        piede={<><button className="btn btn-linea" onClick={() => setScarta(null)}>Annulla</button><button className="btn btn-pieno" onClick={() => { discardMatch(i.id, scarta!.id, scarta!.motivo); toastAnnulla("Match scartato"); setScarta(null); }}>Scarta match</button></>}
      >
        <div className="grid gap-1.5">
          {MOTIVI_SCARTO.map((m) => (
            <label key={m} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-s)] border px-3 ${scarta?.motivo === m ? "border-petrolio bg-petrolio-velo" : "border-linea bg-white"}`}>
              <input type="radio" name="scarto" checked={scarta?.motivo === m} onChange={() => setScarta((s) => s && { ...s, motivo: m })} className="accent-[var(--color-petrolio)]" data-autofocus={m === MOTIVI_SCARTO[0] ? true : undefined} /> {m}
            </label>
          ))}
        </div>
      </Finestra>
    </div>
  );
}

export function Match() {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const [ambito, setAmbito] = useState<"miei" | "tutti">("miei");
  const gruppi = useMemo(() => pendingMatches(d, ambito === "miei" ? io : undefined), [d, ambito, io]);
  const [scelto, setScelto] = useState<string | null>(null);
  const attivo = gruppi.find((g) => g.immobile.id === scelto) ?? gruppi[0];
  const totale = gruppi.reduce((s, g) => s + g.match.length, 0);

  const elenco = (
    <ul className="space-y-1.5 p-2" aria-label="Immobili con match da proporre">
      {gruppi.map((g) => {
        const sel = g.immobile.id === attivo?.immobile.id;
        return (
          <li key={g.immobile.id}>
            <button onClick={() => setScelto(g.immobile.id)} aria-current={sel ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-[var(--radius-s)] p-2 text-left transition-colors ${sel ? "bg-petrolio-velo ring-1 ring-petrolio/40" : "hover:bg-pietra/60"}`}>
              <MiniaturaImmobile i={g.immobile} className="h-12 w-16 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="indirizzo block truncate">{g.immobile.indirizzo}</span>
                <span className="num block truncate text-sm text-carbone-2"><span className="quartiere">{g.immobile.zona}</span> · {prezzoImmobile(g.immobile.prezzo, g.immobile.contratto)}</span>
              </span>
              <span className="num grid h-8 min-w-8 place-items-center rounded-full bg-carbone px-2 text-sm font-semibold text-carta" aria-label={`${g.match.length} acquirenti`}>{g.match.length}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex h-[calc(100dvh-57px-76px-env(safe-area-inset-bottom))] flex-col md:h-dvh">
      <div className="px-4 pb-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="titolo-pagina">Match da proporre</h1>
            <p className="mt-1 text-carbone-2"><span className="num">{totale}</span> {totale === 1 ? "acquirente" : "acquirenti"} sopra il {SOGLIA_FORTE}% non ancora contattati, su <span className="num">{gruppi.length}</span> {gruppi.length === 1 ? "immobile" : "immobili"}.</p>
          </div>
          <Segmenti etichetta="Immobili" valore={ambito} onCambia={(v) => { setAmbito(v); setScelto(null); }} opzioni={[{ valore: "miei", label: "I miei immobili" }, { valore: "tutti", label: "Tutta l'agenzia" }]} />
        </div>
      </div>
      {!gruppi.length ? (
        <div className="mx-4 grid flex-1 place-items-center rounded-[var(--radius-m)] border border-dashed border-linea-forte p-8 text-center sm:mx-6 lg:mx-8">
          <div>
            <Planimetria seme="vuoto-match" locali={3} mq={80} etichette={false} animata className="mx-auto w-32 opacity-70" />
            <p className="mt-3 font-semibold">Tutti i match forti sono già stati proposti.</p>
            <p className="mt-1 text-sm text-carbone-2">Nuovi acquirenti o un ribasso di prezzo li fanno ricomparire qui.</p>
          </div>
        </div>
      ) : (
        <div className="mx-4 mb-4 min-h-0 flex-1 overflow-hidden rounded-[var(--radius-m)] border border-linea bg-carta sm:mx-6 lg:mx-8">
          <div className="hidden h-full md:block">
            <Divisore etichetta="Ridimensiona elenco e dettaglio" iniziale={0.34} min={0.24} max={0.5}
              sinistra={<div className="scroll-sottile h-full overflow-y-auto border-r border-linea">{elenco}</div>}
              destra={<div className="scroll-sottile h-full overflow-y-auto">{attivo && <Dettaglio key={attivo.immobile.id} immobile={attivo.immobile} lista={attivo.match} />}</div>}
            />
          </div>
          <div className="scroll-sottile h-full overflow-y-auto md:hidden">
            {elenco}
            {attivo && <div className="border-t border-linea"><Dettaglio key={attivo.immobile.id} immobile={attivo.immobile} lista={attivo.match} /></div>}
          </div>
        </div>
      )}
    </div>
  );
}
