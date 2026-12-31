"use client";

import { useEffect, useMemo, useState } from "react";
import { daIncassare, euro, fineMese, mesePrima, nomeMese, ricorrente, scaduta, somma } from "@/lib/studio/calcoli";
import type { NumeriSito } from "@/lib/studio/andamento";
import { useStudio } from "./StudioApp";

/* =============================================================
   "Come sto andando": tutto in una schermata, dal telefono.
   Soldi del mese (incassato, previsione, obiettivo, confronto col
   mese scorso allo stesso giorno), cosa fare adesso, il sito
   (visite, contatti, da dove arrivano) e chi ti fa guadagnare.
   ============================================================= */

const NOMI_SORGENTE: Record<string, string> = { google: "Google", diretto: "Diretto", social: "Instagram e social", google_ads: "Google Ads", altro: "Altri siti" };
const NOMI_CONTATTO: Record<string, string> = { click_whatsapp: "WhatsApp", form_submit: "Modulo", click_email: "Email", click_instagram: "Instagram" };
const NOMI_PASSO: Record<string, string> = { prenota_click: "Tocca “Prenota”", esigenze_scelte: "Dice cosa gli serve", giorno_scelto: "Sceglie il giorno", orario_scelto: "Sceglie l’orario", dati_iniziati: "Inizia a scrivere i dati", prenotazione_inviata: "Prenota" };
const n = (x: number) => x.toLocaleString("it-IT", { useGrouping: "always" } as Intl.NumberFormatOptions);
const nomePagina = (p: string) => (p === "/" ? "Home" : p.replace(/^\//, "").replace(/[-/]/g, " ").replace(/^./, (l) => l.toUpperCase()));

function variazione(ora: number, prima: number): { testo: string; su: boolean | null } {
  if (!prima) return { testo: ora ? "nuovo" : "—", su: ora ? true : null };
  const p = Math.round(((ora - prima) / prima) * 100);
  return { testo: `${p > 0 ? "+" : ""}${p}%`, su: p === 0 ? null : p > 0 };
}
function Freccia({ v, piccola }: { v: { testo: string; su: boolean | null }; piccola?: boolean }) {
  return <span className={`st-num-var${piccola ? " st-num-var-mini" : ""}`} data-su={v.su === null ? undefined : String(v.su)}>{v.su === null ? "" : v.su ? "▲ " : "▼ "}{v.testo}</span>;
}

/** Visite al giorno: area morbida, i giorni con contatti hanno il pallino. */
function Grafico({ giorni }: { giorni: NumeriSito["giorni"] }) {
  const W = 320, H = 92, max = Math.max(4, ...giorni.map((g) => g.visite));
  const x = (i: number) => (i / Math.max(1, giorni.length - 1)) * W, y = (v: number) => H - 6 - (v / max) * (H - 16);
  const linea = giorni.map((g, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(g.visite).toFixed(1)}`).join(" ");
  return (
    <svg className="st-num-grafico" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Visite al giorno, ultimi 30 giorni">
      <defs><linearGradient id="st-num-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c5cff" stopOpacity="0.35" /><stop offset="1" stopColor="#7c5cff" stopOpacity="0" /></linearGradient></defs>
      <path d={`${linea} L${W} ${H} L0 ${H} Z`} fill="url(#st-num-area)" />
      <path d={linea} fill="none" stroke="#7c5cff" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {giorni.map((g, i) => (g.contatti ? <circle key={g.data} cx={x(i)} cy={y(g.visite)} r="3.4" fill="#19c463" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /> : null))}
    </svg>
  );
}

export function Numeri() {
  const { dati, apri, vai } = useStudio();
  const [sito, setSito] = useState<NumeriSito | null>(null);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    let vivo = true;
    const leggi = async () => {
      try {
        const r = await fetch("/api/studio/numeri", { cache: "no-store" });
        const j = (await r.json()) as { ok: boolean; sito?: NumeriSito; errore?: string };
        if (!vivo) return;
        if (j.ok && j.sito) { setSito(j.sito); setErrore(""); } else setErrore(j.errore ?? "Numeri del sito non disponibili.");
      } catch { if (vivo) setErrore("Numeri del sito non disponibili adesso."); }
    };
    void leggi();
    const t = setInterval(() => { if (document.visibilityState === "visible") void leggi(); }, 60_000);
    return () => { vivo = false; clearInterval(t); };
  }, []);

  const soldi = useMemo(() => {
    const oggi = dati.oggi, mese = oggi.slice(0, 7), prec = mesePrima(mese), giorno = oggi.slice(8, 10);
    const pagate = dati.fatture.filter((f) => f.pagataIl);
    const incassato = somma(pagate.filter((f) => f.pagataIl!.startsWith(mese)));
    const stessoGiornoPrima = somma(pagate.filter((f) => f.pagataIl!.startsWith(prec) && f.pagataIl!.slice(8, 10) <= giorno));
    const mesePrimaTot = somma(pagate.filter((f) => f.pagataIl!.startsWith(prec)));
    const aperte = daIncassare(dati.fatture);
    const scadute = aperte.filter((f) => scaduta(f, oggi));
    const entroFine = aperte.filter((f) => f.scadenza <= fineMese(mese));
    const previsione = incassato + somma(entroFine);
    const emesse = dati.fatture.filter((f) => f.emessaIl.startsWith(mese));
    // chi ti fa guadagnare di più negli ultimi 12 mesi
    const da = mesePrima(mese, 11);
    const perCliente = dati.clienti.map((c) => ({ c, tot: somma(pagate.filter((f) => f.clienteId === c.id && f.pagataIl!.slice(0, 7) >= da)) })).filter((x) => x.tot > 0).sort((a, b) => b.tot - a.tot);
    return { mese, incassato, stessoGiornoPrima, mesePrimaTot, aperte, scadute, previsione, emesse, perCliente, ricorrente: ricorrente(dati, mese) };
  }, [dati]);

  const obiettivo = dati.obiettivoMese;
  const perc = obiettivo > 0 ? Math.min(100, Math.round((soldi.incassato / obiettivo) * 100)) : null;
  const percPrev = obiettivo > 0 ? Math.min(100, Math.round((soldi.previsione / obiettivo) * 100)) : null;
  const confronto = variazione(soldi.incassato, soldi.stessoGiornoPrima);
  const conversione = sito && sito.visite ? Math.round((sito.contatti / sito.visite) * 1000) / 10 : 0;
  const conversionePrima = sito && sito.visitePrima ? Math.round((sito.contattiPrima / sito.visitePrima) * 1000) / 10 : 0;

  // cosa fare adesso: al massimo tre cose, le più utili prima
  const consigli: { tono: "rosso" | "viola" | "verde" | "giallo"; titolo: string; testo: string; bottone?: string; fai?: () => void }[] = [];
  if (soldi.scadute.length) consigli.push({ tono: "rosso", titolo: `${euro(somma(soldi.scadute))} scaduti da incassare`, testo: `${soldi.scadute.length === 1 ? "Una ricevuta è scaduta" : `${soldi.scadute.length} ricevute sono scadute`}: un messaggio oggi e di solito pagano in settimana.`, bottone: "Vedi chi", fai: () => vai("conti") });
  if (obiettivo > 0 && soldi.previsione < obiettivo) {
    const manca = obiettivo - soldi.previsione;
    const pacchetto = manca <= 300 ? "una gestione da 300 €" : manca <= 500 ? "una gestione da 500 €" : manca <= 700 ? "una gestione da 700 €" : `${Math.ceil(manca / 500)} gestioni da 500 €`;
    consigli.push({ tono: "viola", titolo: `Mancano ${euro(manca)} all'obiettivo`, testo: `Contando anche quello che deve ancora entrare questo mese. Ti basta ${pacchetto}.`, bottone: "Nuova ricevuta", fai: () => apri({ tipo: "ricevuta" }) });
  } else if (obiettivo > 0) consigli.push({ tono: "verde", titolo: "Obiettivo del mese in tasca", testo: `Con quello che deve ancora entrare arrivi a ${euro(soldi.previsione)}: ${euro(soldi.previsione - obiettivo)} sopra.` });
  else consigli.push({ tono: "giallo", titolo: "Metti un obiettivo del mese", testo: "Così vedi ogni giorno quanto manca e la previsione di fine mese.", bottone: "Imposta", fai: () => apri({ tipo: "obiettivo" }) });
  if (sito && sito.visite >= 20) {
    if (sito.contatti === 0) consigli.push({ tono: "giallo", titolo: `${sito.visite} visite e nessun contatto`, testo: "Il sito viene visto ma nessuno scrive: metti WhatsApp più in vista nella prima schermata." });
    else if (conversione < 2) consigli.push({ tono: "giallo", titolo: `Solo il ${n(conversione)}% delle visite ti contatta`, testo: "Un buon sito di servizi sta tra il 3 e il 5%: prova un'offerta chiara in alto (es. audit gratuito)." });
    else if (sito.contatti > sito.contattiPrima) consigli.push({ tono: "verde", titolo: `${sito.contatti} contatti dal sito, più di prima`, testo: `Il ${n(conversione)}% delle visite ti scrive: quello che stai facendo funziona, continua così.` });
  }

  return (
    <div className="st-pagina st-num">
      <header className="st-pagina-testa"><div><h1>Come sto andando</h1><p>{nomeMese(soldi.mese, true).replace(/^./, (l) => l.toUpperCase())} {soldi.mese.slice(0, 4)}, aggiornato adesso.</p></div></header>

      <section className="st-num-eroe" aria-label="Soldi del mese">
        <div className="st-num-eroe-testa"><small>Incassato a {nomeMese(soldi.mese, true)}</small><Freccia v={confronto} /></div>
        <b className="st-num-cifra">{euro(soldi.incassato)}</b>
        <p className="st-num-sotto">{soldi.stessoGiornoPrima || soldi.mesePrimaTot ? `Il mese scorso a oggi: ${euro(soldi.stessoGiornoPrima)} · in tutto ${euro(soldi.mesePrimaTot)}` : "Il primo mese con i conti nello Studio."}</p>
        {perc !== null ? (
          <div className="st-num-barra" role="progressbar" aria-valuenow={perc} aria-valuemin={0} aria-valuemax={100} aria-label="Verso l'obiettivo">
            <i className="st-num-barra-prev" style={{ width: `${percPrev}%` }} /><i style={{ width: `${perc}%` }} />
          </div>
        ) : null}
        <div className="st-num-eroe-piede">
          <span><small>Previsione fine mese</small><b>{euro(soldi.previsione)}</b></span>
          {obiettivo > 0 ? <span><small>Obiettivo</small><b>{euro(obiettivo)}</b></span> : <button type="button" className="st-link" onClick={() => apri({ tipo: "obiettivo" })}>Metti un obiettivo</button>}
        </div>
      </section>

      <section className="st-num-tessere" aria-label="In breve">
        <button type="button" className="st-num-tessera" data-allarme={soldi.scadute.length > 0 || undefined} onClick={() => vai("conti")}><small>Da incassare</small><b>{euro(somma(soldi.aperte))}</b><span>{soldi.scadute.length ? `${soldi.scadute.length} ${soldi.scadute.length === 1 ? "scaduta" : "scadute"}` : soldi.aperte.length ? "nessuna scaduta" : "tutto incassato"}</span></button>
        <div className="st-num-tessera"><small>Fisso ogni mese</small><b>{euro(soldi.ricorrente)}</b><span>dalle gestioni attive</span></div>
        <button type="button" className="st-num-tessera" onClick={() => apri({ tipo: "ricevuta" })}><small>Ricevute del mese</small><b>{soldi.emesse.length}</b><span>{euro(somma(soldi.emesse))} · + nuova</span></button>
      </section>

      <section className="st-num-blocco" aria-label="Cosa fare adesso">
        <h2>Cosa fare adesso</h2>
        <ul className="st-num-consigli">
          {consigli.slice(0, 3).map((c) => (
            <li key={c.titolo} data-tono={c.tono}>
              <div><b>{c.titolo}</b><p>{c.testo}</p></div>
              {c.bottone && c.fai ? <button type="button" className="st-btn st-btn-mini" onClick={c.fai}>{c.bottone}</button> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="st-num-blocco" aria-label="Il tuo sito">
        <div className="st-num-titolo"><h2>Il tuo sito</h2><small>ultimi 30 giorni</small></div>
        {!sito ? <p className="st-num-vuoto">{errore || "Leggo le visite…"}</p> : sito.visite + sito.visitePrima === 0 ? (
          <p className="st-num-vuoto">Ho appena iniziato a contare le visite di infoapex.eu: i primi numeri arrivano con le prime visite. Le tue non le conto.</p>
        ) : (
          <>
            <div className="st-num-sito">
              <div><small>Visite</small><b>{n(sito.visite)}</b><Freccia v={variazione(sito.visite, sito.visitePrima)} piccola /></div>
              <div><small>Contatti</small><b>{n(sito.contatti)}</b><Freccia v={variazione(sito.contatti, sito.contattiPrima)} piccola /></div>
              <div><small>Ti scrive</small><b>{n(conversione)}%</b><Freccia v={variazione(conversione, conversionePrima)} piccola /></div>
            </div>
            <Grafico giorni={sito.giorni} />
            <p className="st-num-legenda"><i className="st-num-pallino" /> giorni con un contatto · {n(sito.pagine)} pagine viste · {sito.telefono}% da telefono{sito.dal && sito.dal > sito.giorni[0].data ? ` · conto dal ${sito.dal.split("-").reverse().join("/")}` : ""}</p>
            {sito.perTipo.length ? <div className="st-num-chip">{sito.perTipo.map((t) => <span key={t.tipo}><b>{t.n}</b> {NOMI_CONTATTO[t.tipo] ?? t.tipo}</span>)}</div> : null}
            {sito.passi.length ? (
              <>
                <h3>Prenotazione, passo per passo</h3>
                <ul className="st-num-barre">
                  {sito.passi.map((p) => (
                    <li key={p.passo}>
                      <span>{NOMI_PASSO[p.passo] ?? p.passo}</span>
                      <i style={{ width: `${Math.max(4, (p.n / Math.max(1, ...sito.passi.map((x) => x.n))) * 100)}%` }} /><b>{n(p.n)}</b>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <h3>Da dove arrivano</h3>
            <ul className="st-num-barre">
              {sito.sorgenti.map((s) => (
                <li key={s.sorgente}>
                  <span>{NOMI_SORGENTE[s.sorgente] ?? s.sorgente}<small>{s.contatti ? ` · ${s.contatti} contatt${s.contatti === 1 ? "o" : "i"}` : ""}</small></span>
                  <i style={{ width: `${Math.max(4, (s.visite / Math.max(1, sito.sorgenti[0].visite)) * 100)}%` }} /><b>{n(s.visite)}</b>
                </li>
              ))}
            </ul>
            <h3>Pagine più viste</h3>
            <ol className="st-num-pagine">{sito.pagineTop.map((p) => <li key={p.pagina}><span>{nomePagina(p.pagina)}</span><b>{n(p.viste)}</b></li>)}</ol>
          </>
        )}
      </section>

      {soldi.perCliente.length ? (
        <section className="st-num-blocco" aria-label="Chi ti fa guadagnare di più">
          <div className="st-num-titolo"><h2>Chi ti fa guadagnare di più</h2><small>ultimi 12 mesi</small></div>
          <ul className="st-num-barre st-num-clienti">
            {soldi.perCliente.slice(0, 6).map(({ c, tot }) => (
              <li key={c.id}><span>{c.nome}</span><i style={{ width: `${Math.max(4, (tot / soldi.perCliente[0].tot) * 100)}%`, background: c.colore }} /><b>{euro(tot)}</b></li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="st-num-blocco st-num-social" aria-label="Social">
        <div><h2>Instagram e social</h2><p>Follower, crescita e post migliori arrivano qui appena colleghi Instagram su Zernio.</p></div>
        <span className="st-num-presto">presto</span>
      </section>
    </div>
  );
}
