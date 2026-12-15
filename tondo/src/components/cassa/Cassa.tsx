"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CAPIENZA_FORNO } from "@/data/locale";
import { voceMenu } from "@/data/menu";
import { SOGLIA_GRATIS, TEMPO_ASPORTO } from "@/data/zone";
import { calcolaTotali, contaPizze, nomeRiga, prezzoUnitario, type Modalita } from "@/lib/carrello";
import { descriviRicetta } from "@/lib/pizza";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { calcolaFasce, oraRoma, type Fasce } from "@/lib/tempo";
import { verificaCodice } from "@/lib/timbri";
import { trovaZona, zonaPerId, type EsitoZona } from "@/lib/zone";
import { Cartone } from "../Cartone";
import { IcoIndietro, IcoSpunta } from "../Icone";

const PASSI = ["Come", "Quando", "Chi", "Pagamento"] as const;

type Errori = Partial<Record<"nome" | "telefono" | "indirizzo", string>>;

export function validaDati(d: { nome: string; telefono: string; indirizzo: string }, modalita: Modalita): Errori {
  const e: Errori = {};
  if (d.nome.trim().length < 2) e.nome = "Scrivi il nome da dire al citofono o al banco.";
  const tel = d.telefono.replace(/[\s./-]/g, "");
  if (!tel) e.telefono = "Serve un numero: ti chiamiamo solo se c'è un problema con l'ordine.";
  else if (!/^(\+39|0039)?(3\d{8,9}|0\d{5,10})$/.test(tel)) e.telefono = "Questo numero non sembra italiano. Controlla le cifre, es. 333 123 4567.";
  if (modalita === "consegna") {
    if (d.indirizzo.trim().length < 5) e.indirizzo = "Scrivi via e numero civico.";
    else if (!/\d/.test(d.indirizzo)) e.indirizzo = "Manca il numero civico.";
  }
  return e;
}

export function Cassa() {
  const router = useRouter();
  const ridotto = useReducedMotion();
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const modalita = useTondo((s) => s.modalita);
  const zonaId = useTondo((s) => s.zona);
  const quartiere = useTondo((s) => s.quartiere);
  const codice = useTondo((s) => s.codice);
  const tessera = useTondo((s) => s.tessera);
  const clienteSalvato = useTondo((s) => s.cliente);
  const impostaModalita = useTondo((s) => s.impostaModalita);
  const impostaZona = useTondo((s) => s.impostaZona);
  const impostaCodice = useTondo((s) => s.impostaCodice);
  const conferma = useTondo((s) => s.confermaOrdine);

  const [passo, setPasso] = useState(0);
  const [testoZona, setTestoZona] = useState("");
  const [esitoZona, setEsitoZona] = useState<EsitoZona>({ stato: "vuoto" });
  const [orario, setOrario] = useState<{ tipo: "asap" | "fascia"; minuti?: number }>({ tipo: "asap" });
  const [dati, setDati] = useState({ nome: "", telefono: "", indirizzo: "", citofono: "" });
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const [pagamento, setPagamento] = useState<"contanti" | "carta">("contanti");
  const [testoCodice, setTestoCodice] = useState("");
  const [erroreCodice, setErroreCodice] = useState("");
  const [fasce, setFasce] = useState<Fasce | null>(null);
  const [invio, setInvio] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);

  // Precompila con i dati dell'ultimo ordine
  useEffect(() => {
    if (!pronto) return;
    setDati((d) => (d.nome || d.telefono ? d : { ...clienteSalvato }));
    if (quartiere) setTestoZona(quartiere === "Frazioni" ? "15122" : quartiere);
  }, [pronto, clienteSalvato, quartiere]);

  const zona = zonaId ? zonaPerId(zonaId) : null;
  const pizze = contaPizze(righe);
  const t = calcolaTotali({ righe, modalita, zona: modalita === "consegna" ? zona : null, pizzaGratis: !!codice });
  const anticipo = modalita === "consegna" ? (zona?.tempo[0] ?? 30) : TEMPO_ASPORTO[0];
  const tempoStimato: [number, number] = modalita === "consegna" ? (zona?.tempo ?? [30, 40]) : TEMPO_ASPORTO;

  useEffect(() => {
    const calcola = () => setFasce(calcolaFasce(oraRoma(), anticipo, pizze));
    calcola();
    const id = window.setInterval(calcola, 60_000);
    return () => window.clearInterval(id);
  }, [anticipo, pizze]);

  // Se la fascia scelta si è riempita (più pizze, altro giorno), si torna a "prima possibile"
  useEffect(() => {
    if (orario.tipo === "fascia" && fasce && !fasce.fasce.find((f) => f.minuti === orario.minuti && !f.piena)) setOrario({ tipo: "asap" });
  }, [fasce, orario]);

  const errori = validaDati(dati, modalita);
  const codiciLiberi = tessera.codici.filter((c) => !c.usato);

  const passoValido = useMemo(() => {
    if (passo === 0) return modalita === "asporto" || (!!zona && t.mancanoPerMinimo === 0);
    if (passo === 1) return !!fasce && fasce.primaPossibile >= 0;
    if (passo === 2) return Object.keys(errori).length === 0;
    return true;
  }, [passo, modalita, zona, t.mancanoPerMinimo, fasce, errori]);

  function vai(n: number) {
    setPasso(n);
    window.requestAnimationFrame(() => {
      titolo.current?.focus();
      titolo.current?.scrollIntoView({ block: "start", behavior: ridotto ? "auto" : "smooth" });
    });
  }

  function avanti() {
    if (passo === 2) setToccati({ nome: true, telefono: true, indirizzo: true });
    if (!passoValido) return;
    vai(Math.min(3, passo + 1));
  }

  function verificaZona(v: string) {
    const e = trovaZona(v);
    setEsitoZona(e);
    if (e.stato === "ok") impostaZona(e.zona.id, e.quartiere);
  }

  function applicaCodice(c: string) {
    const esito = verificaCodice(c, tessera.codici, pizze);
    if (!esito.ok) {
      setErroreCodice(esito.motivo);
      return;
    }
    setErroreCodice("");
    impostaCodice(esito.codice);
    setTestoCodice("");
  }

  function confermaOrdine() {
    if (!fasce || fasce.primaPossibile < 0) return;
    setInvio(true);
    const f = orario.tipo === "fascia" ? fasce.fasce.find((x) => x.minuti === orario.minuti) : fasce.fasce[fasce.primaPossibile];
    const etichettaGiorno = fasce.servizio.offset === 0 ? "Stasera" : fasce.servizio.etichetta[0].toUpperCase() + fasce.servizio.etichetta.slice(1);
    const o = conferma({
      cliente: { nome: dati.nome.trim(), telefono: dati.telefono.trim(), indirizzo: modalita === "consegna" ? dati.indirizzo.trim() : undefined, citofono: dati.citofono.trim() || undefined },
      orario: {
        tipo: orario.tipo,
        etichetta: orario.tipo === "asap" ? `Prima possibile, verso le ${f?.etichetta}` : `Alle ${f?.etichetta}`,
        giorno: etichettaGiorno,
      },
      pagamento,
      tempoStimato,
    });
    router.push(`/ordine/${o.id}`);
  }

  if (!pronto) return <div className="contenitore min-h-[60vh] py-16" aria-busy="true" />;

  if (righe.length === 0 && !invio) {
    return (
      <div className="contenitore grid min-h-[60vh] place-items-center py-16 text-center">
        <div>
          <h1 className="titolo titolo-l">La cassa è pronta, il carrello no.</h1>
          <p className="mx-auto mt-4 max-w-[40ch] text-[var(--color-nero-2)]">Non c&apos;è niente da pagare. Componi una pizza o scegline una dal menu, poi torna qui.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/componi" className="btn btn-blu">
              Componi la tua
            </Link>
            <Link href="/#menu" className="btn btn-crema">
              Apri il menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const errore = (k: keyof Errori) => (toccati[k] ? errori[k] : undefined);

  return (
    <div className="contenitore grid gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
      <div className="min-w-0">
        <ol className="flex gap-1.5" aria-label="Passi della cassa">
          {PASSI.map((p, i) => (
            <li key={p} className="flex-1">
              <button
                type="button"
                disabled={i > passo}
                onClick={() => vai(i)}
                aria-current={i === passo ? "step" : undefined}
                className="flex min-h-12 w-full flex-col justify-center items-start gap-1.5 text-left disabled:cursor-default"
              >
                <span className={`h-2.5 w-full rounded-full ${i < passo ? "bg-[var(--color-pistacchio-scuro)]" : i === passo ? "bg-[var(--color-oltremare)]" : "bg-black/12"}`} aria-hidden="true" />
                <span className={`text-[0.85rem] font-semibold ${i === passo ? "" : "text-[var(--color-nero-2)]"}`}>
                  {i < passo && <IcoSpunta size={12} className="mr-1 inline" />}
                  {p}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <h1 ref={titolo} tabIndex={-1} className="titolo titolo-l mt-8 scroll-mt-28 outline-none">
          {passo === 0 && "Consegna o asporto?"}
          {passo === 1 && "A che ora?"}
          {passo === 2 && "A chi la portiamo?"}
          {passo === 3 && "Come paghi?"}
        </h1>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={passo}
            initial={ridotto ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={ridotto ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="mt-6"
          >
            {passo === 0 && (
              <div>
                <fieldset>
                  <legend className="sr-only">Modalità</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        ["consegna", "Consegna a casa", "Da 2,50 €, gratis sopra i 30 €"],
                        ["asporto", "Asporto al banco", `Pronta in ${TEMPO_ASPORTO[0]}–${TEMPO_ASPORTO[1]} minuti, via dei Martiri 31`],
                      ] as const
                    ).map(([id, nome, nota]) => (
                      <label
                        key={id}
                        className={`flex min-h-[96px] cursor-pointer items-start gap-3 rounded-[22px] p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-oltremare)] ${modalita === id ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"}`}
                      >
                        <input type="radio" name="modalita" className="sr-only" checked={modalita === id} onChange={() => impostaModalita(id)} />
                        <span className={`mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full ring-2 ring-[var(--color-nero)] ${modalita === id ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : "bg-white"}`} aria-hidden="true">
                          {modalita === id && <IcoSpunta size={14} />}
                        </span>
                        <span>
                          <span className="titolo-s block font-[family-name:var(--font-titolo)]">{nome}</span>
                          <span className="mt-1 block text-[0.92rem] text-[var(--color-nero-2)]">{nota}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {modalita === "consegna" && (
                  <div className="mt-6">
                    <label htmlFor="cassa-zona" className="mb-2 block font-semibold">
                      CAP o quartiere
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="cassa-zona"
                        className="campo"
                        value={testoZona}
                        placeholder="Es. Cristo, Spinetta, 15122"
                        onChange={(e) => setTestoZona(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            verificaZona(testoZona);
                          }
                        }}
                        aria-describedby="cassa-zona-esito"
                      />
                      <button type="button" className="btn btn-nero flex-none" onClick={() => verificaZona(testoZona)}>
                        Verifica
                      </button>
                    </div>
                    <div id="cassa-zona-esito" aria-live="polite" className="mt-3">
                      {zona && esitoZona.stato !== "fuori" && esitoZona.stato !== "serve-quartiere" && (
                        <p className="rounded-[18px] bg-[var(--color-pistacchio)]/45 p-4">
                          <strong>
                            {quartiere === "Frazioni" ? "Frazioni" : quartiere} · zona {zona.nome}.
                          </strong>{" "}
                          Consegna {t.consegna ? euro(zona.costo) : "gratis"}, arriva in {zona.tempo[0]}–{zona.tempo[1]} minuti.
                          {t.mancanoPerMinimo > 0 && (
                            <span className="mt-1 block font-semibold text-[var(--color-pomodoro-testo)]">
                              Qui l&apos;ordine minimo è {euro(zona.minimo)}: mancano {euro(t.mancanoPerMinimo)}.
                            </span>
                          )}
                        </p>
                      )}
                      {esitoZona.stato === "serve-quartiere" && <p className="font-semibold">15121 è tutta la città: scrivi il quartiere, es. Cristo o Pista.</p>}
                      {esitoZona.stato === "fuori" && (
                        <p className="rounded-[18px] bg-white p-4 ring-2 ring-[var(--color-nero)]">
                          {esitoZona.testo}{" "}
                          <button type="button" className="font-semibold underline underline-offset-4" onClick={() => impostaModalita("asporto")}>
                            Passa all&apos;asporto
                          </button>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {passo === 1 && fasce && (
              <div>
                {fasce.servizio.offset > 0 && (
                  <p className="mb-4 rounded-[18px] bg-[var(--color-pesca)] p-4 font-semibold">
                    Adesso il forno è spento. Ordini per {fasce.servizio.etichetta}: scegli l&apos;orario e ci pensiamo noi.
                  </p>
                )}
                {pizze > CAPIENZA_FORNO ? (
                  <p className="rounded-[18px] bg-white p-4 ring-2 ring-[var(--color-nero)]">
                    Più di {CAPIENZA_FORNO} pizze in un ordine solo: il forno non ce la fa in un quarto d&apos;ora. Chiamaci allo 0131 000 231 e lo organizziamo insieme.
                  </p>
                ) : (
                  <fieldset>
                    <legend className="mb-3 text-[var(--color-nero-2)]">
                      {modalita === "consegna" ? "Quando arriva a casa" : "Quando passi a ritirarla"}, {fasce.servizio.offset === 0 ? "stasera" : fasce.servizio.etichetta}. Il forno fa {CAPIENZA_FORNO} pizze ogni quarto d&apos;ora.
                    </legend>
                    <label
                      className={`flex min-h-[72px] cursor-pointer items-center gap-3 rounded-[22px] p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-oltremare)] ${orario.tipo === "asap" ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10"}`}
                    >
                      <input type="radio" name="orario" className="sr-only" checked={orario.tipo === "asap"} onChange={() => setOrario({ tipo: "asap" })} />
                      <span className="titolo-s font-[family-name:var(--font-titolo)]">Prima possibile</span>
                      <span className="ml-auto text-right text-[0.95rem]">verso le {fasce.fasce[fasce.primaPossibile]?.etichetta}</span>
                    </label>
                    <p className="mt-6 mb-3 font-semibold">Oppure scegli una fascia</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {fasce.fasce.map((f) => {
                        const scelta = orario.tipo === "fascia" && orario.minuti === f.minuti;
                        return (
                          <label
                            key={f.minuti}
                            className={`relative flex min-h-[64px] flex-col items-center justify-center rounded-[18px] px-1 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-oltremare)] ${f.piena ? "cursor-not-allowed bg-[repeating-linear-gradient(-45deg,#F6E7CF_0_6px,#FFF6E9_6px_12px)] text-[var(--color-nero-2)]" : scelta ? "cursor-pointer bg-[var(--color-nero)] text-[var(--color-crema)]" : "cursor-pointer bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"}`}
                          >
                            <input
                              type="radio"
                              name="orario"
                              className="sr-only"
                              disabled={f.piena}
                              checked={scelta}
                              onChange={() => setOrario({ tipo: "fascia", minuti: f.minuti })}
                              aria-describedby={f.piena ? `pieno-${f.minuti}` : undefined}
                            />
                            <span className={`font-[family-name:var(--font-titolo)] text-[1.05rem] font-bold ${f.piena ? "line-through decoration-2" : ""}`}>{f.etichetta}</span>
                            {f.piena ? (
                              <span id={`pieno-${f.minuti}`} className="text-[0.72rem] leading-tight font-semibold">
                                Forno pieno a quest&apos;ora
                              </span>
                            ) : (
                              f.libere <= 3 && <span className="text-[0.72rem] leading-tight">ancora {f.libere} posti</span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              </div>
            )}

            {passo === 2 && (
              <div className="grid gap-5">
                <Campo
                  id="nome"
                  etichetta="Nome"
                  valore={dati.nome}
                  errore={errore("nome")}
                  onChange={(v) => setDati((d) => ({ ...d, nome: v }))}
                  onBlur={() => setToccati((x) => ({ ...x, nome: true }))}
                  autoComplete="given-name"
                />
                <Campo
                  id="telefono"
                  etichetta="Telefono"
                  aiuto="Ti chiamiamo solo se c'è un problema con l'ordine."
                  valore={dati.telefono}
                  errore={errore("telefono")}
                  onChange={(v) => setDati((d) => ({ ...d, telefono: v }))}
                  onBlur={() => setToccati((x) => ({ ...x, telefono: true }))}
                  autoComplete="tel"
                  tipo="tel"
                  inputMode="tel"
                />
                {modalita === "consegna" && (
                  <>
                    <Campo
                      id="indirizzo"
                      etichetta={`Indirizzo${quartiere && quartiere !== "Frazioni" ? ` (${quartiere})` : ""}`}
                      valore={dati.indirizzo}
                      errore={errore("indirizzo")}
                      onChange={(v) => setDati((d) => ({ ...d, indirizzo: v }))}
                      onBlur={() => setToccati((x) => ({ ...x, indirizzo: true }))}
                      autoComplete="street-address"
                      segnaposto="Via e numero civico"
                    />
                    <Campo
                      id="citofono"
                      etichetta="Citofono e piano (facoltativo)"
                      valore={dati.citofono}
                      onChange={(v) => setDati((d) => ({ ...d, citofono: v }))}
                      segnaposto="Es. Rossi, terzo piano"
                    />
                  </>
                )}
              </div>
            )}

            {passo === 3 && (
              <div>
                <fieldset>
                  <legend className="sr-only">Metodo di pagamento</legend>
                  <div className="grid gap-3">
                    {(
                      [
                        ["contanti", modalita === "consegna" ? "Contanti alla consegna" : "Contanti al ritiro", "Se puoi, prepara l'importo giusto."],
                        ["carta", modalita === "consegna" ? "Carta alla consegna" : "Carta al ritiro", "Bancomat, carte di credito e telefono: il POS lo portiamo noi."],
                      ] as const
                    ).map(([id, nome, nota]) => (
                      <label
                        key={id}
                        className={`flex min-h-[80px] cursor-pointer items-start gap-3 rounded-[22px] p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-oltremare)] ${pagamento === id ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"}`}
                      >
                        <input type="radio" name="pagamento" className="sr-only" checked={pagamento === id} onChange={() => setPagamento(id)} />
                        <span className={`mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full ring-2 ring-[var(--color-nero)] ${pagamento === id ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : "bg-white"}`} aria-hidden="true">
                          {pagamento === id && <IcoSpunta size={14} />}
                        </span>
                        <span>
                          <span className="block font-semibold">{nome}</span>
                          <span className="block text-[0.92rem] text-[var(--color-nero-2)]">{nota}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p className="mt-4 rounded-[18px] border-2 border-dashed border-[var(--color-nero)] p-4 font-semibold">
                  Demo: nessun pagamento. Non ti chiediamo dati della carta e l&apos;ordine non arriva a nessuna pizzeria.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {passo > 0 && (
            <button type="button" className="btn btn-chiaro" onClick={() => vai(passo - 1)}>
              <IcoIndietro size={18} /> Indietro
            </button>
          )}
          {passo < 3 ? (
            <button type="button" className="btn btn-blu ml-auto min-w-[200px]" onClick={avanti} aria-disabled={!passoValido && passo !== 2}>
              Continua
            </button>
          ) : (
            <button type="button" className="btn ml-auto min-h-[60px] min-w-[240px] bg-[var(--color-pomodoro)] text-[1.17rem] font-extrabold text-[var(--color-crema)] shadow-[0_5px_0_#a8301d]" onClick={confermaOrdine} disabled={invio}>
              Conferma l&apos;ordine · {euro(t.totale)}
            </button>
          )}
        </div>
        {passo === 0 && modalita === "consegna" && !zona && <p className="mt-3 text-[0.92rem] text-[var(--color-nero-2)]">Per continuare verifica il CAP o il quartiere.</p>}
        {passo === 1 && fasce && fasce.primaPossibile < 0 && pizze <= CAPIENZA_FORNO && (
          <p className="mt-3 font-semibold text-[var(--color-pomodoro-testo)]">Il forno è pieno per tutta la sera. Prova con meno pizze o chiamaci.</p>
        )}
      </div>

      {/* ---------- Riepilogo nel cartone ---------- */}
      <aside className="lg:sticky lg:top-28 lg:self-start" aria-labelledby="riepilogo-titolo">
        <Cartone
          titolo={
            <h2 id="riepilogo-titolo" className="titolo titolo-m">
              Nel cartone
            </h2>
          }
        >
          <ul className="mt-4 divide-y-2 divide-dashed divide-[var(--color-cartone-scuro)]">
            {righe.map((r) => (
              <li key={r.id} className="flex gap-3 py-3">
                <span className="titolo w-7 flex-none text-[1.05rem]">{r.qta}×</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{nomeRiga(r)}</span>
                  <span className="line-clamp-2 block text-[0.85rem] text-[var(--color-nero-2)]">
                    {r.tipo === "pizza" ? descriviRicetta(r.pizza.ricetta) : voceMenu(r.voceId)?.descrizione}
                  </span>
                  {r.note && <span className="mt-0.5 block text-[0.85rem] font-semibold">Nota: {r.note}</span>}
                </span>
                <span className="font-semibold whitespace-nowrap">{euro(prezzoUnitario(r) * r.qta)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t-2 border-[var(--color-nero)] pt-4">
            {codice ? (
              <p className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--color-pistacchio)]/50 p-3 text-[0.95rem]">
                <span>
                  <strong>Pizza gratis</strong> con {codice}
                </span>
                <button type="button" className="min-h-12 px-2 font-semibold underline underline-offset-4" onClick={() => impostaCodice(null)}>
                  Togli
                </button>
              </p>
            ) : (
              <div>
                {codiciLiberi.length > 0 && (
                  <button type="button" className="btn btn-blu btn-piccolo mb-3 w-full" onClick={() => applicaCodice(codiciLiberi[0].codice)}>
                    Usa la tua pizza gratis ({codiciLiberi[0].codice})
                  </button>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applicaCodice(testoCodice);
                  }}
                >
                  <label htmlFor="codice" className="mb-1.5 block text-[0.92rem] font-semibold">
                    Codice della tessera
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="codice"
                      className="campo min-h-12 py-2 uppercase"
                      value={testoCodice}
                      onChange={(e) => {
                        setTestoCodice(e.target.value);
                        setErroreCodice("");
                      }}
                      placeholder="TONDO-…"
                      aria-invalid={!!erroreCodice}
                      aria-describedby={erroreCodice ? "codice-errore" : undefined}
                      autoComplete="off"
                    />
                    <button type="submit" className="btn btn-nero btn-piccolo flex-none">
                      Applica
                    </button>
                  </div>
                  {erroreCodice && (
                    <p id="codice-errore" className="errore" role="alert">
                      {erroreCodice}
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>

          <dl className="mt-4 space-y-1.5">
            <div className="flex justify-between">
              <dt>Prodotti</dt>
              <dd>{euro(t.subtotale)}</dd>
            </div>
            {t.sconto > 0 && (
              <div className="flex justify-between font-semibold text-[var(--color-pomodoro-testo)]">
                <dt>Pizza gratis</dt>
                <dd>{euro(-t.sconto)}</dd>
              </div>
            )}
            {modalita === "consegna" && (
              <div className="flex justify-between">
                <dt>Consegna</dt>
                <dd>{!zona ? "da calcolare" : t.consegna ? euro(t.consegna) : "Gratis"}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t-2 border-dashed border-[var(--color-cartone-scuro)] pt-2">
              <dt className="titolo text-[1.15rem]">Totale</dt>
              <dd className="titolo text-[1.6rem]">{euro(t.totale)}</dd>
            </div>
          </dl>
          {modalita === "consegna" && t.mancanoPerGratis > 0 && zona && (
            <p className="mt-2 text-[0.9rem] text-[var(--color-nero-2)]">
              Aggiungi {euro(t.mancanoPerGratis)} e la consegna diventa gratis (sopra i {euro(SOGLIA_GRATIS)}).
            </p>
          )}
          <p className="mt-3 text-[0.82rem] text-[var(--color-nero-2)]">
            Allergie? Scrivile nelle note del carrello. La cucina non è certificata per celiaci.
          </p>
        </Cartone>
      </aside>
    </div>
  );
}

function Campo(props: {
  id: string;
  etichetta: string;
  valore: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  errore?: string;
  aiuto?: string;
  autoComplete?: string;
  tipo?: string;
  inputMode?: "tel" | "text";
  segnaposto?: string;
}) {
  const descr = [props.aiuto ? `${props.id}-aiuto` : "", props.errore ? `${props.id}-errore` : ""].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={props.id} className="mb-1.5 block font-semibold">
        {props.etichetta}
      </label>
      <input
        id={props.id}
        className="campo"
        value={props.valore}
        type={props.tipo ?? "text"}
        inputMode={props.inputMode}
        autoComplete={props.autoComplete}
        placeholder={props.segnaposto}
        onChange={(e) => props.onChange(e.target.value)}
        onBlur={props.onBlur}
        aria-invalid={!!props.errore}
        aria-describedby={descr || undefined}
      />
      {props.aiuto && (
        <p id={`${props.id}-aiuto`} className="mt-1 text-[0.86rem] text-[var(--color-nero-2)]">
          {props.aiuto}
        </p>
      )}
      {props.errore && (
        <p id={`${props.id}-errore`} className="errore">
          {props.errore}
        </p>
      )}
    </div>
  );
}
