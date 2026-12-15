"use client";

import { useState } from "react";
import { Campo } from "@/components/ui/Campo";
import { Finestra } from "@/components/ui/Finestra";
import { toastAnnulla } from "@/components/ui/Toast";
import { createContact } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { FONTI, type Criteri, type Fonte, type IdAgente, type TipoContatto } from "@/lib/tipi";
import { apriContatto, useUI } from "@/lib/ui";

const VUOTO = { nome: "", cognome: "", telefono: "", email: "", tipo: "acquirente" as TipoContatto, fonte: "Sito" as Fonte, note: "" };

export function NuovoContatto() {
  const { nuovoContatto, set, agente } = useUI();
  const d = useDati();
  const [f, setF] = useState(VUOTO);
  const [agenteId, setAgenteId] = useState<IdAgente | "">("");
  const [errori, setErrori] = useState<Record<string, string>>({});
  if (!d) return null;
  const chiudi = () => { set({ nuovoContatto: false }); setErrori({}); };

  const salva = () => {
    const e: Record<string, string> = {};
    if (!f.nome.trim()) e.nome = "Scrivi il nome.";
    if (!f.cognome.trim()) e.cognome = "Scrivi il cognome.";
    if (f.telefono.replace(/\D/g, "").length < 9) e.telefono = "Serve un numero di almeno 9 cifre, es. 333 123 4567.";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "L'email non è valida: manca la @ o il dominio.";
    setErrori(e);
    if (Object.keys(e).length) return;
    const criteri: Criteri | null = f.tipo === "acquirente" || f.tipo === "inquilino"
      ? { contratto: f.tipo === "inquilino" ? "affitto" : "vendita", zone: ["Centro"], budgetMax: f.tipo === "inquilino" ? 600 : 160000, mqMin: 70, localiMin: 3, piano: "qualsiasi", ascensore: false, box: false, giardino: false, classeMin: null }
      : null;
    const id = createContact({ ...f, agenteId: (agenteId || agente)!, criteri });
    toastAnnulla(`${f.nome} ${f.cognome} aggiunto ai contatti`);
    setF(VUOTO);
    chiudi();
    apriContatto(id);
  };

  const up = (k: keyof typeof VUOTO) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <Finestra
      aperta={nuovoContatto}
      onChiudi={chiudi}
      titolo="Nuovo contatto"
      sottotitolo="Per acquirenti e inquilini imposti i criteri di ricerca subito dopo, nella scheda."
      piede={<><button className="btn btn-linea" onClick={chiudi}>Annulla</button><button className="btn btn-azione" onClick={salva}>Salva contatto</button></>}
    >
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); salva(); }}>
        <Campo label="Nome" errore={errori.nome}>{(p) => <input {...p} data-autofocus className="campo" value={f.nome} onChange={up("nome")} autoComplete="off" />}</Campo>
        <Campo label="Cognome" errore={errori.cognome}>{(p) => <input {...p} className="campo" value={f.cognome} onChange={up("cognome")} autoComplete="off" />}</Campo>
        <Campo label="Telefono" errore={errori.telefono}>{(p) => <input {...p} className="campo num" inputMode="tel" value={f.telefono} onChange={up("telefono")} placeholder="333 123 4567" />}</Campo>
        <Campo label="Email (facoltativa)" errore={errori.email}>{(p) => <input {...p} className="campo" inputMode="email" value={f.email} onChange={up("email")} />}</Campo>
        <Campo label="Tipo">{(p) => (
          <select {...p} className="campo" value={f.tipo} onChange={up("tipo")}>
            <option value="acquirente">Acquirente</option><option value="inquilino">Inquilino</option><option value="venditore">Venditore</option><option value="proprietario">Proprietario (affitto)</option>
          </select>
        )}</Campo>
        <Campo label="Da dove arriva">{(p) => (
          <select {...p} className="campo" value={f.fonte} onChange={up("fonte")}>
            {FONTI.filter((x) => d.impostazioni.fontiAttive.includes(x)).map((x) => <option key={x}>{x}</option>)}
          </select>
        )}</Campo>
        <Campo label="Agente" className="sm:col-span-2">{(p) => (
          <select {...p} className="campo" value={agenteId || agente || ""} onChange={(e) => setAgenteId(e.target.value as IdAgente)}>
            {d.agenti.map((a) => <option key={a.id} value={a.id}>{a.nome} {a.cognome}{a.id === agente ? " (tu)" : ""}</option>)}
          </select>
        )}</Campo>
        <Campo label="Note" className="sm:col-span-2">{(p) => <textarea {...p} rows={2} className="campo" value={f.note} onChange={up("note")} placeholder="Es. cerca vicino alle scuole, disponibile il sabato" />}</Campo>
        <button type="submit" className="hidden" />
      </form>
    </Finestra>
  );
}
