"use client";

// Editor della fattura: modulo a sinistra, foglio A4 che si compone a destra.

import { Trash, PaperPlaneTilt, UserPlus, WarningCircle, Package, ForkKnife, TextT } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Campo, Scelta, Testo } from "@/components/ui/Campo";
import { Modale } from "@/components/ui/Modale";
import { Pastiglia } from "@/components/ui/Varie";
import { ClienteForm, erroriCliente } from "@/components/clienti/ClienteForm";
import { FoglioA4 } from "./FoglioA4";
import { InputEuro, InputQuantita } from "./Input";
import { SERVIZI } from "@/data/catalogo";
import { NATURE, SOGLIA_BOLLO } from "@/lib/fiscal/calcoli";
import { cifre, euro } from "@/lib/fiscal/importi";
import { controllaEmissione, prossimoNumero, formattaNumero } from "@/lib/fiscal/numerazione";
import { scadenzaFineMese } from "@/lib/date";
import { contoFattura, MODALITA, nomeDocumento } from "@/lib/documenti/fattura";
import { eliminaBozza, getCliente, inviaAlloSdi, nuovoId, salvaFattura } from "@/lib/repo";
import { useDati } from "@/lib/store";
import type { Aliquota, Fattura, ModalitaPagamento, Natura, RigaFattura } from "@/lib/tipi";

const IVA_OPZIONI: { v: string; nome: string }[] = [
  { v: "4", nome: "4%" },
  { v: "10", nome: "10%" },
  { v: "22", nome: "22%" },
  ...(Object.keys(NATURE) as Natura[]).map((n) => ({ v: n, nome: `${n} ${NATURE[n].breve}` })),
];

export function Editor({ iniziale, chiudi }: { iniziale: Fattura; chiudi?: () => void }) {
  const dati = useDati()!;
  const router = useRouter();
  const [f, setF] = useState<Fattura>(iniziale);
  const [nuovoCliente, setNuovoCliente] = useState(false);
  const [salvato, setSalvato] = useState(true);
  const [tentato, setTentato] = useState(false);
  const [erroreInvio, setErroreInvio] = useState<string | null>(null);
  const [conferma, setConferma] = useState(false);
  const [elimina, setElimina] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Salvataggio automatico della bozza.
  useEffect(() => {
    if (salvato) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      salvaFattura(f);
      setSalvato(true);
    }, 400);
    return () => window.clearTimeout(timer.current);
  }, [f, salvato]);

  const aggiorna = (p: Partial<Fattura>) => {
    setF((x) => ({ ...x, ...p }));
    setSalvato(false);
  };
  const aggiornaRiga = (id: string, p: Partial<RigaFattura>) => aggiorna({ righe: f.righe.map((r) => (r.id === id ? { ...r, ...p } : r)), impostaFissata: undefined });
  const aggiungiRiga = (r: Omit<RigaFattura, "id">) => aggiorna({ righe: [...f.righe, { ...r, id: nuovoId("fr") }], impostaFissata: undefined });

  const cliente = getCliente(dati, f.clienteId);
  const conto = contoFattura(f);
  const erroriCli = cliente ? Object.values(erroriCliente(cliente)).filter(Boolean) : [];
  const numeroPrevisto = f.numero ?? prossimoNumero(dati.fatture, Number(f.data.slice(0, 4)));
  const nettoArticolo = (p: number, a: number) => Math.round((p * 100) / (100 + a));

  const problemi = (() => {
    const p: string[] = [];
    if (!cliente) p.push("Scegli il cliente o creane uno nuovo.");
    else if (erroriCli.length) p.push(`I dati fiscali di ${cliente.ragioneSociale} non sono completi: ${erroriCli[0]}`);
    if (!f.righe.length) p.push("Aggiungi almeno una riga.");
    f.righe.forEach((r, i) => {
      if (!r.descrizione.trim()) p.push(`Riga ${i + 1}: manca la descrizione.`);
      if (r.prezzo <= 0) p.push(`Riga ${i + 1}: il prezzo deve essere maggiore di zero.`);
      if (r.aliquota === 0 && !r.natura) p.push(`Riga ${i + 1}: senza IVA serve il codice Natura.`);
    });
    if (f.numero === null) {
      const e = controllaEmissione(dati.fatture.filter((x) => x.id !== f.id), f.data);
      if (e) p.push(e);
    }
    if (f.tipo === "TD01" && f.scadenza < f.data) p.push("La scadenza non può essere prima della data della fattura.");
    return p;
  })();

  const invia = () => {
    setTentato(true);
    if (problemi.length) return;
    try {
      salvaFattura(f);
      inviaAlloSdi(f.id);
      setConferma(false);
      chiudi?.();
      router.replace(`/fatture/${f.id}`);
    } catch (e) {
      setErroreInvio((e as Error).message);
    }
  };

  const reinvio = f.stato === "scartata";
  const etichettaNumero = f.numero === null ? `diventerà la ${formattaNumero(Number(f.data.slice(0, 4)), numeroPrevisto)}` : formattaNumero(f.anno, f.numero);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Pastiglia tono={reinvio ? "rosso" : "neutro"}>{reinvio ? "Scartata: da correggere" : "Bozza"}</Pastiglia>
          <span className="text-[13.5px] text-grafite">
            {nomeDocumento(f)} · <span className="num">{etichettaNumero}</span> · {salvato ? "salvata" : "salvataggio…"}
          </span>
        </div>

        {reinvio && f.scarto && (
          <div className="mb-6 rounded-l border-l-[3px] border-rosso bg-rosso-velo p-4">
            <p className="font-semibold text-rosso-testo">Scarto {f.scarto.codice}: {f.scarto.titolo}</p>
            <p className="mt-1 text-[14px]">{f.scarto.comeCorreggere}</p>
          </div>
        )}

        {/* Cliente */}
        <fieldset className="rounded-l bg-bianco p-4 ring-1 ring-riga">
          <legend className="sr-only">Cliente</legend>
          <div className="flex flex-wrap items-end gap-3">
            <Scelta className="min-w-[240px] flex-1" etichetta="Cliente" value={f.clienteId} onChange={(e) => aggiorna({ clienteId: e.target.value })} errore={tentato && !cliente ? "Scegli il cliente." : null}>
              <option value="">Scegli dall&apos;anagrafica…</option>
              {[...dati.clienti].sort((a, b) => a.ragioneSociale.localeCompare(b.ragioneSociale)).map((c) => (
                <option key={c.id} value={c.id}>{c.ragioneSociale}</option>
              ))}
            </Scelta>
            <Bottone taglia="m" icona={<UserPlus size={18} />} onClick={() => setNuovoCliente(true)}>Nuovo cliente</Bottone>
          </div>
          {cliente && (
            <p className="mono mt-3 text-[12.5px] text-grafite">
              P.IVA {cliente.piva} · {cliente.codiceDestinatario !== "0000000" ? `Cod. dest. ${cliente.codiceDestinatario}` : `PEC ${cliente.pec}`} · {cliente.comune} ({cliente.provincia})
            </p>
          )}
          {cliente && erroriCli.length > 0 && (
            <p className="mt-2 flex gap-2 text-[13.5px] text-rosso-testo"><WarningCircle size={18} className="shrink-0" /> {erroriCli[0]} Correggi l&apos;anagrafica prima di inviare.</p>
          )}
        </fieldset>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Campo etichetta="Data" type="date" value={f.data} disabled={f.numero !== null} onChange={(e) => e.target.value && aggiorna({ data: e.target.value, anno: Number(e.target.value.slice(0, 4)) })} aiuto={f.numero !== null ? "Nel reinvio numero e data restano quelli dello scarto." : undefined} />
          {f.tipo === "TD01" && (
            <>
              <Scelta etichetta="Pagamento" value={f.modalita} onChange={(e) => aggiorna({ modalita: e.target.value as ModalitaPagamento })}>
                {(Object.keys(MODALITA) as ModalitaPagamento[]).map((m) => <option key={m} value={m}>{MODALITA[m]}</option>)}
              </Scelta>
              <Campo etichetta="Scadenza" type="date" value={f.scadenza} onChange={(e) => e.target.value && aggiorna({ scadenza: e.target.value })} />
            </>
          )}
        </div>
        {f.tipo === "TD01" && (
          <div className="mt-2 flex flex-wrap gap-2" aria-label="Scadenze rapide">
            {[
              ["A vista", f.data],
              ["30 gg fine mese", scadenzaFineMese(f.data, 30)],
              ["60 gg fine mese", scadenzaFineMese(f.data, 60)],
            ].map(([n, d]) => (
              <button key={n} onClick={() => aggiorna({ scadenza: d })} aria-pressed={f.scadenza === d} className={`h-9 rounded-full px-3 text-[13px] ${f.scadenza === d ? "bg-inchiostro text-bianco" : "bg-carta-3 hover:bg-riga"}`}>{n}</button>
            ))}
          </div>
        )}

        {/* Righe */}
        <h2 className="mt-8 text-[17px] font-semibold text-inchiostro">Righe</h2>
        <ol className="mt-3 grid gap-3">
          {f.righe.map((r, i) => (
            <li key={r.id} className="rounded-l bg-bianco p-3 ring-1 ring-riga">
              <div className="flex items-start gap-2">
                <span className="num mt-3 w-6 text-[12px] text-grafite">{i + 1}</span>
                <input aria-label={`Descrizione riga ${i + 1}`} value={r.descrizione} onChange={(e) => aggiornaRiga(r.id, { descrizione: e.target.value })} className={`h-11 flex-1 rounded-m bg-bianco px-3 ring-1 ring-inset outline-none focus:ring-2 focus:ring-inchiostro ${tentato && !r.descrizione.trim() ? "ring-rosso" : "ring-riga-forte"}`} placeholder="Descrizione" />
                <button onClick={() => aggiorna({ righe: f.righe.filter((x) => x.id !== r.id), impostaFissata: undefined })} className="grid h-11 w-11 place-items-center rounded-m text-rosso-testo hover:bg-rosso-velo" aria-label={`Togli la riga ${i + 1}`}>
                  <Trash size={19} />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 pl-8 sm:grid-cols-[76px_84px_minmax(0,1fr)_minmax(0,1.1fr)_64px]">
                <label className="text-[12px] text-grafite">Quantità<InputQuantita etichetta={`Quantità riga ${i + 1}`} valore={r.quantita} cambia={(q) => aggiornaRiga(r.id, { quantita: q })} /></label>
                <label className="text-[12px] text-grafite">Unità
                  <select value={r.unitaMisura} onChange={(e) => aggiornaRiga(r.id, { unitaMisura: e.target.value })} className="h-11 w-full rounded-m bg-bianco px-2 text-[14px] text-nero ring-1 ring-inset ring-riga-forte">
                    {["pz", "kg", "persone", "ore", "servizio", "conf."].map((u) => <option key={u}>{u}</option>)}
                  </select>
                </label>
                <label className="text-[12px] text-grafite">Prezzo netto €<InputEuro etichetta={`Prezzo riga ${i + 1}`} valore={r.prezzo} cambia={(p) => aggiornaRiga(r.id, { prezzo: p })} /></label>
                <label className="text-[12px] text-grafite">IVA
                  <select value={r.aliquota === 0 ? r.natura ?? "N2.2" : String(r.aliquota)} onChange={(e) => { const v = e.target.value; aggiornaRiga(r.id, /^N/.test(v) ? { aliquota: 0, natura: v as Natura } : { aliquota: Number(v) as Aliquota, natura: undefined }); }} className="h-11 w-full rounded-m bg-bianco px-2 text-[14px] text-nero ring-1 ring-inset ring-riga-forte">
                    {IVA_OPZIONI.map((o) => <option key={o.v} value={o.v}>{o.nome}</option>)}
                  </select>
                </label>
                <label className="text-[12px] text-grafite">Sconto %
                  <input inputMode="numeric" value={r.scontoPerc ?? ""} onChange={(e) => aggiornaRiga(r.id, { scontoPerc: Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0) || undefined })} className="num h-11 w-full rounded-m bg-bianco px-2.5 text-right text-[14px] text-nero ring-1 ring-inset ring-riga-forte" />
                </label>
                <span className="col-span-full flex items-baseline justify-end gap-2 text-[12px] text-grafite">
                  Importo riga <span className="num text-[15px] font-semibold text-nero">{cifre(conto.righe[i]?.totale ?? 0)}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
        {!f.righe.length && <p className="mt-2 text-[14px] text-grafite">Nessuna riga. Parti da un articolo del banco, da un servizio di catering o da una riga libera.</p>}

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <label className="relative">
            <span className="sr-only">Aggiungi da articolo</span>
            <Package size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inchiostro" />
            <select value="" onChange={(e) => { const a = dati.articoli.find((x) => x.id === e.target.value); if (a) aggiungiRiga({ articoloId: a.id, descrizione: a.nome, quantita: 1000, unitaMisura: a.unita === "peso" ? "kg" : "pz", prezzo: nettoArticolo(a.prezzo, a.aliquota), aliquota: a.aliquota, natura: a.natura }); }} className="h-12 w-full appearance-none rounded-m bg-bianco pl-10 pr-3 text-[14.5px] font-medium text-inchiostro ring-1 ring-inset ring-riga-forte">
              <option value="">Da articolo…</option>
              {dati.articoli.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </label>
          <label className="relative">
            <span className="sr-only">Aggiungi un servizio</span>
            <ForkKnife size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inchiostro" />
            <select value="" onChange={(e) => { const s = SERVIZI[Number(e.target.value)]; if (s) aggiungiRiga({ ...s, quantita: 1000 }); }} className="h-12 w-full appearance-none rounded-m bg-bianco pl-10 pr-3 text-[14.5px] font-medium text-inchiostro ring-1 ring-inset ring-riga-forte">
              <option value="">Servizio catering…</option>
              {SERVIZI.map((s, i) => <option key={i} value={i}>{s.descrizione}</option>)}
            </select>
          </label>
          <Bottone taglia="l" icona={<TextT size={18} />} onClick={() => aggiungiRiga({ descrizione: "", quantita: 1000, unitaMisura: "pz", prezzo: 0, aliquota: 22 })}>
            Riga libera
          </Bottone>
        </div>
        {conto.bollo > 0 && <p className="mt-3 text-[13.5px] text-grafite">Righe senza IVA oltre {euro(SOGLIA_BOLLO)}: aggiunto il bollo virtuale da 2,00 €.</p>}

        <Testo className="mt-6" etichetta="Note in fattura (facoltative)" value={f.note ?? ""} onChange={(e) => aggiorna({ note: e.target.value })} rows={2} />

        {tentato && problemi.length > 0 && (
          <div className="mt-5 rounded-l bg-rosso-velo p-4" role="alert">
            <p className="font-semibold text-rosso-testo">Prima di inviare sistema questi punti:</p>
            <ul className="mt-1 list-disc pl-5 text-[14px]">{problemi.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}

        <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-wrap items-center gap-2 border-t border-riga bg-carta/95 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] max-md:bottom-16 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0">
          <span className="mr-auto text-[14px]">Totale <span className="num ml-1 text-[20px] font-semibold text-inchiostro">{euro(conto.totale)}</span></span>
          {f.numero === null && <Bottone variante="pericolo" taglia="l" onClick={() => setElimina(true)}>Elimina bozza</Bottone>}
          {chiudi && <Bottone variante="quieto" taglia="l" onClick={chiudi}>Chiudi</Bottone>}
          <Bottone variante="primario" taglia="l" icona={<PaperPlaneTilt size={20} />} onClick={() => { setTentato(true); if (!problemi.length) setConferma(true); }}>
            {reinvio ? "Reinvia allo SdI" : "Emetti e invia allo SdI"}
          </Bottone>
        </div>
      </div>

      <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
        <p className="occhiello mb-2">Anteprima</p>
        <FoglioA4 f={f} cliente={cliente} negozio={dati.negozio} />
      </div>

      <Modale aperta={nuovoCliente} chiudi={() => setNuovoCliente(false)} titolo="Nuovo cliente" larghezza={640}>
        <ClienteForm salvato={(id) => { aggiorna({ clienteId: id }); setNuovoCliente(false); }} annulla={() => setNuovoCliente(false)} />
      </Modale>
      <Modale
        aperta={conferma}
        chiudi={() => setConferma(false)}
        titolo={reinvio ? "Reinviare allo SdI?" : `Emettere la ${formattaNumero(Number(f.data.slice(0, 4)), numeroPrevisto)}?`}
        larghezza={460}
        piede={
          <>
            <Bottone variante="quieto" taglia="l" onClick={() => setConferma(false)}>Non ancora</Bottone>
            <Bottone variante="primario" taglia="l" onClick={invia} icona={<PaperPlaneTilt size={20} />}>{reinvio ? "Reinvia" : "Emetti e invia"}</Bottone>
          </>
        }
      >
        <p className="text-[15px]">
          {nomeDocumento(f)} a <strong>{cliente?.ragioneSociale}</strong> per <span className="num font-semibold">{euro(conto.totale)}</span>.
          {f.numero === null && " Dopo l'emissione il numero è definitivo e la fattura non si può più cancellare: si corregge solo con una nota di credito."}
        </p>
        <p className="mt-3 text-[13.5px] text-grafite">Demo: l&apos;invio allo SdI è simulato, nessun file lascia questo browser.</p>
        {erroreInvio && <p className="mt-3 text-[14px] text-rosso-testo" role="alert">{erroreInvio}</p>}
      </Modale>
      <Modale
        aperta={elimina}
        chiudi={() => setElimina(false)}
        titolo="Eliminare la bozza?"
        larghezza={420}
        piede={
          <>
            <Bottone variante="quieto" taglia="l" onClick={() => setElimina(false)}>Tieni</Bottone>
            <Bottone variante="pericolo" taglia="l" onClick={() => { eliminaBozza(f.id); router.replace("/fatture"); }}>Elimina</Bottone>
          </>
        }
      >
        <p className="text-[15px]">La bozza non ha ancora un numero, quindi si può cancellare senza lasciare buchi nella numerazione.</p>
      </Modale>
    </div>
  );
}
