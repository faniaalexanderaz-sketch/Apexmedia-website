"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Building2, CornerDownLeft, Search, SquareKanban, User } from "lucide-react";
import { useMemo, useState } from "react";
import { useTrappola } from "@/components/ui/Finestra";
import { FASE_NOME } from "@/components/pipeline/fasi";
import { euro, prezzoImmobile } from "@/lib/formato";
import { getContact, getProperty, nomeCompleto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { apriContatto, apriImmobile, apriTrattativa, useUI } from "@/lib/ui";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

type Risultato = { tipo: "contatto" | "immobile" | "trattativa"; id: string; titolo: string; dettaglio: string };

/** Ricerca globale (Cmd/Ctrl+K): contatti, immobili, trattative. Frecce per muoversi, Invio per aprire. */
export function Ricerca() {
  const { ricerca, set } = useUI();
  const chiudi = () => set({ ricerca: false });
  const ref = useTrappola(ricerca, chiudi);
  return (
    <AnimatePresence>
      {ricerca && (
        <div className="fixed inset-0 z-[85] flex items-start justify-center p-3 pt-[10vh]">
          <motion.div className="absolute inset-0 bg-carbone/35" onClick={chiudi} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Cerca" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="relative w-full max-w-[620px] overflow-hidden rounded-[var(--radius-l)] bg-carta shadow-[var(--ombra-l)]">
            <Corpo onChiudi={chiudi} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Corpo({ onChiudi }: { onChiudi: () => void }) {
  const d = useDati()!;
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const risultati = useMemo<Risultato[]>(() => {
    const t = norm(q.trim());
    if (!t) return [];
    const parole = t.split(/\s+/);
    const ok = (s: string) => parole.every((p) => norm(s).includes(p));
    const contatti: Risultato[] = d.contatti
      .filter((c) => ok(`${c.nome} ${c.cognome} ${c.telefono} ${c.email} ${c.tipo}`))
      .slice(0, 6)
      .map((c) => ({ tipo: "contatto", id: c.id, titolo: nomeCompleto(c), dettaglio: `${c.tipo} · ${c.telefono}` }));
    const immobili: Risultato[] = d.immobili
      .filter((i) => ok(`${i.indirizzo} ${i.rif} ${i.zona} ${i.tipologia} ${i.locali} locali`))
      .slice(0, 6)
      .map((i) => ({ tipo: "immobile", id: i.id, titolo: i.indirizzo, dettaglio: `${i.rif} · ${i.zona} · ${prezzoImmobile(i.prezzo, i.contratto)}` }));
    const trattative: Risultato[] = d.trattative
      .map((tr) => ({ tr, c: getContact(d, tr.contattoId), i: getProperty(d, tr.immobileId) }))
      .filter((x) => x.c && x.i && ok(`${x.c.nome} ${x.c.cognome} ${x.i.indirizzo} ${x.i.rif} trattativa`))
      .slice(0, 5)
      .map(({ tr, c, i }) => ({ tipo: "trattativa", id: tr.id, titolo: `${nomeCompleto(c!)} → ${i!.indirizzo}`, dettaglio: `${FASE_NOME[tr.fase]} · ${euro(tr.valore)}` }));
    return [...contatti, ...immobili, ...trattative];
  }, [q, d]);

  const apri = (r: Risultato) => {
    onChiudi();
    if (r.tipo === "contatto") apriContatto(r.id);
    else if (r.tipo === "immobile") apriImmobile(r.id);
    else apriTrattativa(r.id);
  };
  const ICONE = { contatto: User, immobile: Building2, trattativa: SquareKanban };
  const GRUPPI = { contatto: "Contatti", immobile: "Immobili", trattativa: "Trattative" };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-linea px-4">
        <Search size={18} className="text-carbone-3" aria-hidden />
        <input
          data-autofocus
          value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(risultati.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter" && risultati[sel]) apri(risultati[sel]);
          }}
          placeholder="Nome, telefono, indirizzo, rif. TC-…"
          aria-label="Cerca contatti, immobili e trattative"
          aria-controls="risultati-ricerca"
          aria-activedescendant={risultati[sel] ? `r-${risultati[sel].id}` : undefined}
          className="senza-anello h-14 flex-1 bg-transparent text-[1.05rem] outline-none placeholder:text-carbone-3"
        />
        <kbd className="kbd">Esc</kbd>
      </div>
      <ul id="risultati-ricerca" role="listbox" className="scroll-sottile max-h-[55vh] overflow-y-auto p-2">
        {!q.trim() && <li className="px-3 py-6 text-center text-sm text-carbone-3">Prova con &ldquo;Rossi&rdquo;, &ldquo;Via Milano&rdquo; o &ldquo;Cristo 3 locali&rdquo;.</li>}
        {q.trim() && !risultati.length && <li className="px-3 py-6 text-center text-sm text-carbone-2">Nessun risultato per &ldquo;{q}&rdquo;. Controlla l&apos;ortografia o cerca per telefono.</li>}
        {risultati.map((r, i) => {
          const I = ICONE[r.tipo];
          const primo = i === 0 || risultati[i - 1].tipo !== r.tipo;
          return (
            <li key={r.tipo + r.id} role="presentation">
              {primo && <p className="etichetta px-3 pb-1 pt-2">{GRUPPI[r.tipo]}</p>}
              <button
                id={`r-${r.id}`}
                role="option"
                aria-selected={i === sel}
                onMouseEnter={() => setSel(i)}
                onClick={() => apri(r)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-[var(--radius-s)] px-3 text-left ${i === sel ? "bg-petrolio-velo" : ""}`}
              >
                <I size={16} className="shrink-0 text-petrolio" aria-hidden />
                <span className={`min-w-0 flex-1 truncate ${r.tipo === "immobile" ? "indirizzo" : "font-medium"}`}>{r.titolo}</span>
                <span className="num hidden truncate text-sm text-carbone-3 sm:block">{r.dettaglio}</span>
                {i === sel && <CornerDownLeft size={14} className="text-carbone-3" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
