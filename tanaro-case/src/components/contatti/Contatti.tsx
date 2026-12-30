"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { Bookmark, ListFilter, Plus, Search, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { AvatarAgente, AvatarContatto } from "@/components/ui/Avatar";
import { Conferma, Finestra } from "@/components/ui/Finestra";
import { toastAnnulla } from "@/components/ui/Toast";
import { oggi, relativo } from "@/lib/date";
import { euroCorto, numero } from "@/lib/formato";
import { assignContacts, deleteContacts, deleteFilter, getAgent, nomeCompleto, saveFilter, setContactsStatus } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { FONTI, type FiltroSalvato, type IdAgente, type StatoContatto } from "@/lib/tipi";
import { apriContatto, useUI } from "@/lib/ui";
import { STATO_CHIP, STATO_NOME, TIPO_NOME } from "./etichette";

type Filtro = Omit<FiltroSalvato, "id" | "nome">;
const BASE: Filtro = { tipo: "tutti", agente: "tutti", fonte: "tutte", stato: "tutti", budgetMin: 0, budgetMax: 0 };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function Contatti() {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const nuovo = () => useUI.getState().set({ nuovoContatto: true });
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filtro>(BASE);
  const [filtroAttivo, setFiltroAttivo] = useState<string | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [elimina, setElimina] = useState(false);
  const [salva, setSalva] = useState<string | null>(null);
  const [mostraFiltri, setMostraFiltri] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const lista = useMemo(() => {
    const parole = norm(q.trim()).split(/\s+/).filter(Boolean);
    return d.contatti
      .filter((c) => {
        if (f.tipo !== "tutti" && c.tipo !== f.tipo) return false;
        if (f.agente !== "tutti" && c.agenteId !== f.agente) return false;
        if (f.fonte !== "tutte" && c.fonte !== f.fonte) return false;
        if (f.stato !== "tutti" && c.stato !== f.stato) return false;
        if (f.budgetMin && (!c.criteri || c.criteri.budgetMax < f.budgetMin)) return false;
        if (f.budgetMax && (!c.criteri || c.criteri.budgetMax > f.budgetMax)) return false;
        if (!parole.length) return true;
        const testo = norm(`${c.nome} ${c.cognome} ${c.telefono} ${c.email} ${c.note} ${c.criteri?.zone.join(" ") ?? ""}`);
        return parole.every((p) => testo.includes(p));
      })
      .sort((a, b) => (a.creatoIl < b.creatoIl ? 1 : -1));
  }, [d.contatti, q, f]);

  const v = useVirtualizer({ count: lista.length, getScrollElement: () => scroller.current, estimateSize: () => 68, overscan: 8 });
  const filtriAttivi = Object.entries(f).filter(([k, val]) => val !== BASE[k as keyof Filtro]).length;
  const tuttiSelezionati = lista.length > 0 && lista.every((c) => sel.has(c.id));
  const ids = [...sel];
  const applica = (x: FiltroSalvato) => { setFiltroAttivo(x.id); setF({ tipo: x.tipo, agente: x.agente, fonte: x.fonte, stato: x.stato, budgetMin: x.budgetMin, budgetMax: x.budgetMax }); };
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const Selettori = (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      <select aria-label="Tipo" className="campo w-auto" value={f.tipo} onChange={(e) => { setF({ ...f, tipo: e.target.value as Filtro["tipo"] }); setFiltroAttivo(null); }}>
        <option value="tutti">Tutti i tipi</option>{Object.entries(TIPO_NOME).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      <select aria-label="Agente" className="campo w-auto" value={f.agente} onChange={(e) => { setF({ ...f, agente: e.target.value as Filtro["agente"] }); setFiltroAttivo(null); }}>
        <option value="tutti">Tutti gli agenti</option>{d.agenti.map((a) => <option key={a.id} value={a.id}>{a.nome}{a.id === io ? " (tu)" : ""}</option>)}
      </select>
      <select aria-label="Fonte" className="campo w-auto" value={f.fonte} onChange={(e) => { setF({ ...f, fonte: e.target.value as Filtro["fonte"] }); setFiltroAttivo(null); }}>
        <option value="tutte">Tutte le fonti</option>{FONTI.map((x) => <option key={x}>{x}</option>)}
      </select>
      <select aria-label="Stato" className="campo w-auto" value={f.stato} onChange={(e) => { setF({ ...f, stato: e.target.value as Filtro["stato"] }); setFiltroAttivo(null); }}>
        <option value="tutti">Tutti gli stati</option>{Object.entries(STATO_NOME).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      <select aria-label="Budget" className="campo w-auto" value={`${f.budgetMin}-${f.budgetMax}`} onChange={(e) => { const [a, b] = e.target.value.split("-").map(Number); setF({ ...f, budgetMin: a, budgetMax: b }); setFiltroAttivo(null); }}>
        <option value="0-0">Qualsiasi budget</option>
        <option value="0-120000">Fino a 120k €</option>
        <option value="120000-180000">120–180k €</option>
        <option value="150000-0">Oltre 150k €</option>
        <option value="180000-0">Oltre 180k €</option>
        <option value={`${f.budgetMin}-${f.budgetMax}`} hidden>{f.budgetMin ? `Da ${euroCorto(f.budgetMin)}` : ""}{f.budgetMax ? ` a ${euroCorto(f.budgetMax)}` : ""}</option>
      </select>
      {filtriAttivi > 0 && (
        <>
          <button className="btn btn-vuoto" onClick={() => { setF(BASE); setFiltroAttivo(null); }}><X size={15} /> Azzera</button>
          {!filtroAttivo && <button className="btn btn-linea" onClick={() => setSalva("")}><Bookmark size={15} /> Salva filtro</button>}
        </>
      )}
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-61px-63px-env(safe-area-inset-bottom))] flex-col md:h-dvh">
      <div className="px-4 pb-3 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="titolo-pagina">Contatti</h1>
            <p className="num mt-1 text-carbone-2">{lista.length === d.contatti.length ? `${numero(lista.length)} persone in archivio` : `${numero(lista.length)} di ${numero(d.contatti.length)}`}</p>
          </div>
          <button className="btn btn-azione" onClick={nuovo}><Plus size={16} /> Nuovo contatto <span className="kbd hidden sm:inline-flex">N</span></button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-carbone-3" aria-hidden />
            <input className="campo pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, telefono, zona…" aria-label="Cerca nei contatti" />
          </label>
          <button className="btn btn-linea sm:hidden" onClick={() => setMostraFiltri((x) => !x)} aria-expanded={mostraFiltri}><ListFilter size={16} /> Filtri{filtriAttivi ? ` · ${filtriAttivi}` : ""}</button>
          <div className="hidden sm:block">{Selettori}</div>
        </div>
        {mostraFiltri && <div className="mt-2 sm:hidden">{Selettori}</div>}
        {d.filtri.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Filtri salvati">
            <span className="mr-1 text-sm font-semibold text-carbone-2">Filtri salvati:</span>
            {d.filtri.map((x) => (
              <span key={x.id} className={`inline-flex items-center rounded-[var(--radius-s)] ring-1 ${filtroAttivo === x.id ? "bg-carbone text-white ring-carbone" : "bg-bianco ring-linea-forte"}`}>
                <button className="min-h-10 pl-3 pr-2 text-[0.875rem] font-semibold" onClick={() => (filtroAttivo === x.id ? (setF(BASE), setFiltroAttivo(null)) : applica(x))} aria-pressed={filtroAttivo === x.id}>{x.nome}</button>
                <button className="grid h-10 w-9 place-items-center rounded-[var(--radius-s)] opacity-70 hover:opacity-100" aria-label={`Elimina il filtro ${x.nome}`} onClick={() => { deleteFilter(x.id); if (filtroAttivo === x.id) { setF(BASE); setFiltroAttivo(null); } toastAnnulla(`Filtro "${x.nome}" eliminato`); }}><X size={15} /></button>
              </span>
            ))}
          </div>
        )}
      </div>

      {sel.size > 0 && (
        <div className="mx-4 mb-2 flex flex-wrap items-center gap-2 rounded-[var(--radius-m)] bg-carbone px-3 py-2 text-bianco sm:mx-6 lg:mx-8" role="region" aria-label="Azioni sui selezionati">
          <span className="num mr-1 text-sm font-semibold">{sel.size} selezionati</span>
          <select aria-label="Assegna a" className="campo w-auto border-0 bg-white/10 text-bianco" value="" onChange={(e) => { assignContacts(ids, e.target.value as IdAgente); toastAnnulla(`${ids.length} contatti assegnati a ${getAgent(d, e.target.value as IdAgente).nome}`); setSel(new Set()); }}>
            <option value="" disabled>Assegna a…</option>{d.agenti.map((a) => <option key={a.id} value={a.id} className="text-carbone">{a.nome} {a.cognome}</option>)}
          </select>
          <select aria-label="Cambia stato" className="campo w-auto border-0 bg-white/10 text-bianco" value="" onChange={(e) => { setContactsStatus(ids, e.target.value as StatoContatto); toastAnnulla(`${ids.length} contatti in stato "${STATO_NOME[e.target.value as StatoContatto]}"`); setSel(new Set()); }}>
            <option value="" disabled>Cambia stato…</option>{Object.entries(STATO_NOME).map(([k, n]) => <option key={k} value={k} className="text-carbone">{n}</option>)}
          </select>
          <button className="btn btn-s text-[#FFB4AE] hover:bg-white/10" onClick={() => setElimina(true)}><Trash2 size={15} /> Elimina</button>
          <button className="btn btn-s ml-auto hover:bg-white/10" onClick={() => setSel(new Set())}>Deseleziona</button>
        </div>
      )}

      <div className="mx-4 mb-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-m)] border border-linea bg-bianco sm:mx-6 lg:mx-8">
        <div role="row" className="hidden grid-cols-[44px_minmax(200px,1.4fr)_110px_minmax(160px,1.2fr)_96px_120px_80px_130px] items-center gap-3 border-b border-linea-forte bg-nebbia px-3 py-2.5 text-xs font-semibold text-carbone-2 lg:grid">
          <span><input type="checkbox" className="h-5 w-5 accent-[var(--color-cobalto)]" aria-label="Seleziona tutti i contatti filtrati" checked={tuttiSelezionati} onChange={() => setSel(tuttiSelezionati ? new Set() : new Set(lista.map((c) => c.id)))} /></span>
          <span>Nome</span><span>Tipo</span><span>Cerca / immobile</span><span>Stato</span><span>Fonte</span><span>Agente</span><span>Prossima azione</span>
        </div>
        {lista.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <Image src="/ritagli/mazzo.webp" alt="" width={1000} height={769} unoptimized className="ombra-ritaglio mx-auto mb-4 h-auto w-32" />
              <p className="display text-xl">Nessun contatto con questi filtri.</p>
              <p className="mt-1 text-sm text-carbone-2">Togli un filtro o cerca per numero di telefono. Se è una persona nuova, aggiungila.</p>
              <div className="mt-4 flex justify-center gap-2"><button className="btn btn-linea" onClick={() => { setF(BASE); setQ(""); setFiltroAttivo(null); }}>Azzera filtri</button></div>
            </div>
          </div>
        ) : (
          <div ref={scroller} className="scroll-sottile min-h-0 flex-1 overflow-y-auto" role="table" aria-label="Contatti" aria-rowcount={lista.length}>
            <div style={{ height: v.getTotalSize(), position: "relative" }}>
              {v.getVirtualItems().map((r) => {
                const c = lista[r.index];
                const a = getAgent(d, c.agenteId);
                const imm = d.immobili.find((i) => i.proprietarioId === c.id);
                const pa = c.prossimaAzione;
                const ritardo = pa && pa.data < oggi();
                return (
                  <div
                    key={c.id}
                    role="row"
                    aria-rowindex={r.index + 1}
                    data-index={r.index}
                    ref={v.measureElement}
                    className={`absolute inset-x-0 grid grid-cols-[36px_1fr_auto] items-center gap-x-3 gap-y-1 border-b border-linea px-3 py-2.5 lg:grid-cols-[44px_minmax(200px,1.4fr)_110px_minmax(160px,1.2fr)_96px_120px_80px_130px] ${sel.has(c.id) ? "bg-cobalto-velo" : "hover:bg-nebbia"}`}
                    style={{ transform: `translateY(${r.start}px)` }}
                  >
                    <span role="cell" className="row-span-2 lg:row-span-1"><input type="checkbox" className="h-5 w-5 accent-[var(--color-cobalto)]" aria-label={`Seleziona ${nomeCompleto(c)}`} checked={sel.has(c.id)} onChange={() => toggle(c.id)} /></span>
                    <button role="cell" className="flex min-w-0 items-center gap-2.5 text-left" onClick={() => apriContatto(c.id)}>
                      <AvatarContatto nome={c.nome} cognome={c.cognome} size={36} />
                      <span className="min-w-0"><span className="block truncate font-semibold hover:underline">{nomeCompleto(c)}</span><span className="num block truncate text-[0.875rem] text-carbone-2">{c.telefono}</span></span>
                    </button>
                    <span role="cell" className="text-sm text-carbone-2 max-lg:hidden">{TIPO_NOME[c.tipo]}</span>
                    <span role="cell" className="num col-start-2 min-w-0 truncate text-sm text-carbone-2 lg:col-start-auto">
                      <span className="lg:hidden">{TIPO_NOME[c.tipo]} · </span>
                      {c.criteri ? <>{c.criteri.zone.join(", ") || "Ovunque"} · <span className="text-carbone">{c.criteri.contratto === "affitto" ? `${numero(c.criteri.budgetMax)} €/mese` : euroCorto(c.criteri.budgetMax)}</span></> : imm ? <span className="indirizzo text-carbone">{imm.indirizzo}</span> : <span className="text-carbone-3">Valutazione da fare</span>}
                    </span>
                    <span role="cell" className="col-start-3 row-start-1 lg:col-start-auto lg:row-start-auto"><span className={`chip ${STATO_CHIP[c.stato]}`}>{STATO_NOME[c.stato]}</span></span>
                    <span role="cell" className="text-sm text-carbone-2 max-lg:hidden">{c.fonte}</span>
                    <span role="cell" className="flex items-center gap-1.5 text-sm max-lg:hidden"><AvatarAgente agente={a} size={24} /> {a.nome}</span>
                    <span role="cell" className={`num text-sm max-lg:col-start-3 max-lg:row-start-2 max-lg:text-right ${ritardo ? "font-semibold text-no-testo" : "text-carbone-2"}`}>{pa ? relativo(pa.data) : <span className="text-carbone-3">—</span>}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Conferma aperta={elimina} onChiudi={() => setElimina(false)} titolo={`Eliminare ${sel.size === 1 ? "1 contatto" : `${sel.size} contatti`}?`} testo="Spariscono anche attività, visite e trattative collegate. Puoi annullare subito dopo dal messaggio in basso." azione={`Elimina ${sel.size === 1 ? "contatto" : `${sel.size} contatti`}`}
        onConferma={() => { deleteContacts(ids); toastAnnulla(`${ids.length === 1 ? "1 contatto eliminato" : `${ids.length} contatti eliminati`}`); setSel(new Set()); setElimina(false); }} />
      <Finestra aperta={salva !== null} onChiudi={() => setSalva(null)} titolo="Salva questo filtro" sottotitolo="Lo ritrovi sopra la tabella, per tutti gli agenti." larghezza={420}
        piede={<><button className="btn btn-linea" onClick={() => setSalva(null)}>Annulla</button><button className="btn btn-azione" disabled={!salva?.trim()} onClick={() => { const id = saveFilter({ ...f, nome: salva!.trim() }); setFiltroAttivo(id); toastAnnulla(`Filtro "${salva!.trim()}" salvato`); setSalva(null); }}>Salva filtro</button></>}
      >
        <label htmlFor="nome-filtro" className="text-sm font-semibold text-carbone-2">Nome</label>
        <input id="nome-filtro" data-autofocus className="campo mt-1" value={salva ?? ""} onChange={(e) => setSalva(e.target.value)} placeholder="Es. Inquilini dal sito" onKeyDown={(e) => { if (e.key === "Enter" && salva?.trim()) { const id = saveFilter({ ...f, nome: salva.trim() }); setFiltroAttivo(id); toastAnnulla("Filtro salvato"); setSalva(null); } }} />
      </Finestra>
    </div>
  );
}
