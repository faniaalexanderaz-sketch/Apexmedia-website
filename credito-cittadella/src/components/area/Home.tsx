"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowsLeftRight, CalendarPlus } from "@phosphor-icons/react";
import { CATEGORIE, PROFILI, type Categoria } from "@data/area";
import { consulente } from "@data/consulenti";
import { confronto, euroC, recente } from "@/lib/area/movimenti";
import { useArea, useConto } from "@/lib/area/store";
import { piano, rata } from "@/lib/mutuo";
import { useBanca } from "@/lib/store";
import { dataLunga, nomeMese } from "@/lib/tempo";
import { Ritratto } from "../Ritratto";
import { Tabellone } from "../Tabellone";
import { CartaSvg } from "./CartaSvg";
import { DettaglioMovimento } from "./DettaglioMovimento";
import { IconaCategoria } from "./IconaCategoria";
import { Importo } from "./Importo";
import { RigaMovimento } from "./RigaMovimento";

/** Stato del mutuo a una data: rate pagate, residuo, prossima rata. */
export function statoMutuo(oggi: string) {
  const m = PROFILI.privato.mutuo!;
  const [a0, m0] = m.inizio.split("-").map(Number);
  const [a, me, g] = oggi.split("-").map(Number);
  const pagate = Math.min(m.anni * 12, (a - a0) * 12 + (me - m0) + (g >= 1 ? 1 : 0) - 1);
  const p = piano(m.capitale, m.tan, m.anni);
  const residuo = pagate > 0 ? p[pagate - 1].residuo : m.capitale;
  const prossima = `${me === 12 ? a + 1 : a}-${String(me === 12 ? 1 : me + 1).padStart(2, "0")}-01`;
  return { ...m, pagate, totali: m.anni * 12, residuo, rata: rata(m.capitale, m.tan, m.anni), prossima, piano: p };
}

export function Home() {
  const conto = useConto()!;
  const nascondi = useArea((s) => s.nascondi);
  const setPrecompila = useBanca((s) => s.setPrecompila);
  const router = useRouter();
  const [aperto, setAperto] = useState<string | null>(null);
  const { profilo, movimenti, disponibile, contabile, carte, oggi } = conto;
  const c = consulente(profilo.consulente)!;
  const cfr = useMemo(() => confronto(movimenti, oggi), [movimenti, oggi]);
  const mutuo = profilo.mutuo ? statoMutuo(oggi) : null;
  const selezionato = movimenti.find((m) => m.id === aperto) ?? null;

  const usciteOrdinate = [...cfr.ora.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxUscita = Math.max(1, ...usciteOrdinate.map(([k, v]) => Math.max(v, cfr.prima.get(k) ?? 0)));
  const meseOra = nomeMese(+oggi.slice(5, 7));
  const mesePrima = nomeMese(+cfr.prec.slice(5, 7));
  const frase = cfr.migliore
    ? `Rispetto allo stesso periodo di ${mesePrima} hai speso il ${Math.abs(cfr.migliore.perc)}% ${cfr.migliore.perc < 0 ? "in meno" : "in più"} in ${CATEGORIE[cfr.migliore.cat].nome.toLowerCase()}.`
    : "Le tue uscite sono in linea con il mese scorso.";

  const prenota = () => {
    setPrecompila({
      motivo: profilo.motivoConsulente,
      consulente: profilo.consulente,
      nota: `Richiesta dall'area clienti di ${profilo.nome}.`,
      dati: { nome: profilo.id === "privato" ? profilo.nome : "Roberto Galliano", email: profilo.email, telefono: profilo.telefono },
    });
    router.push("/prenota");
  };

  const saldoTesto = euroC(disponibile).replace(" €", "");

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <p className="occhiello">{dataLunga(oggi)}</p>
        <h1 className="titolo-2 mt-2">{profilo.saluto}</h1>
        <p className="mt-2 text-[0.95rem] text-muto">Ultimo accesso: ieri alle 19:42 da iPhone, Alessandria (dato dimostrativo).</p>
      </header>

      {/* saldo */}
      <section className="su-notte relative mt-8 overflow-hidden rounded-[8px] bg-notte p-6 text-avorio md:p-9" aria-labelledby="t-saldo">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="t-saldo" className="text-[1rem] text-avorio/80">
              Saldo disponibile · {profilo.conti[0].nome}
            </h2>
            <p className="mt-3 flex items-baseline gap-2 text-[clamp(2rem,6vw,3.4rem)] leading-none">
              <span className="importo" data-nascosto={nascondi || undefined}>
                {nascondi ? <span className="sr-only">importo nascosto</span> : null}
                <span aria-hidden={nascondi || undefined}>
                  <Tabellone valore={saldoTesto} etichetta="Saldo disponibile in euro" className="[&_.palette]:bg-notte-2" />
                </span>
              </span>
              <span className="font-serif text-[0.6em] text-ottone-chiaro">€</span>
            </p>
            <p className="mt-4 text-[1rem] text-avorio/85">
              Saldo contabile <Importo c={contabile} className="font-semibold text-avorio" /> · {profilo.conti[0].iban}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/area-clienti/bonifico" className="btn btn-ottone">
              <ArrowsLeftRight size={20} weight="light" aria-hidden /> Fai un bonifico
            </Link>
            <Link href="/area-clienti/movimenti" className="btn btn-secondario">
              Movimenti
            </Link>
          </div>
        </div>
      </section>

      {/* rapporti */}
      <section className="mt-10" aria-labelledby="t-rapporti">
        <h2 id="t-rapporti" className="titolo-3">
          I tuoi rapporti
        </h2>
        <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {profilo.deposito && (
            <li className="foglio p-5">
              <p className="text-[0.95rem] text-muto">{profilo.conti[1].nome}</p>
              <p className="mt-1 font-serif text-[1.7rem] text-notte">
                <Importo c={profilo.deposito.capitale + 60_000} />
              </p>
              <p className="cifre mt-1 text-[0.9rem] text-muto">
                Tasso {profilo.deposito.tasso.toLocaleString("it-IT")}% lordo · scade il {dataLunga(profilo.deposito.scadenza)}
              </p>
            </li>
          )}
          {profilo.fido && (
            <li className="foglio p-5">
              <p className="text-[0.95rem] text-muto">Fido di cassa</p>
              <p className="mt-1 font-serif text-[1.7rem] text-notte">
                <Importo c={profilo.fido.accordato - profilo.fido.utilizzato} />
                <span className="ml-2 font-sans text-[0.9rem] text-muto">disponibili</span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-pietra" aria-hidden>
                <div className="h-full rounded-full bg-notte" style={{ width: `${(profilo.fido.utilizzato / profilo.fido.accordato) * 100}%` }} />
              </div>
              <p className="mt-2 text-[0.9rem] text-muto">
                Usati <Importo c={profilo.fido.utilizzato} /> su <Importo c={profilo.fido.accordato} />
              </p>
            </li>
          )}
          {mutuo && (
            <li className="foglio p-5">
              <p className="text-[0.95rem] text-muto">Mutuo casa · TAN fisso {mutuo.tan.toLocaleString("it-IT")}%</p>
              <p className="mt-1 font-serif text-[1.7rem] text-notte">
                <Importo c={Math.round(mutuo.residuo * 100)} />
                <span className="ml-2 font-sans text-[0.9rem] text-muto">da restituire</span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-pietra" aria-hidden>
                <div className="h-full rounded-full bg-ottone" style={{ width: `${(1 - mutuo.residuo / mutuo.capitale) * 100}%` }} />
              </div>
              <p className="mt-2 text-[0.9rem] text-muto">
                Prossima rata <Importo c={Math.round(mutuo.rata * 100)} /> il {dataLunga(mutuo.prossima)}
              </p>
              <Link href="/area-clienti/mutuo" className="link mt-3 inline-block text-[0.95rem]">
                Dettaglio del mutuo
              </Link>
            </li>
          )}
          {profilo.carte.map((k) => (
            <li key={k.id} className="foglio flex items-center gap-4 p-5">
              <CartaSvg c={k} spenta={carte[k.id].bloccata || carte[k.id].persa} className="w-28 shrink-0" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-notte">{k.nome}</p>
                <p className="text-[0.9rem] text-muto">
                  **** {k.ultime} · {carte[k.id].persa ? "bloccata per sempre" : carte[k.id].bloccata ? "bloccata" : "attiva"}
                </p>
                <Link href="/area-clienti/carte" className="link mt-1 inline-block text-[0.95rem]">
                  Gestisci
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {/* ultimi movimenti */}
        <section aria-labelledby="t-ultimi">
          <div className="flex items-baseline justify-between">
            <h2 id="t-ultimi" className="titolo-3">
              Ultimi movimenti
            </h2>
            <Link href="/area-clienti/movimenti" className="link inline-flex items-center gap-1 text-[0.95rem]">
              Vedi tutti <ArrowRight size={16} weight="light" aria-hidden />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-pietra border-y border-pietra">
            {movimenti.slice(0, 5).map((m) => (
              <li key={m.id} className={recente(m) ? "movimento-nuovo" : ""}>
                <RigaMovimento m={m} apri={(x) => setAperto(x.id)} />
              </li>
            ))}
          </ul>
        </section>

        {/* uscite del mese */}
        <section aria-labelledby="t-uscite">
          <h2 id="t-uscite" className="titolo-3">
            Uscite di {meseOra}
          </h2>
          <p className="mt-2 text-[1rem] text-notte">{frase}</p>
          <ul className="mt-5 space-y-4" aria-label={`Uscite per categoria a ${meseOra}, con il confronto di ${mesePrima} allo stesso giorno`}>
            {usciteOrdinate.map(([k, v]) => {
              const p = cfr.prima.get(k as Categoria) ?? 0;
              return (
                <li key={k}>
                  <div className="flex items-center justify-between gap-3 text-[0.95rem]">
                    <span className="flex items-center gap-2">
                      <IconaCategoria c={k as Categoria} className="h-5 w-5 text-ottone-testo" />
                      {CATEGORIE[k as Categoria].nome}
                    </span>
                    <Importo c={v} className="font-semibold text-notte" />
                  </div>
                  <div className="relative mt-1.5 h-2.5 rounded-full bg-pietra" aria-hidden>
                    <div className="barra-uscita h-full rounded-full bg-notte" style={{ transform: `scaleX(${v / maxUscita})` }} />
                    {p > 0 && <span className="absolute -top-1 -bottom-1 w-[2px] bg-ottone" style={{ left: `${(p / maxUscita) * 100}%` }} title={`${mesePrima}: ${euroC(p)}`} />}
                  </div>
                  <span className="sr-only">
                    {mesePrima}: {euroC(p)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-[0.875rem] text-muto">
            <span aria-hidden className="inline-block h-3 w-[2px] bg-ottone" /> stesso periodo di {mesePrima}
          </p>
        </section>
      </div>

      {/* consulente */}
      <section className="foglio mt-10 flex flex-wrap items-center gap-6 p-6 md:p-8" aria-labelledby="t-consulente">
        <Ritratto c={c} className="h-20 w-20 shrink-0" />
        <div className="min-w-[14rem] flex-1">
          <h2 id="t-consulente" className="text-[0.95rem] text-muto">
            Il tuo consulente
          </h2>
          <p className="titolo-3 mt-1">{c.nome}</p>
          <p className="text-[0.95rem] text-ottone-testo">{c.ruolo} · Filiale di Alessandria Centro</p>
        </div>
        <button type="button" className="btn btn-primario" onClick={prenota}>
          <CalendarPlus size={20} weight="light" aria-hidden /> Prenota un appuntamento
        </button>
      </section>

      <DettaglioMovimento m={selezionato} chiudi={() => setAperto(null)} categorie={Object.keys(CATEGORIE) as Categoria[]} />
    </div>
  );
}
