"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CORSI, NOME_ABBONAMENTO, PREZZO_ABBONAMENTO } from "@/data/catalogo";
import { dataBreve, euro, giorniTra, oggi, piuGiorni } from "@/lib/date";
import { ingressiRimasti, renewSubscription, statoAbbonamento, updateMemberNote, type StatoAbbonamento } from "@/lib/repo";
import type { Dati, Iscritto, TipoAbbonamento } from "@/lib/tipi";
import { linkWhatsApp, messaggioRinnovo } from "@/lib/whatsapp";
import { useDati } from "@/components/ui/Avvio";
import { Conferma, Finestra } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { StatoBadge } from "@/components/ui/StatoBadge";
import { toast } from "@/components/ui/Toast";
import { Testata } from "./Shell";

type Ordine = "nome" | "scadenza" | "presenze" | "iscritto";
const FILTRI: { id: StatoAbbonamento | "tutti"; label: string }[] = [
  { id: "tutti", label: "Tutti" },
  { id: "attivo", label: "Attivi" },
  { id: "inScadenza", label: "In scadenza" },
  { id: "scaduto", label: "Scaduti" },
];

function presenze30(d: Dati, id: string) {
  const g = oggi();
  const dal = piuGiorni(g, -30);
  return d.lezioni.filter((l) => l.data >= dal && l.data < g && l.iscritti.includes(id)).length;
}

export function Iscritti() {
  const dati = useDati();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState<StatoAbbonamento | "tutti">("tutti");
  const [ordine, setOrdine] = useState<Ordine>("scadenza");
  const [verso, setVerso] = useState<1 | -1>(1);
  const [aperto, setAperto] = useState<string | null>(null);

  useEffect(() => {
    const id = params.get("id");
    if (id) setAperto(id);
  }, [params]);

  const righe = useMemo(() => {
    if (!dati) return [];
    const g = oggi();
    return dati.iscritti.map((m) => ({ m, stato: statoAbbonamento(m, g), pres: presenze30(dati, m.id) }));
  }, [dati]);

  if (!dati) return null;
  const conteggi = Object.fromEntries(FILTRI.map((f) => [f.id, f.id === "tutti" ? righe.length : righe.filter((r) => r.stato === f.id).length]));
  const testo = q.trim().toLowerCase();
  const visibili = righe
    .filter((r) => (filtro === "tutti" || r.stato === filtro) && (!testo || `${r.m.nome} ${r.m.cognome} ${r.m.telefono}`.toLowerCase().includes(testo)))
    .sort((a, b) => {
      const v =
        ordine === "nome"
          ? `${a.m.cognome}${a.m.nome}`.localeCompare(`${b.m.cognome}${b.m.nome}`, "it")
          : ordine === "scadenza"
            ? a.m.abbonamento.scadenza.localeCompare(b.m.abbonamento.scadenza)
            : ordine === "presenze"
              ? a.pres - b.pres
              : a.m.iscrittoIl.localeCompare(b.m.iscrittoIl);
      return v * verso;
    });

  const ordina = (o: Ordine) => {
    if (o === ordine) setVerso((v) => (v === 1 ? -1 : 1));
    else {
      setOrdine(o);
      setVerso(o === "presenze" || o === "iscritto" ? -1 : 1);
    }
  };
  const th = (o: Ordine, label: string, destra = false) => (
    <th scope="col" aria-sort={ordine === o ? (verso === 1 ? "ascending" : "descending") : "none"} className={`py-2 font-medium ${destra ? "text-right" : "text-left"}`}>
      <button className={`inline-flex min-h-[36px] items-center gap-1 rounded px-1 hover:text-grafite ${ordine === o ? "text-grafite" : ""}`} onClick={() => ordina(o)}>
        {label}
        <Icona nome="giu" size={14} className={`transition-transform ${ordine === o ? (verso === -1 ? "" : "rotate-180") : "opacity-30"}`} />
      </button>
    </th>
  );
  const membro = aperto ? dati.iscritti.find((m) => m.id === aperto) : undefined;

  return (
    <>
      <Testata titolo="Iscritti" sotto={`${conteggi.attivo + conteggi.inScadenza} con abbonamento valido, ${conteggi.inScadenza} in scadenza nei prossimi 7 giorni.`} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-[320px]">
          <Icona nome="cerca" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-grafite-3" />
          <label htmlFor="cerca" className="sr-only">
            Cerca per nome o telefono
          </label>
          <input id="cerca" type="search" className="campo pl-10" placeholder="Cerca per nome o telefono" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Stato dell'abbonamento">
          {FILTRI.map((f) => (
            <button key={f.id} role="radio" aria-checked={filtro === f.id} className="chip" onClick={() => setFiltro(f.id)}>
              {f.label} <span className="num opacity-70">{conteggi[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="carta mt-4 overflow-hidden">
        {/* Tabella su schermi larghi */}
        <table className="hidden w-full text-[0.92rem] md:table">
          <thead className="border-b border-linea bg-gesso/60 text-[0.82rem] text-grafite-2">
            <tr>
              <th className="w-4" />
              {th("nome", "Nome")}
              <th scope="col" className="py-2 text-left font-medium">
                Abbonamento
              </th>
              <th scope="col" className="py-2 text-left font-medium">
                Stato
              </th>
              {th("scadenza", "Scadenza")}
              {th("presenze", "Presenze 30 gg", true)}
              {th("iscritto", "Con noi dal", true)}
              <th className="w-4" />
            </tr>
          </thead>
          <tbody>
            {visibili.map(({ m, stato, pres }) => (
              <tr key={m.id} className="cursor-pointer border-b border-linea last:border-0 hover:bg-gesso" onClick={() => setAperto(m.id)}>
                <td />
                <td className="py-2.5">
                  <button className="text-left font-semibold hover:underline" onClick={(e) => (e.stopPropagation(), setAperto(m.id))}>
                    {m.cognome} {m.nome}
                  </button>
                  <span className="num block text-[0.8rem] text-grafite-3">{m.telefono}</span>
                </td>
                <td>
                  {NOME_ABBONAMENTO[m.abbonamento.tipo]}
                  {m.abbonamento.tipo === "dieci" && <span className="num block text-[0.8rem] text-grafite-3">{ingressiRimasti(m)} ingressi</span>}
                </td>
                <td>
                  <StatoBadge stato={stato} piccolo />
                </td>
                <td className="num">{dataBreve(m.abbonamento.scadenza)}</td>
                <td className="num text-right">{pres}</td>
                <td className="num text-right">{dataBreve(m.iscrittoIl)}</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
        {/* Elenco su telefono */}
        <ul className="divide-y divide-linea md:hidden">
          {visibili.map(({ m, stato, pres }) => (
            <li key={m.id}>
              <button className="flex w-full items-center gap-3 p-3 text-left" onClick={() => setAperto(m.id)}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {m.cognome} {m.nome}
                  </span>
                  <span className="block text-[0.82rem] text-grafite-2">
                    {NOME_ABBONAMENTO[m.abbonamento.tipo]} · scade <span className="num">{dataBreve(m.abbonamento.scadenza)}</span> · <span className="num">{pres}</span> presenze
                  </span>
                </span>
                <StatoBadge stato={stato} piccolo />
              </button>
            </li>
          ))}
        </ul>
        {visibili.length === 0 && (
          <div className="p-8 text-center">
            <p className="font-semibold">Nessun iscritto trovato.</p>
            <p className="mt-1 text-grafite-2">{testo ? `Nessun nome o telefono contiene “${q.trim()}”. Controlla come l'hai scritto.` : "Nessuno in questo stato. Cambia filtro per vedere gli altri."}</p>
          </div>
        )}
      </div>

      {membro && (
        <SchedaIscritto
          m={membro}
          dati={dati}
          onChiudi={() => {
            setAperto(null);
            if (params.get("id")) router.replace("/gestionale/iscritti");
          }}
        />
      )}
    </>
  );
}

function SchedaIscritto({ m, dati, onChiudi }: { m: Iscritto; dati: Dati; onChiudi: () => void }) {
  const [note, setNote] = useState(m.note);
  const [rinnovo, setRinnovo] = useState<TipoAbbonamento | null>(null);
  useEffect(() => setNote(m.note), [m.id, m.note]);
  const g = oggi();
  const stato = statoAbbonamento(m, g);
  const a = m.abbonamento;
  const lezioni = dati.lezioni.filter((l) => l.iscritti.includes(m.id) && l.data < g).sort((x, y) => (x.data < y.data ? 1 : -1));
  const prossime = dati.lezioni.filter((l) => l.iscritti.includes(m.id) && l.data >= g).sort((x, y) => (x.data + x.ora < y.data + y.ora ? -1 : 1));
  const pagamenti = dati.pagamenti.filter((p) => p.iscritto === m.id);
  const lead = m.daLead ? dati.lead.find((l) => l.id === m.daLead) : undefined;

  return (
    <Finestra
      aperta
      tipo="lato"
      larghezza={560}
      onChiudi={onChiudi}
      titolo={`${m.nome} ${m.cognome}`}
      sottotitolo={
        <span className="flex flex-wrap items-center gap-2">
          <StatoBadge stato={stato} piccolo /> Con noi dal <span className="num">{dataBreve(m.iscrittoIl)}</span>
          {lead && <span>· contatto da {lead.fonte}</span>}
        </span>
      }
    >
      <div className="grid gap-6">
        <div className="grid grid-cols-2 gap-2">
          <a href={linkWhatsApp(messaggioRinnovo(m, dati.firma), m.telefono, m.telefonoVero)} target="_blank" rel="noopener" className="btn btn-primario">
            <Icona nome="chat" size={18} /> Ricorda il rinnovo
          </a>
          <a href={`tel:${m.telefono.replace(/\s/g, "")}`} className="btn btn-bordo text-grafite">
            <Icona nome="telefono" size={18} /> <span className="num">{m.telefono}</span>
          </a>
        </div>

        <section className="rounded-[var(--radius-m)] bg-gesso p-4" aria-labelledby="s-abb">
          <h3 id="s-abb" className="occhiello text-grafite-2">
            Abbonamento
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-y-2 text-[0.92rem] sm:grid-cols-4">
            <p>
              <span className="block text-[0.78rem] text-grafite-2">Tipo</span>
              <span className="font-semibold">{NOME_ABBONAMENTO[a.tipo]}</span>
            </p>
            <p>
              <span className="block text-[0.78rem] text-grafite-2">Inizio</span>
              <span className="num">{dataBreve(a.inizio)}</span>
            </p>
            <p>
              <span className="block text-[0.78rem] text-grafite-2">Scadenza</span>
              <span className="num font-semibold">{dataBreve(a.scadenza)}</span>
            </p>
            <p>
              <span className="block text-[0.78rem] text-grafite-2">{a.tipo === "dieci" ? "Ingressi" : "Giorni"}</span>
              <span className="num font-semibold">{a.tipo === "dieci" ? `${ingressiRimasti(m)} / ${a.ingressiTotali}` : Math.max(0, giorniTra(g, a.scadenza))}</span>
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["mensile", "trimestrale", "dieci"] as TipoAbbonamento[]).map((t) => (
              <button key={t} className="btn btn-s btn-bordo text-grafite" onClick={() => setRinnovo(t)}>
                Rinnova {NOME_ABBONAMENTO[t].toLowerCase()} · <span className="num">{euro(PREZZO_ABBONAMENTO[t])}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="s-pres">
          <h3 id="s-pres" className="font-semibold">
            Presenze <span className="num font-normal text-grafite-2">· {lezioni.length} nelle ultime 5 settimane</span>
          </h3>
          {prossime.length > 0 && (
            <p className="mt-1 text-[0.88rem] text-grafite-2">
              Prenotato:{" "}
              {prossime
                .slice(0, 3)
                .map((l) => `${CORSI[l.corso].nome} ${dataBreve(l.data).replace(/ \d{4}$/, "")} ${l.ora}`)
                .join(" · ")}
            </p>
          )}
          {lezioni.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {lezioni.slice(0, 14).map((l) => (
                <li key={l.id} className="rounded-full bg-gesso px-2.5 py-1 text-[0.78rem]">
                  {CORSI[l.corso].nome} <span className="num text-grafite-2">{dataBreve(l.data).replace(/ \d{4}$/, "")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-[0.9rem] text-grafite-2">Nessuna presenza nelle ultime settimane. Vale una telefonata.</p>
          )}
        </section>

        <section aria-labelledby="s-pag">
          <h3 id="s-pag" className="font-semibold">
            Pagamenti
          </h3>
          {pagamenti.length ? (
            <table className="mt-2 w-full text-[0.9rem]">
              <tbody>
                {pagamenti.slice(0, 8).map((p) => (
                  <tr key={p.id} className="border-b border-linea">
                    <td className="num py-1.5">{dataBreve(p.data)}</td>
                    <td className="py-1.5">{NOME_ABBONAMENTO[p.tipo]}</td>
                    <td className="py-1.5 text-grafite-2">{p.metodo}</td>
                    <td className="num py-1.5 text-right font-semibold">{euro(p.importo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-1 text-[0.9rem] text-grafite-2">Nessun pagamento negli ultimi sei mesi.</p>
          )}
        </section>

        <section aria-labelledby="s-note">
          <label id="s-note" htmlFor="note" className="font-semibold">
            Note per i trainer
          </label>
          <textarea id="note" className="campo mt-2 min-h-[90px]" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Infortuni, obiettivi, preferenze di orario" />
          <button
            className="btn btn-s btn-scuro mt-2"
            disabled={note === m.note}
            onClick={() => {
              updateMemberNote(m.id, note);
              toast("Note salvate.");
            }}
          >
            Salva note
          </button>
        </section>
      </div>
      <Conferma
        aperta={!!rinnovo}
        titolo="Registrare il rinnovo?"
        testo={rinnovo ? `${m.nome} ${m.cognome}: ${NOME_ABBONAMENTO[rinnovo]}, ${euro(PREZZO_ABBONAMENTO[rinnovo])} pagati oggi. L'importo entra negli incassi del mese.` : ""}
        conferma="Registra il pagamento"
        onAnnulla={() => setRinnovo(null)}
        onConferma={() => {
          renewSubscription(m.id, rinnovo!);
          toast(`Rinnovo registrato: ${euro(PREZZO_ABBONAMENTO[rinnovo!])}.`);
          setRinnovo(null);
        }}
      />
    </Finestra>
  );
}
