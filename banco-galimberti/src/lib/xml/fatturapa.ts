// FatturaPA (tracciato FPR12, versione 1.2.x) strutturalmente corretto: FatturaElettronicaHeader e Body.
// DEMO: il file porta la dicitura in un commento e nella Causale, e non viene trasmesso a nessuno.

import { calcolaFattura, NATURE } from "@/lib/fiscal/calcoli";
import { puntoDecimale } from "@/lib/fiscal/importi";
import type { Cliente, Fattura, Negozio } from "@/lib/tipi";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const t = (tag: string, v: string | number | undefined, ind = "") => (v === undefined || v === "" ? "" : `${ind}<${tag}>${esc(String(v))}</${tag}>\n`);
const aliq = (a: number) => `${a}.00`;
const qta = (mill: number) => `${Math.floor(mill / 1000)}.${String(mill % 1000).padStart(3, "0")}00`.replace(/(\.\d{2,}?)0+$/, "$1");
const prezzoUnit = (cent: number) => `${puntoDecimale(cent)}`;

export function progressivoInvio(f: Fattura) {
  return (f.nomeFile?.split("_")[1]?.replace(".xml", "") ?? `${f.anno % 100}${String(f.numero ?? 0).padStart(3, "0")}`).slice(0, 10);
}

export function nomeFileXml(f: Fattura, n: Negozio) {
  return f.nomeFile ?? `IT${n.piva}_${progressivoInvio(f)}.xml`;
}

export function fatturaXml(f: Fattura, n: Negozio, c: Cliente): string {
  const conto = calcolaFattura(f.righe, f.impostaFissata);
  const numero = `${f.anno}/${String(f.numero ?? 0).padStart(4, "0")}`;
  const usaPec = !c.codiceDestinatario || c.codiceDestinatario === "0000000";
  const sp = (k: number) => "  ".repeat(k);
  let x = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  x += `<!-- DEMO – documento senza valore fiscale. Generato dalla demo "Banco" di Apex Media: non è stato trasmesso allo SdI. -->\n`;
  x += `<p:FatturaElettronica versione="FPR12" xmlns:ds="http://www.w3.org/2000/09/xmldsig#" xmlns:p="http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2 http://www.fatturapa.gov.it/export/fatturazione/sdi/fatturapa/v1.2/Schema_del_file_xml_FatturaPA_versione_1.2.xsd">\n`;
  x += `${sp(1)}<FatturaElettronicaHeader>\n`;
  x += `${sp(2)}<DatiTrasmissione>\n${sp(3)}<IdTrasmittente>\n${t("IdPaese", "IT", sp(4))}${t("IdCodice", n.piva, sp(4))}${sp(3)}</IdTrasmittente>\n`;
  x += t("ProgressivoInvio", progressivoInvio(f), sp(3)) + t("FormatoTrasmissione", "FPR12", sp(3)) + t("CodiceDestinatario", usaPec ? "0000000" : c.codiceDestinatario, sp(3));
  if (usaPec) x += t("PECDestinatario", c.pec, sp(3));
  x += `${sp(2)}</DatiTrasmissione>\n`;
  x += `${sp(2)}<CedentePrestatore>\n${sp(3)}<DatiAnagrafici>\n${sp(4)}<IdFiscaleIVA>\n${t("IdPaese", "IT", sp(5))}${t("IdCodice", n.piva, sp(5))}${sp(4)}</IdFiscaleIVA>\n${t("CodiceFiscale", n.cf, sp(4))}`;
  x += `${sp(4)}<Anagrafica>\n${t("Denominazione", n.ragioneSociale, sp(5))}${sp(4)}</Anagrafica>\n${t("RegimeFiscale", n.regimeFiscale, sp(4))}${sp(3)}</DatiAnagrafici>\n`;
  x += `${sp(3)}<Sede>\n${t("Indirizzo", n.indirizzo, sp(4))}${t("CAP", n.cap, sp(4))}${t("Comune", n.comune, sp(4))}${t("Provincia", n.provincia, sp(4))}${t("Nazione", "IT", sp(4))}${sp(3)}</Sede>\n`;
  x += `${sp(3)}<Contatti>\n${t("Telefono", n.telefono.replace(/\s/g, ""), sp(4))}${t("Email", n.email, sp(4))}${sp(3)}</Contatti>\n${sp(2)}</CedentePrestatore>\n`;
  x += `${sp(2)}<CessionarioCommittente>\n${sp(3)}<DatiAnagrafici>\n${sp(4)}<IdFiscaleIVA>\n${t("IdPaese", "IT", sp(5))}${t("IdCodice", c.piva, sp(5))}${sp(4)}</IdFiscaleIVA>\n${t("CodiceFiscale", c.cf, sp(4))}`;
  x += `${sp(4)}<Anagrafica>\n${t("Denominazione", c.ragioneSociale, sp(5))}${sp(4)}</Anagrafica>\n${sp(3)}</DatiAnagrafici>\n`;
  x += `${sp(3)}<Sede>\n${t("Indirizzo", c.indirizzo, sp(4))}${t("CAP", c.cap, sp(4))}${t("Comune", c.comune, sp(4))}${t("Provincia", c.provincia, sp(4))}${t("Nazione", "IT", sp(4))}${sp(3)}</Sede>\n${sp(2)}</CessionarioCommittente>\n`;
  x += `${sp(1)}</FatturaElettronicaHeader>\n`;

  x += `${sp(1)}<FatturaElettronicaBody>\n${sp(2)}<DatiGenerali>\n${sp(3)}<DatiGeneraliDocumento>\n`;
  x += t("TipoDocumento", f.tipo, sp(4)) + t("Divisa", "EUR", sp(4)) + t("Data", f.data, sp(4)) + t("Numero", numero, sp(4));
  if (conto.bollo) x += `${sp(4)}<DatiBollo>\n${t("BolloVirtuale", "SI", sp(5))}${t("ImportoBollo", puntoDecimale(conto.bollo), sp(5))}${sp(4)}</DatiBollo>\n`;
  x += t("ImportoTotaleDocumento", puntoDecimale(conto.totale), sp(4));
  x += t("Causale", "DEMO – documento senza valore fiscale", sp(4));
  if (f.note) x += t("Causale", f.note.slice(0, 200), sp(4));
  x += `${sp(3)}</DatiGeneraliDocumento>\n`;
  if (f.tipo === "TD04" && f.collegataA) x += `${sp(3)}<DatiFattureCollegate>\n${t("IdDocumento", (f.note?.match(/\d{4}\/\d{4}/) ?? [""])[0], sp(4))}${sp(3)}</DatiFattureCollegate>\n`;
  x += `${sp(2)}</DatiGenerali>\n${sp(2)}<DatiBeniServizi>\n`;
  f.righe.forEach((r, i) => {
    x += `${sp(3)}<DettaglioLinee>\n${t("NumeroLinea", i + 1, sp(4))}${t("Descrizione", r.descrizione.slice(0, 1000), sp(4))}${t("Quantita", qta(r.quantita), sp(4))}${t("UnitaMisura", r.unitaMisura, sp(4))}${t("PrezzoUnitario", prezzoUnit(r.prezzo), sp(4))}`;
    if (r.scontoPerc) x += `${sp(4)}<ScontoMaggiorazione>\n${t("Tipo", "SC", sp(5))}${t("Percentuale", `${r.scontoPerc}.00`, sp(5))}${sp(4)}</ScontoMaggiorazione>\n`;
    x += t("PrezzoTotale", puntoDecimale(conto.righe[i].totale), sp(4)) + t("AliquotaIVA", aliq(r.aliquota), sp(4));
    if (r.aliquota === 0) x += t("Natura", r.natura ?? "N2.2", sp(4));
    x += `${sp(3)}</DettaglioLinee>\n`;
  });
  for (const v of conto.riepilogo) {
    x += `${sp(3)}<DatiRiepilogo>\n${t("AliquotaIVA", aliq(v.aliquota), sp(4))}`;
    if (v.natura) x += t("Natura", v.natura, sp(4));
    x += t("ImponibileImporto", puntoDecimale(v.imponibile), sp(4)) + t("Imposta", puntoDecimale(v.imposta), sp(4));
    if (!v.natura) x += t("EsigibilitaIVA", "I", sp(4));
    else x += t("RiferimentoNormativo", NATURE[v.natura].lunga.slice(0, 100), sp(4));
    x += `${sp(3)}</DatiRiepilogo>\n`;
  }
  x += `${sp(2)}</DatiBeniServizi>\n`;
  if (f.tipo === "TD01") {
    x += `${sp(2)}<DatiPagamento>\n${t("CondizioniPagamento", "TP02", sp(3))}${sp(3)}<DettaglioPagamento>\n${t("ModalitaPagamento", f.modalita, sp(4))}${t("DataScadenzaPagamento", f.scadenza, sp(4))}${t("ImportoPagamento", puntoDecimale(conto.totale), sp(4))}`;
    if (f.modalita === "MP05") x += t("IBAN", n.iban, sp(4));
    x += `${sp(3)}</DettaglioPagamento>\n${sp(2)}</DatiPagamento>\n`;
  }
  x += `${sp(1)}</FatturaElettronicaBody>\n</p:FatturaElettronica>\n`;
  return x;
}
