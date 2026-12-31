"use client";

import { ArrowLeft, FilePlus, PencilSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDati } from "@/lib/store";
import { getCliente, nuovaBozza } from "@/lib/repo";
import { contoFattura, numeroLeggibile, residuo, STATI_SDI, statoIncasso, totaliFatture } from "@/lib/documenti/fattura";
import { cifre, euro } from "@/lib/fiscal/importi";
import { dataBreve, oggi } from "@/lib/date";
import { Bottone } from "@/components/ui/Bottone";
import { Modale } from "@/components/ui/Modale";
import { Cifra, Pastiglia, Vuoto } from "@/components/ui/Varie";
import { ClienteForm } from "./ClienteForm";

export function SchedaCliente({ id }: { id: string }) {
  const dati = useDati()!;
  const router = useRouter();
  const [modifica, setModifica] = useState(false);
  const c = getCliente(dati, id);
  if (!c) {
    return <Vuoto titolo="Questo cliente non c'è più." testo="Forse hai azzerato la demo. Torna all'elenco e scegline un altro." azione={<Link href="/clienti" className="font-medium text-inchiostro underline">Torna ai clienti</Link>} />;
  }
  const anno = oggi().slice(0, 4);
  const sue = dati.fatture.filter((f) => f.clienteId === c.id).sort((a, b) => (a.numero === null ? -1 : b.numero === null ? 1 : b.data.localeCompare(a.data)));
  const tAnno = totaliFatture(sue.filter((f) => f.data.startsWith(anno)), dati.fatture);
  const tPrec = totaliFatture(sue.filter((f) => f.data.startsWith(String(Number(anno) - 1))), dati.fatture);
  const aperto = totaliFatture(sue, dati.fatture);
  const nuova = () => router.push(`/fatture/${nuovaBozza({ clienteId: c.id })}`);

  const dato = (n: string, v: React.ReactNode, mono = false) => (
    <div className="flex gap-3 border-b border-riga py-2 text-[15px] last:border-0">
      <dt className="w-[150px] shrink-0 text-grafite">{n}</dt>
      <dd className={`min-w-0 break-words ${mono ? "num" : ""}`}>{v || <span className="text-matita">—</span>}</dd>
    </div>
  );

  return (
    <>
      <Link href="/clienti" className="mb-3 inline-flex h-10 items-center gap-1.5 text-[15px] text-grafite hover:text-inchiostro">
        <ArrowLeft size={17} /> Clienti
      </Link>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-inchiostro md:text-[32px]">{c.ragioneSociale}</h1>
          <p className="mt-1 text-[15.5px] text-grafite">{c.comune} ({c.provincia}){c.referente ? ` · referente ${c.referente}` : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Bottone taglia="l" icona={<PencilSimple size={19} />} onClick={() => setModifica(true)}>Modifica dati</Bottone>
          <Bottone variante="primario" taglia="l" icona={<FilePlus size={20} />} onClick={nuova}>Nuova fattura</Bottone>
        </div>
      </header>

      <dl className="grid grid-cols-1 overflow-hidden rounded-l bg-bianco ring-1 ring-riga sm:grid-cols-3">
        <div className="px-4 py-4">
          <dt className="occhiello">Fatturato {anno}</dt>
          <dd className="mt-1 text-[24px] font-semibold"><Cifra>{euro(tAnno.emesso)}</Cifra></dd>
          <dd className="text-[14px] text-grafite">{tPrec.emesso ? <>nel {Number(anno) - 1}: <span className="num">{euro(tPrec.emesso)}</span></> : `${sue.filter((f) => f.tipo === "TD01" && f.numero !== null && f.data.startsWith(anno)).length} fatture nell'anno, note di credito tolte`}</dd>
        </div>
        <div className="border-riga px-4 py-4 max-sm:border-t sm:border-l">
          <dt className="occhiello">Da incassare</dt>
          <dd className="mt-1 text-[24px] font-semibold text-inchiostro"><Cifra evidenzia={aperto.daIncassare > 0}>{euro(aperto.daIncassare)}</Cifra></dd>
          <dd className="text-[14px] text-grafite">{aperto.aperte ? `${aperto.aperte} ${aperto.aperte === 1 ? "fattura aperta" : "fatture aperte"}` : "Niente in sospeso."}</dd>
        </div>
        <div className="border-riga px-4 py-4 max-sm:border-t sm:border-l">
          <dt className="occhiello">Di cui scaduto</dt>
          <dd className={`mt-1 text-[24px] font-semibold ${aperto.scaduto ? "text-rosso-testo" : "text-grafite"}`}><Cifra>{euro(aperto.scaduto)}</Cifra></dd>
          <dd className="text-[14px] text-grafite">{aperto.scaduto ? "Il sollecito lo trovi dentro la fattura." : "Paga puntuale."}</dd>
        </div>
      </dl>

      <div className="mt-8 grid gap-8 [&>*]:min-w-0 pag:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="storico">
          <h2 id="storico" className="mb-3 text-[20px] font-bold tracking-[-0.015em] text-inchiostro">Fatture e note di credito</h2>
          {!sue.length ? (
            <Vuoto titolo="Ancora nessuna fattura." testo="La prima la fai da qui, oppure trasformando uno scontrino dal banco." azione={<Bottone icona={<FilePlus size={18} />} onClick={nuova}>Nuova fattura</Bottone>} />
          ) : (
            <ul className="divide-y divide-riga border-y border-riga">
              {sue.map((f) => {
                const inc = statoIncasso(f);
                const r = f.tipo === "TD01" ? residuo(f, dati.fatture) : 0;
                return (
                  <li key={f.id}>
                    <Link href={`/fatture/${f.id}`} className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 py-2 hover:bg-giallo-velo/50">
                      <span className="num w-[92px] font-medium text-inchiostro">{numeroLeggibile(f)}</span>
                      <span className="num w-[86px] text-[14.5px] text-grafite">{dataBreve(f.data)}</span>
                      <span className="flex flex-1 flex-wrap gap-1.5">
                        {f.tipo === "TD04" && <Pastiglia tono="bordeaux">nota di credito</Pastiglia>}
                        <Pastiglia tono={STATI_SDI[f.stato].tono}>{STATI_SDI[f.stato].nome}</Pastiglia>
                        {inc === "pagata" && <Pastiglia tono="verde">pagata</Pastiglia>}
                        {inc === "scaduta" && <Pastiglia tono="rosso">scaduta il {dataBreve(f.scadenza)}</Pastiglia>}
                        {inc === "da incassare" && r > 0 && <span className="text-[14px] text-grafite">entro il <span className="num">{dataBreve(f.scadenza)}</span></span>}
                      </span>
                      <span className={`num ml-auto font-medium ${f.tipo === "TD04" ? "text-bordeaux" : ""}`}>{f.tipo === "TD04" ? "−" : ""}{cifre(contoFattura(f).totale)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="fiscali" className="self-start rounded-l bg-bianco p-5 ring-1 ring-riga">
          <h2 id="fiscali" className="mb-2 text-[19px] font-bold tracking-[-0.015em] text-inchiostro">Dati per la fattura</h2>
          <dl>
            {dato("Partita IVA", c.piva, true)}
            {dato("Codice fiscale", c.cf, true)}
            {dato("Codice destinatario", c.codiceDestinatario, true)}
            {dato("PEC", c.pec)}
            {dato("Sede", <>{c.indirizzo}<br />{c.cap} {c.comune} ({c.provincia})</>)}
            {dato("Email", c.email)}
            {dato("Telefono", c.telefono, true)}
          </dl>
        </section>
      </div>

      <Modale aperta={modifica} chiudi={() => setModifica(false)} titolo={`Modifica ${c.ragioneSociale}`} larghezza={640}>
        <ClienteForm iniziale={c} salvato={() => setModifica(false)} annulla={() => setModifica(false)} />
      </Modale>
    </>
  );
}
