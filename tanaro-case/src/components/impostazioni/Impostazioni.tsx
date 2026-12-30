"use client";

import { LogOut, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AvatarAgente } from "@/components/ui/Avatar";
import { Conferma } from "@/components/ui/Finestra";
import { toast, toastAnnulla } from "@/components/ui/Toast";
import { euro } from "@/lib/formato";
import { provvigione } from "@/lib/provvigioni";
import { getContacts, getDeals, isBuyer, resetDemo, updateSettings } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { FONTI, type Fonte, type Impostazioni as Imp } from "@/lib/tipi";
import { useUI } from "@/lib/ui";

function Numero({ label, aiuto, valore, onCambia, min, max, passo = 0.5, unita }: { label: string; aiuto?: string; valore: number; onCambia: (n: number) => void; min: number; max: number; passo?: number; unita: string }) {
  const [testo, setTesto] = useState(String(valore).replace(".", ","));
  const id = label.replace(/\W/g, "");
  return (
    <div className="flex items-center justify-between gap-4 border-b border-linea py-3 last:border-0">
      <div>
        <label htmlFor={id} className="font-semibold">{label}</label>
        {aiuto && <p className="text-sm text-carbone-3">{aiuto}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <input
          id={id}
          className="campo num w-20 text-right"
          inputMode="decimal"
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          onBlur={() => {
            const n = Number(testo.replace(",", "."));
            if (!Number.isFinite(n) || n < min || n > max) { setTesto(String(valore).replace(".", ",")); toast(`Inserisci un valore tra ${min} e ${max}`, "errore"); return; }
            const arrot = Math.round(n / passo) * passo;
            setTesto(String(arrot).replace(".", ","));
            if (arrot !== valore) { onCambia(arrot); toastAnnulla(`${label}: ${String(arrot).replace(".", ",")} ${unita}`); }
          }}
        />
        <span className="w-16 text-sm text-carbone-2">{unita}</span>
      </div>
    </div>
  );
}

export function Impostazioni() {
  const d = useDati()!;
  const io = useUI((s) => s.agente);
  const esci = useUI((s) => s.esci);
  const router = useRouter();
  const [reset, setReset] = useState(false);
  const imp = d.impostazioni;
  const set = (p: Partial<Imp>) => updateSettings(p);
  const esempio = 165000;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <h1 className="titolo-pagina">Impostazioni</h1>
      <p className="mt-1 text-carbone-2">Valgono per tutta l&apos;agenzia. Ogni modifica si può annullare dal messaggio in basso.</p>

      <section className="pannello mt-8 p-5" aria-labelledby="t-agenti">
        <h2 id="t-agenti" className="display text-xl">Agenti</h2>
        <ul className="mt-3 divide-y divide-linea">
          {d.agenti.map((a) => {
            const contatti = getContacts(d).filter((c) => c.agenteId === a.id && isBuyer(c)).length;
            const tratt = getDeals(d).filter((t) => t.agenteId === a.id && !["rogito", "persa"].includes(t.fase)).length;
            return (
              <li key={a.id} className="flex items-center gap-3 py-3">
                <AvatarAgente agente={a} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.nome} {a.cognome}{a.id === io && <span className="chip chip-cobalto ml-2">tu</span>}</p>
                  <p className="text-sm text-carbone-2">{a.ruolo} · <span className="num">{a.telefono}</span></p>
                </div>
                <p className="hidden text-right text-sm text-carbone-2 sm:block"><span className="num">{contatti}</span> acquirenti · <span className="num">{tratt}</span> trattative</p>
                <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: a.colore }} title="Colore in agenda e grafici" aria-hidden />
              </li>
            );
          })}
        </ul>
        <button className="btn btn-linea mt-3" onClick={() => { esci(); router.push("/"); }}><LogOut size={16} /> Cambia agente</button>
      </section>

      <section className="pannello mt-6 p-5" aria-labelledby="t-provv">
        <h2 id="t-provv" className="display text-xl">Provvigioni</h2>
        <div className="mt-2">
          <Numero label="Lato acquirente" aiuto="Percentuale sul prezzo di vendita" valore={imp.provvigioneAcquirente} min={0} max={6} unita="% + IVA" onCambia={(n) => set({ provvigioneAcquirente: n })} />
          <Numero label="Lato venditore" aiuto="Percentuale sul prezzo di vendita" valore={imp.provvigioneVenditore} min={0} max={6} unita="% + IVA" onCambia={(n) => set({ provvigioneVenditore: n })} />
          <Numero label="Affitti" aiuto="Mensilità di canone per parte" valore={imp.mensilitaAffitto} min={0} max={3} unita="mensilità" onCambia={(n) => set({ mensilitaAffitto: n })} />
          <Numero label="IVA" valore={imp.iva} min={0} max={30} passo={1} unita="%" onCambia={(n) => set({ iva: n })} />
        </div>
        <p className="mt-3 rounded-[var(--radius-s)] bg-nebbia px-3 py-2 text-sm text-carbone-2">
          Esempio: su una vendita da <span className="num">{euro(esempio)}</span> l&apos;agenzia incassa <span className="num font-semibold text-carbone">{euro(provvigione(esempio, "vendita", imp))}</span> + IVA tra acquirente e venditore.
        </p>
      </section>

      <section className="pannello mt-6 p-5" aria-labelledby="t-pipe">
        <h2 id="t-pipe" className="display text-xl">Pipeline</h2>
        <Numero label="Trattativa ferma dopo" aiuto="Oltre questa soglia la card si colora d'ambra, al doppio di rosso" valore={imp.giorniFermaColonna} min={3} max={60} passo={1} unita="giorni" onCambia={(n) => set({ giorniFermaColonna: n })} />
      </section>

      <section className="pannello mt-6 p-5" aria-labelledby="t-fonti">
        <h2 id="t-fonti" className="display text-xl">Fonti dei contatti</h2>
        <p className="mt-1 text-sm text-carbone-2">Le fonti spente non compaiono quando inserisci un contatto nuovo. I contatti già registrati restano.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {FONTI.map((f: Fonte) => {
            const attiva = imp.fontiAttive.includes(f);
            const n = d.contatti.filter((c) => c.fonte === f).length;
            return (
              <li key={f}>
                <label className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-s)] border border-linea px-3 py-2.5 hover:border-linea-forte">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--color-cobalto)]" checked={attiva} onChange={() => {
                    if (attiva && imp.fontiAttive.length === 1) { toast("Serve almeno una fonte attiva", "errore"); return; }
                    set({ fontiAttive: attiva ? imp.fontiAttive.filter((x) => x !== f) : [...imp.fontiAttive, f] });
                    toastAnnulla(`${f} ${attiva ? "spenta" : "attivata"}`);
                  }} />
                  <span className="flex-1 font-semibold">{f}</span>
                  <span className="num text-sm text-carbone-3">{n} contatti</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-6 rounded-[var(--radius-m)] border border-no/40 p-5" aria-labelledby="t-reset">
        <h2 id="t-reset" className="display text-xl">Reset demo</h2>
        <p className="mt-1 text-sm text-carbone-2">Cancella tutto quello che hai fatto in questo browser e ricarica i dati di partenza: 40 immobili, 120 contatti, 30 trattative.</p>
        <button className="btn btn-pericolo mt-3" onClick={() => setReset(true)}><RotateCcw size={16} /> Ripristina i dati di partenza</button>
      </section>

      <Conferma
        aperta={reset}
        onChiudi={() => setReset(false)}
        titolo="Ripristinare i dati di partenza?"
        testo="Contatti, immobili, visite e trattative tornano come all'inizio. Le modifiche fatte in questo browser andranno perse."
        azione="Ripristina"
        onConferma={() => { resetDemo(); setReset(false); toast("Dati di partenza ripristinati", "info"); router.push("/oggi"); }}
      />
    </div>
  );
}
