"use client";

// Anagrafica cliente business con le validazioni vere: P.IVA con cifra di controllo, CF, codice destinatario o PEC,
// CAP, provincia. Gli errori compaiono quando si esce dal campo o quando si prova a salvare.

import { useState } from "react";
import { Campo } from "@/components/ui/Campo";
import { Bottone } from "@/components/ui/Bottone";
import { normalizzaPiva, validaCap, validaCf, validaCodiceDestinatario, validaPiva, validaProvincia } from "@/lib/fiscal/validazioni";
import { salvaCliente } from "@/lib/repo";
import type { Cliente } from "@/lib/tipi";

export const clienteVuoto = (): Cliente => ({ id: "", ragioneSociale: "", piva: "", cf: "", codiceDestinatario: "", pec: "", indirizzo: "", cap: "", comune: "", provincia: "", email: "", telefono: "", referente: "" });

export function erroriCliente(c: Cliente) {
  return {
    ragioneSociale: c.ragioneSociale.trim().length < 2 ? "Scrivi la ragione sociale come in visura (es. Tanaro Logistica S.r.l.)." : null,
    piva: validaPiva(c.piva),
    cf: validaCf(c.cf || c.piva),
    codiceDestinatario: validaCodiceDestinatario(c.codiceDestinatario, c.pec),
    indirizzo: c.indirizzo.trim().length < 3 ? "Serve l'indirizzo della sede (via e numero)." : null,
    cap: validaCap(c.cap),
    comune: c.comune.trim().length < 2 ? "Scrivi il comune." : null,
    provincia: validaProvincia(c.provincia),
  };
}

export function ClienteForm({ iniziale, salvato, annulla }: { iniziale?: Cliente; salvato: (id: string) => void; annulla?: () => void }) {
  const [c, setC] = useState<Cliente>(iniziale ?? clienteVuoto());
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const [tentato, setTentato] = useState(false);
  const err = erroriCliente(c);
  const mostra = (k: keyof typeof err) => ((toccati[k] || tentato) ? err[k] : null);
  const set = (k: keyof Cliente) => (e: React.ChangeEvent<HTMLInputElement>) => setC((x) => ({ ...x, [k]: e.target.value }));
  const blur = (k: string) => () => setToccati((t) => ({ ...t, [k]: true }));
  const valido = Object.values(err).every((x) => !x);

  const salva = (e: React.FormEvent) => {
    e.preventDefault();
    setTentato(true);
    if (!valido) {
      document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    const piva = normalizzaPiva(c.piva);
    const id = salvaCliente({
      ...c,
      piva,
      cf: (c.cf || piva).toUpperCase().replace(/\s/g, ""),
      codiceDestinatario: (c.codiceDestinatario || "0000000").toUpperCase(),
      provincia: c.provincia.toUpperCase(),
      pec: c.pec?.trim() || undefined,
    });
    salvato(id);
  };

  return (
    <form onSubmit={salva} noValidate className="grid gap-4 sm:grid-cols-6">
      <Campo className="sm:col-span-6" etichetta="Ragione sociale" value={c.ragioneSociale} onChange={set("ragioneSociale")} onBlur={blur("ragioneSociale")} errore={mostra("ragioneSociale")} autoComplete="organization" />
      <Campo className="sm:col-span-3" etichetta="Partita IVA" mono inputMode="numeric" maxLength={13} value={c.piva} onChange={set("piva")} onBlur={blur("piva")} errore={mostra("piva")} aiuto="11 cifre, senza IT davanti." />
      <Campo className="sm:col-span-3" etichetta="Codice fiscale" mono maxLength={16} value={c.cf} onChange={set("cf")} onBlur={blur("cf")} errore={mostra("cf")} placeholder="Uguale alla P.IVA" aiuto="Lascia vuoto se è uguale alla partita IVA." />
      <Campo className="sm:col-span-2" etichetta="Codice destinatario" mono maxLength={7} value={c.codiceDestinatario} onChange={set("codiceDestinatario")} onBlur={blur("codiceDestinatario")} errore={mostra("codiceDestinatario")} aiuto="7 caratteri. Se non c'è, usa la PEC." />
      <Campo className="sm:col-span-4" etichetta="PEC (se manca il codice)" type="email" value={c.pec ?? ""} onChange={set("pec")} onBlur={blur("codiceDestinatario")} placeholder="amministrazione@pec.azienda.it" />
      <Campo className="sm:col-span-6" etichetta="Indirizzo della sede" value={c.indirizzo} onChange={set("indirizzo")} onBlur={blur("indirizzo")} errore={mostra("indirizzo")} autoComplete="street-address" />
      <Campo className="sm:col-span-2" etichetta="CAP" mono inputMode="numeric" maxLength={5} value={c.cap} onChange={set("cap")} onBlur={blur("cap")} errore={mostra("cap")} />
      <Campo className="sm:col-span-3" etichetta="Comune" value={c.comune} onChange={set("comune")} onBlur={blur("comune")} errore={mostra("comune")} />
      <Campo className="sm:col-span-1" etichetta="Prov." mono maxLength={2} value={c.provincia} onChange={set("provincia")} onBlur={blur("provincia")} errore={mostra("provincia")} />
      <Campo className="sm:col-span-3" etichetta="Email amministrazione" type="email" value={c.email ?? ""} onChange={set("email")} />
      <Campo className="sm:col-span-3" etichetta="Telefono (per i solleciti su WhatsApp)" type="tel" value={c.telefono ?? ""} onChange={set("telefono")} />
      <Campo className="sm:col-span-6" etichetta="Referente" value={c.referente ?? ""} onChange={set("referente")} />
      {tentato && !valido && <p className="text-[14px] text-rosso-testo sm:col-span-6" role="alert">Alcuni dati non vanno: li trovi segnati in rosso. Senza dati fiscali corretti lo SdI scarterebbe la fattura.</p>}
      <div className="flex justify-end gap-2 sm:col-span-6">
        {annulla && <Bottone variante="quieto" taglia="l" onClick={annulla}>Annulla</Bottone>}
        <Bottone type="submit" variante="primario" taglia="l">{iniziale?.id ? "Salva modifiche" : "Salva cliente"}</Bottone>
      </div>
    </form>
  );
}
