"use client";

import { ArrowCounterClockwise, CheckCircle, Code, FilePdf, PencilSimple, Receipt, WhatsappLogo, EnvelopeSimple, Warning } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Campo } from "@/components/ui/Campo";
import { Modale } from "@/components/ui/Modale";
import { Pastiglia, TitoloPagina } from "@/components/ui/Varie";
import { Editor } from "./Editor";
import { FoglioA4 } from "./FoglioA4";
import { TimelineSdi } from "./Timeline";
import { InputEuro } from "./Input";
import { SPIEGAZIONE_MANCATA } from "@/data/seed";
import { euro } from "@/lib/fiscal/importi";
import { dataBreve, oggi } from "@/lib/date";
import { contoFattura, nomeDocumento, numeroLeggibile, STATI_SDI, statoIncasso } from "@/lib/documenti/fattura";
import { linkSollecitoEmail, linkSollecitoWhatsApp, testoSollecito } from "@/lib/documenti/sollecito";
import { fatturaXml, nomeFileXml } from "@/lib/xml/fatturapa";
import { scarica } from "@/lib/pdf/base";
import { annullaIncasso, getCliente, getFattura, notaDiCredito, segnaIncassata } from "@/lib/repo";
import { useDati } from "@/lib/store";

export function PaginaFattura({ id }: { id: string }) {
  const dati = useDati()!;
  const router = useRouter();
  const f = getFattura(dati, id);
  const [modifica, setModifica] = useState(false);
  const [incasso, setIncasso] = useState(false);
  const [dataInc, setDataInc] = useState(oggi());
  const [importoInc, setImportoInc] = useState(0);
  const [sollecito, setSollecito] = useState(false);

  if (!f) {
    return (
      <div className="max-w-lg">
        <TitoloPagina titolo="Fattura non trovata" sotto="Forse era una bozza eliminata, oppure i dati della demo sono stati azzerati." />
        <Link href="/fatture" className="text-inchiostro underline">Torna alle fatture</Link>
      </div>
    );
  }
  const cliente = getCliente(dati, f.clienteId);
  const conto = contoFattura(f);
  const inc = statoIncasso(f);
  const collegata = f.collegataA ? getFattura(dati, f.collegataA) : undefined;
  const note = dati.fatture.filter((x) => x.collegataA === f.id);

  if (f.stato === "bozza" || modifica) {
    return (
      <>
        <TitoloPagina titolo={f.stato === "scartata" ? `Correggi la ${numeroLeggibile(f)}` : f.tipo === "TD04" ? "Nuova nota di credito" : "Nuova fattura"} sotto={f.daScontrino ? "Precompilata dallo scontrino: stesse righe, IVA già scorporata, totale identico." : undefined} />
        <Editor key={f.id + String(modifica)} iniziale={f} chiudi={modifica ? () => setModifica(false) : undefined} />
      </>
    );
  }

  const pdf = async () => {
    if (!cliente) return;
    const { pdfFattura } = await import("@/lib/pdf/fattura");
    await pdfFattura(f, dati.negozio, cliente);
  };
  const xml = () => cliente && scarica(fatturaXml(f, dati.negozio, cliente), nomeFileXml(f, dati.negozio), "application/xml");
  const sol = cliente ? testoSollecito(f, cliente, dati.negozio) : null;

  return (
    <>
      <TitoloPagina
        titolo={`${nomeDocumento(f)} ${numeroLeggibile(f)}`}
        sotto={
          <>
            {cliente?.ragioneSociale} · {dataBreve(f.data)} · <span className="num font-medium text-nero">{euro(conto.totale)}</span>
          </>
        }
      />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Pastiglia tono={STATI_SDI[f.stato].tono}>{STATI_SDI[f.stato].nome}</Pastiglia>
            {inc === "pagata" && <Pastiglia tono="verde">Pagata il {dataBreve(f.incasso!.data)}</Pastiglia>}
            {inc === "da incassare" && <Pastiglia tono="inchiostro">Da incassare entro il {dataBreve(f.scadenza)}</Pastiglia>}
            {inc === "scaduta" && <Pastiglia tono="rosso">Scaduta il {dataBreve(f.scadenza)}</Pastiglia>}
          </div>

          {f.stato === "scartata" && f.scarto && (
            <section className="rounded-l border-l-[3px] border-rosso bg-rosso-velo p-4" aria-labelledby="scarto">
              <p id="scarto" className="flex items-center gap-2 font-semibold text-rosso-testo"><Warning size={20} weight="fill" /> Scartata dallo SdI · codice {f.scarto.codice}</p>
              <p className="mt-2 text-[16px] font-medium">{f.scarto.titolo}</p>
              <p className="mt-1 text-[15px]">{f.scarto.spiegazione}</p>
              <p className="mt-2 text-[15px]"><strong>Cosa fare:</strong> {f.scarto.comeCorreggere}</p>
              <Bottone variante="primario" taglia="l" className="mt-3" icona={<PencilSimple size={20} />} onClick={() => setModifica(true)}>Correggi e reinvia</Bottone>
            </section>
          )}
          {f.stato === "mancata" && (
            <section className="rounded-l border-l-[3px] border-[#A01F18] bg-giallo-velo p-4">
              <p className="font-semibold">Mancata consegna: niente panico</p>
              <p className="mt-1 text-[15px]">{SPIEGAZIONE_MANCATA}</p>
            </section>
          )}

          <section className="rounded-l bg-bianco p-4 ring-1 ring-riga">
            <h2 className="mb-3 text-[19px] font-bold tracking-[-0.015em] text-inchiostro">Percorso nello SdI</h2>
            <TimelineSdi f={f} />
            {f.idSdi && f.stato !== "inviata" && <p className="mono mt-3 text-[12.5px] text-grafite">Id SdI {f.idSdi} · {f.nomeFile}</p>}
          </section>

          <section className="grid gap-2">
            <div className="grid grid-cols-2 gap-2">
              <Bottone taglia="l" icona={<FilePdf size={20} />} onClick={pdf}>Scarica PDF</Bottone>
              <Bottone taglia="l" icona={<Code size={20} />} onClick={xml}>Scarica XML</Bottone>
            </div>
            {f.tipo === "TD01" && f.stato !== "scartata" && (inc === "pagata" ? (
              <Bottone variante="quieto" taglia="l" icona={<ArrowCounterClockwise size={20} />} onClick={() => annullaIncasso(f.id)}>Segna come non pagata</Bottone>
            ) : (
              <Bottone variante="conferma" taglia="l" icona={<CheckCircle size={20} />} onClick={() => { setImportoInc(conto.totale); setDataInc(oggi()); setIncasso(true); }}>Segna come incassata</Bottone>
            ))}
            {(inc === "da incassare" || inc === "scaduta") && sol && (
              <Bottone taglia="l" icona={<WhatsappLogo size={20} />} onClick={() => setSollecito(true)}>Sollecita il pagamento</Bottone>
            )}
            {f.tipo === "TD01" && (f.stato === "consegnata" || f.stato === "mancata") && (
              <Bottone taglia="l" icona={<Receipt size={20} />} onClick={() => { const nc = notaDiCredito(f.id); if (nc) router.push(`/fatture/${nc}`); }}>Crea nota di credito</Bottone>
            )}
          </section>

          {(collegata || note.length > 0 || f.daScontrino) && (
            <section className="text-[15px]">
              <h2 className="occhiello mb-1">Documenti collegati</h2>
              {collegata && <p>Storna la <Link className="text-inchiostro underline" href={`/fatture/${collegata.id}`}>fattura {numeroLeggibile(collegata)}</Link></p>}
              {note.map((n) => <p key={n.id}><Link className="text-inchiostro underline" href={`/fatture/${n.id}`}>Nota di credito {numeroLeggibile(n)}</Link> ({euro(contoFattura(n).totale)})</p>)}
              {f.daScontrino && <p>Nata da uno scontrino del banco, già pagato.</p>}
            </section>
          )}
        </div>
        <div className="min-w-0">
          <FoglioA4 f={f} cliente={cliente} negozio={dati.negozio} />
        </div>
      </div>

      <Modale
        aperta={incasso}
        chiudi={() => setIncasso(false)}
        titolo={`Incasso della ${numeroLeggibile(f)}`}
        larghezza={420}
        piede={
          <>
            <Bottone variante="quieto" taglia="l" onClick={() => setIncasso(false)}>Annulla</Bottone>
            <Bottone variante="conferma" taglia="l" disabled={importoInc <= 0} onClick={() => { segnaIncassata(f.id, dataInc, importoInc); setIncasso(false); }}>Segna come incassata</Bottone>
          </>
        }
      >
        <div className="grid gap-4">
          <Campo etichetta="Data dell'incasso" type="date" value={dataInc} max={oggi()} onChange={(e) => setDataInc(e.target.value)} />
          <label className="text-[14px] font-medium">Importo ricevuto (€)<InputEuro etichetta="Importo ricevuto" valore={importoInc} cambia={setImportoInc} className="mt-1.5" /></label>
          {importoInc !== conto.totale && importoInc > 0 && <p className="text-[14.5px] text-grafite">Diverso dal totale ({euro(conto.totale)}): resterà annotato così.</p>}
        </div>
      </Modale>

      {sol && cliente && (
        <Modale aperta={sollecito} chiudi={() => setSollecito(false)} titolo="Sollecito di pagamento" larghezza={560}>
          <p className="text-[14px] text-grafite">Oggetto: {sol.oggetto}</p>
          <pre className="mt-2 whitespace-pre-wrap rounded-m bg-bianco p-3 font-sans text-[15px] ring-1 ring-riga">{sol.testo}</pre>
          <div className="mt-4 mb-2 grid gap-2 sm:grid-cols-2">
            <a href={linkSollecitoWhatsApp(sol.testo, cliente.telefono)} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-m bg-bordeaux font-medium text-bianco hover:bg-bordeaux-scuro"><WhatsappLogo size={20} /> Invia su WhatsApp</a>
            <a href={linkSollecitoEmail(cliente.email, sol.oggetto, sol.testo)} className="inline-flex h-12 items-center justify-center gap-2 rounded-m bg-bianco font-medium text-inchiostro ring-1 ring-inset ring-riga-forte hover:ring-inchiostro"><EnvelopeSimple size={20} /> Invia per email</a>
          </div>
        </Modale>
      )}
    </>
  );
}
