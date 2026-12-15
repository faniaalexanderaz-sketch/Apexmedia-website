"use client";

import { MagnifyingGlass, Plus, UserPlus } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useDati } from "@/lib/store";
import { totaliFatture } from "@/lib/documenti/fattura";
import { cifre, euro } from "@/lib/fiscal/importi";
import { oggi } from "@/lib/date";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Pastiglia, TitoloPagina, Vuoto } from "@/components/ui/Varie";
import { ClienteForm } from "./ClienteForm";

type Ordine = "fatturato" | "nome" | "aperto";

export function ElencoClienti() {
  const dati = useDati()!;
  const router = useRouter();
  const [q, setQ] = useState("");
  const [ordine, setOrdine] = useState<Ordine>("fatturato");
  const [nuovo, setNuovo] = useState(false);
  const anno = oggi().slice(0, 4);

  const righe = useMemo(() => {
    const r = dati.clienti.map((c) => {
      const sue = dati.fatture.filter((f) => f.clienteId === c.id);
      const t = totaliFatture(sue.filter((f) => f.data.startsWith(anno)), dati.fatture);
      const aperto = totaliFatture(sue, dati.fatture);
      return { c, fatturato: t.emesso, aperto: aperto.daIncassare, aperte: aperto.aperte, scaduto: aperto.scaduto, documenti: sue.filter((f) => f.numero !== null).length };
    });
    const s = q.trim().toLowerCase();
    const filtrate = s ? r.filter(({ c }) => [c.ragioneSociale, c.piva, c.comune, c.referente ?? ""].some((x) => x.toLowerCase().includes(s))) : r;
    return filtrate.sort((a, b) => (ordine === "nome" ? a.c.ragioneSociale.localeCompare(b.c.ragioneSociale) : ordine === "aperto" ? b.aperto - a.aperto : b.fatturato - a.fatturato));
  }, [dati, q, ordine, anno]);

  const totale = righe.reduce((a, r) => a + r.fatturato, 0);

  return (
    <>
      <TitoloPagina
        titolo="Clienti"
        sotto={<>Aziende e studi a cui fatturi. Fatturato {anno}: <span className="num font-medium text-nero">{euro(totale)}</span></>}
        azioni={<Bottone variante="primario" taglia="l" icona={<UserPlus size={20} />} onClick={() => setNuovo(true)}>Nuovo cliente</Bottone>}
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">Cerca cliente</span>
          <MagnifyingGlass size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-grafite" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca per nome, partita IVA o comune" className="h-11 w-full rounded-m bg-bianco pl-10 pr-3 ring-1 ring-inset ring-riga-forte outline-none focus:ring-2 focus:ring-inchiostro" />
        </label>
        <label className="flex items-center gap-2 text-[13.5px] text-grafite">
          Ordina per
          <select value={ordine} onChange={(e) => setOrdine(e.target.value as Ordine)} className="h-11 rounded-m bg-bianco px-2.5 text-nero ring-1 ring-inset ring-riga-forte">
            <option value="fatturato">Fatturato {anno}</option>
            <option value="aperto">Da incassare</option>
            <option value="nome">Nome</option>
          </select>
        </label>
      </div>

      <div className="mt-4">
        {!righe.length ? (
          <Vuoto titolo={`Nessun cliente con «${q}».`} testo="Controlla come è scritto, oppure aggiungilo: bastano partita IVA e codice destinatario." azione={<Bottone icona={<Plus size={18} />} onClick={() => setNuovo(true)}>Nuovo cliente</Bottone>} />
        ) : (
          <>
            <table className="registro hidden w-full text-[14px] md:table">
              <thead>
                <tr className="border-b-[1.5px] border-inchiostro text-left text-[12px] uppercase tracking-[0.06em] text-grafite">
                  <th className="h-11 font-medium">Cliente</th>
                  <th className="font-medium">Partita IVA</th>
                  <th className="font-medium">Comune</th>
                  <th className="text-right font-medium">Fatturato {anno} €</th>
                  <th className="pl-6 font-medium">Da incassare</th>
                </tr>
              </thead>
              <tbody>
                {righe.map(({ c, fatturato, aperto, aperte, scaduto }) => (
                  <tr key={c.id} className="h-11 cursor-pointer hover:bg-giallo-velo/50" onClick={() => router.push(`/clienti/${c.id}`)}>
                    <td className="max-w-[320px] truncate">
                      <Link href={`/clienti/${c.id}`} className="font-medium text-inchiostro hover:underline" onClick={(e) => e.stopPropagation()}>{c.ragioneSociale}</Link>
                    </td>
                    <td className="num text-grafite">{c.piva}</td>
                    <td className="text-grafite">{c.comune} ({c.provincia})</td>
                    <td className="num text-right font-medium">{fatturato ? cifre(fatturato) : <span className="text-matita">—</span>}</td>
                    <td className="pl-6 text-[13px]">
                      {aperto > 0 ? (
                        <span className="flex items-center gap-2">
                          <span className="num">{euro(aperto)}</span>
                          <span className="text-grafite">{aperte} {aperte === 1 ? "fattura" : "fatture"}</span>
                          {scaduto > 0 && <Pastiglia tono="rosso">scaduto {euro(scaduto)}</Pastiglia>}
                        </span>
                      ) : (
                        <span className="text-verde">In regola</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="grid gap-2 md:hidden">
              {righe.map(({ c, fatturato, aperto, scaduto }) => (
                <li key={c.id}>
                  <Link href={`/clienti/${c.id}`} className="block rounded-l bg-bianco p-4 ring-1 ring-riga active:bg-carta-2">
                    <span className="block font-semibold text-inchiostro">{c.ragioneSociale}</span>
                    <span className="num mt-0.5 block text-[13px] text-grafite">P.IVA {c.piva} · {c.comune}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                      <span>Fatturato {anno} <span className="num font-medium">{euro(fatturato)}</span></span>
                      {aperto > 0 ? <Pastiglia tono={scaduto ? "rosso" : "inchiostro"}>da incassare {euro(aperto)}</Pastiglia> : <Pastiglia tono="verde">in regola</Pastiglia>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <Modale aperta={nuovo} chiudi={() => setNuovo(false)} titolo="Nuovo cliente" larghezza={640}>
        <ClienteForm salvato={(id) => { setNuovo(false); router.push(`/clienti/${id}`); }} annulla={() => setNuovo(false)} />
      </Modale>
    </>
  );
}
