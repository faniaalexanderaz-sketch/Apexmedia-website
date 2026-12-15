"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BASI, CATEGORIE_INGREDIENTI, FINITURE, IMPASTI, INGREDIENTI, MAX_INGREDIENTI, ingrediente } from "@/data/ingredienti";
import { voceMenu } from "@/data/menu";
import type { CategoriaIngrediente, Ricetta } from "@/data/tipi";
import { useBarraBasso } from "@/lib/barra";
import { alternaIngrediente, avvisi, descriviRicetta, dettaglioPrezzo, puoAggiungere, RICETTA_VUOTA } from "@/lib/pizza";
import { disponibile, proposta } from "@/lib/pizzaiolo";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { CoperchioCartone } from "../Cartone";
import { IcoDado, IcoFreccia, IcoIndietro, IcoSpunta } from "../Icone";
import { Pizza } from "../pizza/Pizza";
import { IconaIngrediente } from "../pizza/Pezzo";
import { Prezzo } from "../Prezzo";

type Passo = "impasto" | "base" | "ingredienti" | "finitura" | "nome";
const PASSI: { id: Passo; nome: string }[] = [
  { id: "impasto", nome: "Impasto" },
  { id: "base", nome: "Base" },
  { id: "ingredienti", nome: "Ingredienti" },
  { id: "finitura", nome: "A crudo" },
  { id: "nome", nome: "Nome" },
];

/** Posizioni degli adesivi con gli avvisi attorno alla pizza. */
const POSTI_ADESIVI = [
  "left-0 top-[4%] -rotate-6",
  "right-0 top-[12%] rotate-3",
  "left-[2%] bottom-[10%] rotate-2",
  "right-[2%] bottom-[4%] -rotate-3",
];

export function Configuratore() {
  const router = useRouter();
  const params = useSearchParams();
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const salvaPizza = useTondo((s) => s.salvaPizza);
  const avvisa = useTondo((s) => s.avvisa);
  const apriCassetto = useTondo((s) => s.apriCassetto);
  const ridotto = useReducedMotion();

  const [ricetta, setRicetta] = useState<Ricetta>(RICETTA_VUOTA);
  const [nome, setNome] = useState("");
  const [origine, setOrigine] = useState<string | undefined>();
  const [rigaId, setRigaId] = useState<string | undefined>();
  const [passo, setPasso] = useState<Passo>("impasto");
  const [categoria, setCategoria] = useState<CategoriaIngrediente>("formaggi");
  const [limite, setLimite] = useState<{ id: string; n: number } | null>(null);
  const [mese, setMese] = useState(12);
  const [dettaglioAperto, setDettaglioAperto] = useState(false);
  const [caricata, setCaricata] = useState(false);

  useBarraBasso(92);

  useEffect(() => setMese(new Date().getMonth() + 1), []);

  // Precarica: ?riga=… (modifica dal carrello) oppure ?pizza=… (dal menu)
  const parRiga = params.get("riga");
  const parPizza = params.get("pizza");
  useEffect(() => {
    if (!pronto || caricata) return;
    if (parRiga) {
      const r = righe.find((x) => x.id === parRiga);
      if (r && r.tipo === "pizza") {
        setRicetta(r.pizza.ricetta);
        setNome(r.pizza.nome);
        setOrigine(r.pizza.origine);
        setRigaId(r.id);
        setPasso("ingredienti");
      }
    } else if (parPizza) {
      const v = voceMenu(parPizza);
      if (v?.ricetta) {
        setRicetta(v.ricetta);
        setNome(v.nome);
        setOrigine(v.id);
        setPasso("ingredienti");
      }
    }
    setCaricata(true);
  }, [pronto, caricata, parRiga, parPizza, righe]);

  const prezzo = useMemo(() => dettaglioPrezzo({ ricetta, origine }), [ricetta, origine]);
  const listaAvvisi = useMemo(() => avvisi(ricetta), [ricetta]);
  const indice = PASSI.findIndex((p) => p.id === passo);
  const origineVoce = origine ? voceMenu(origine) : undefined;

  function tocca(id: string) {
    const esito = puoAggiungere(ricetta, id);
    if (!esito.ok) {
      setLimite({ id, n: (limite?.n ?? 0) + 1 });
      avvisa(esito.motivo);
      return;
    }
    setLimite(null);
    setRicetta((r) => alternaIngrediente(r, id));
  }

  function chiediAlPizzaiolo() {
    const p = proposta(mese, Math.random, nome);
    setRicetta(p.ricetta);
    setNome(p.nome);
    setOrigine(undefined);
    setLimite(null);
    avvisa(`Il pizzaiolo propone: ${p.nome}`);
  }

  function aggiungi() {
    const nomeFinale = nome.trim() || origineVoce?.nome || "La tua pizza";
    salvaPizza({ ricetta, nome: nomeFinale, origine }, rigaId);
    if (rigaId) {
      avvisa(`${nomeFinale}: modifiche salvate`);
      router.push("/");
      apriCassetto(true);
    } else {
      avvisa(`${nomeFinale} nel carrello`);
      apriCassetto(true);
    }
  }

  function ricomincia() {
    setRicetta(RICETTA_VUOTA);
    setNome("");
    setOrigine(undefined);
    setRigaId(undefined);
    setPasso("impasto");
    setLimite(null);
    if (parRiga || parPizza) router.replace("/componi");
  }

  const testoBottone = rigaId ? "Salva le modifiche" : "Aggiungi al carrello";

  return (
    <div className="lg:grid lg:min-h-[calc(100dvh-68px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      {/* ---------- Palco: la pizza ---------- */}
      <section
        className="relative overflow-hidden bg-[var(--color-pistacchio)] px-4 pt-6 pb-8 lg:sticky lg:top-[68px] lg:h-[calc(100dvh-68px)] lg:px-10 lg:py-10"
        aria-label="La tua pizza"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="occhiello">{origineVoce ? `Parti dalla ${origineVoce.nome}` : rigaId ? "Stai modificando" : "Componi la tua"}</p>
            <h1 className="titolo titolo-m mt-1 max-w-[16ch]">{nome.trim() || "Una pizza senza nome (per ora)"}</h1>
          </div>
          <button
            type="button"
            onClick={chiediAlPizzaiolo}
            className="adesivo relative z-10 h-[104px] w-[104px] flex-none bg-[var(--color-oltremare)] p-2 text-[0.78rem] text-[var(--color-crema)] transition-transform hover:scale-105 md:h-[124px] md:w-[124px] md:text-[0.9rem]"
            style={{ ["--r" as string]: "8deg" }}
          >
            <span className="flex flex-col items-center gap-1">
              <IcoDado size={22} />
              Fai decidere al pizzaiolo
            </span>
          </button>
        </div>

        <div className="relative mx-auto mt-2 aspect-square w-full max-w-[min(560px,82vw)] lg:max-w-[min(600px,72vh)]">
          <Pizza ricetta={ricetta} className="h-full w-full" titolo={`Anteprima: ${descriviRicetta(ricetta)}`} />
          <div aria-live="polite" className="contents">
            <AnimatePresence>
              {listaAvvisi.slice(0, 4).map((a, i) => (
                <motion.p
                  key={a.id}
                  initial={ridotto ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  className={`absolute max-w-[min(250px,62%)] rounded-[16px] border-[2.5px] border-[var(--color-nero)] px-3 py-2 text-[0.86rem] leading-snug font-semibold shadow-[0_4px_0_rgb(26_26_26/0.25)] ${a.tono === "info" ? "bg-[var(--color-crema)]" : "bg-[var(--color-pesca)]"} ${POSTI_ADESIVI[i]}`}
                >
                  {a.testo}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ---------- Pannello ---------- */}
      <section className="bg-[var(--color-crema)] px-4 pt-6 pb-36 lg:px-10 lg:pt-10 lg:pb-12" aria-label="Scelte">
        <nav aria-label="Passi">
          <ol className="senza-barra -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
            {PASSI.map((p, i) => {
              const attivo = p.id === passo;
              const fatto = i < indice;
              return (
                <li key={p.id} className="flex-none">
                  <button
                    type="button"
                    onClick={() => setPasso(p.id)}
                    aria-current={attivo ? "step" : undefined}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-full pr-4 pl-1.5 font-semibold transition-colors ${attivo ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : "bg-white ring-2 ring-black/15 hover:ring-[var(--color-nero)]"}`}
                  >
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full font-[family-name:var(--font-titolo)] text-[0.85rem] font-bold ${attivo ? "bg-[var(--color-pesca)] text-[var(--color-nero)]" : fatto ? "bg-[var(--color-pistacchio)]" : "bg-[var(--color-cartone)]"}`}
                      aria-hidden="true"
                    >
                      {fatto ? <IcoSpunta size={16} /> : i + 1}
                    </span>
                    {p.nome}
                    {p.id === "ingredienti" && (
                      <span className="text-[0.85rem] opacity-80">
                        {ricetta.ingredienti.length}/{MAX_INGREDIENTI}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-6">
          {passo === "impasto" && (
            <fieldset>
              <legend className="titolo titolo-s mb-1">Che impasto?</legend>
              <p className="mb-4 text-[var(--color-nero-2)]">Tutti maturano 72 ore in cella a 4 °C. Cambia il sapore, non l&apos;attesa.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {IMPASTI.map((i) => (
                  <Scelta
                    key={i.id}
                    nome="impasto"
                    attiva={ricetta.impasto === i.id}
                    onScegli={() => setRicetta((r) => ({ ...r, impasto: i.id }))}
                    titolo={i.nome}
                    nota={i.nota}
                    prezzo={i.sovrapprezzo ? `+${euro(i.sovrapprezzo)}` : "Incluso"}
                    colore={i.colore}
                  />
                ))}
              </div>
            </fieldset>
          )}

          {passo === "base" && (
            <fieldset>
              <legend className="titolo titolo-s mb-1">Rossa, bianca o arancione?</legend>
              <p className="mb-4 text-[var(--color-nero-2)]">La base decide il prezzo di partenza. Il resto lo aggiungi tu.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {BASI.map((b) => {
                  const ok = disponibile(b.id, mese);
                  return (
                    <Scelta
                      key={b.id}
                      nome="base"
                      attiva={ricetta.base === b.id}
                      disabilitata={!ok}
                      onScegli={() => setRicetta((r) => ({ ...r, base: b.id }))}
                      titolo={b.nome}
                      nota={ok ? b.nota : "Torna a ottobre, con le zucche nuove."}
                      prezzo={origineVoce ? (ricetta.base === b.id ? "Scelta" : "") : euro(b.prezzo)}
                      colore={b.colore}
                      etichetta={b.mesi ? "Di stagione" : undefined}
                    />
                  );
                })}
              </div>
            </fieldset>
          )}

          {passo === "ingredienti" && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="titolo titolo-s">Fino a sei ingredienti</h2>
                <p className={`text-[0.95rem] font-semibold ${ricetta.ingredienti.length === MAX_INGREDIENTI ? "text-[var(--color-pomodoro-testo)]" : "text-[var(--color-nero-2)]"}`} aria-live="polite">
                  {ricetta.ingredienti.length === MAX_INGREDIENTI ? "Sei su sei. Pizza piena." : `${ricetta.ingredienti.length} su ${MAX_INGREDIENTI}`}
                </p>
              </div>
              {ricetta.ingredienti.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Sulla pizza">
                  {ricetta.ingredienti.map((id) => {
                    const i = ingrediente(id);
                    if (!i) return null;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => tocca(id)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--color-nero)] py-1 pr-3 pl-1 text-[0.9rem] font-semibold text-[var(--color-crema)]"
                          aria-label={`Togli ${i.nome}`}
                        >
                          <IconaIngrediente forma={i.forma} colore={i.colore} dettaglio={i.dettaglio} id={i.id} size={34} />
                          {i.nome}
                          <span aria-hidden="true" className="ml-0.5 text-lg leading-none">
                            ×
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="senza-barra -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Categorie di ingredienti">
                {CATEGORIE_INGREDIENTI.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={categoria === c.id}
                    aria-controls="lista-ingredienti"
                    onClick={() => setCategoria(c.id)}
                    className={`min-h-12 flex-none rounded-full px-4 font-semibold ${categoria === c.id ? "bg-[var(--color-oltremare)] text-[var(--color-crema)]" : "ring-2 ring-black/15 hover:ring-[var(--color-nero)]"}`}
                  >
                    {c.nome}
                    <span className="ml-1.5 text-[0.85rem] opacity-75">
                      {ricetta.ingredienti.filter((id) => ingrediente(id)?.categoria === c.id).length || ""}
                    </span>
                  </button>
                ))}
              </div>
              <div id="lista-ingredienti" role="tabpanel" aria-label={CATEGORIE_INGREDIENTI.find((c) => c.id === categoria)?.nome}>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {INGREDIENTI.filter((i) => i.categoria === categoria).map((i) => {
                  const scelto = ricetta.ingredienti.includes(i.id);
                  const pieno = !scelto && ricetta.ingredienti.length >= MAX_INGREDIENTI;
                  const giaInRicetta = origineVoce?.ricetta?.ingredienti.includes(i.id);
                  return (
                    <li key={i.id}>
                      <button
                        type="button"
                        aria-pressed={scelto}
                        onClick={() => tocca(i.id)}
                        className={`w-full rounded-[20px] text-left transition-colors ${scelto ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"} ${pieno ? "opacity-55" : ""}`}
                      >
                       <motion.span
                        key={limite?.id === i.id ? limite.n : "fermo"}
                        initial={{ x: 0 }}
                        animate={limite?.id === i.id && !ridotto ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex min-h-[72px] w-full items-center gap-3 p-2.5 pr-3.5"
                       >
                        <IconaIngrediente forma={i.forma} colore={i.colore} dettaglio={i.dettaglio} id={i.id} size={48} />
                        <span className="min-w-0 flex-1">
                          <span className="block leading-tight font-semibold">
                            {i.nome}
                            {i.piccante && <span className="sr-only"> (piccante)</span>}
                          </span>
                          <span className="block text-[0.84rem] leading-snug text-[var(--color-nero-2)]">{i.provenienza}</span>
                        </span>
                        <span className="flex flex-col items-end gap-1">
                          <span className="text-[0.92rem] font-semibold whitespace-nowrap">{giaInRicetta ? "In ricetta" : `+${euro(i.prezzo)}`}</span>
                          <span
                            className={`grid h-7 w-7 place-items-center rounded-full ${scelto ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : "ring-2 ring-black/20"}`}
                            aria-hidden="true"
                          >
                            {scelto && <IcoSpunta size={14} />}
                          </span>
                        </span>
                       </motion.span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              </div>
              <AnimatePresence>
                {limite && ricetta.ingredienti.length >= MAX_INGREDIENTI && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 rounded-[18px] bg-[var(--color-nero)] px-4 py-3 font-semibold text-[var(--color-crema)]"
                  >
                    Sei ingredienti bastano, fidati del pizzaiolo. Per cambiarne uno, toglilo dalla lista qui sopra.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          )}

          {passo === "finitura" && (
            <fieldset>
              <legend className="titolo titolo-s mb-1">A crudo, appena esce dal forno</legend>
              <p className="mb-4 text-[var(--color-nero-2)]">Non contano nei sei ingredienti.</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {FINITURE.map((f) => {
                  const scelta = ricetta.finiture.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={scelta}
                      onClick={() =>
                        setRicetta((r) => ({ ...r, finiture: scelta ? r.finiture.filter((x) => x !== f.id) : [...r.finiture, f.id] }))
                      }
                      className={`flex min-h-[72px] items-center gap-3 rounded-[20px] p-2.5 pr-3.5 text-left ${scelta ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"}`}
                    >
                      <IconaIngrediente forma={f.forma} colore={f.colore} dettaglio={f.dettaglio} id={f.id} size={48} />
                      <span className="min-w-0 flex-1">
                        <span className="block leading-tight font-semibold">{f.nome}</span>
                        <span className="block text-[0.84rem] text-[var(--color-nero-2)]">{f.provenienza}</span>
                      </span>
                      <span className="text-[0.92rem] font-semibold">{f.prezzo ? `+${euro(f.prezzo)}` : "Gratis"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {passo === "nome" && (
            <div className="grid items-start gap-6 sm:grid-cols-[1fr_200px]">
              <div>
                <label htmlFor="nome-pizza" className="titolo titolo-s block">
                  Come la chiamiamo?
                </label>
                <p className="mt-1 mb-3 text-[var(--color-nero-2)]">Lo scriviamo a pennarello sul cartone. Così a casa nessuno sbaglia pizza.</p>
                <input
                  id="nome-pizza"
                  className="campo"
                  value={nome}
                  maxLength={24}
                  placeholder="Es. La Domenica di Marco"
                  onChange={(e) => setNome(e.target.value)}
                  autoComplete="off"
                />
                <p className="mt-1.5 text-[0.85rem] text-[var(--color-nero-2)]">{24 - nome.length} caratteri liberi</p>
              </div>
              <CoperchioCartone nome={nome.trim() || "La tua pizza"} className="mx-auto w-[190px] sm:w-full" />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => setPasso(PASSI[Math.max(0, indice - 1)].id)} disabled={indice === 0} className="btn btn-chiaro btn-piccolo disabled:invisible">
            <IcoIndietro size={18} /> {indice > 0 ? PASSI[indice - 1].nome : "Indietro"}
          </button>
          {indice < PASSI.length - 1 && (
            <button type="button" onClick={() => setPasso(PASSI[indice + 1].id)} className="btn btn-crema btn-piccolo">
              Avanti: {PASSI[indice + 1].nome.toLowerCase()} <IcoFreccia size={18} />
            </button>
          )}
        </div>

        {/* Dettaglio prezzo (desktop) */}
        <div className="mt-8 hidden rounded-[22px] bg-white p-5 ring-2 ring-[var(--color-nero)] lg:block">
          <DettaglioPrezzo voci={prezzo.voci} />
          <div className="mt-4 flex items-center justify-between gap-4 border-t-2 border-dashed border-black/15 pt-4">
            <Prezzo valore={prezzo.totale} className="titolo text-[2rem]" />
            <button type="button" onClick={aggiungi} className="btn btn-blu flex-1 text-[1.02rem]">
              {testoBottone}
            </button>
          </div>
          <button type="button" onClick={ricomincia} className="mt-3 min-h-12 font-semibold underline decoration-2 underline-offset-4">
            Ricomincia da zero
          </button>
        </div>
      </section>

      {/* ---------- Barra in basso (mobile) ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden" style={{ paddingBottom: "var(--sicuro-basso)", background: "var(--color-nero)" }}>
        <AnimatePresence>
          {dettaglioAperto && (
            <motion.div
              id="dettaglio-prezzo"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="absolute inset-x-3 bottom-full mb-2 rounded-[22px] bg-white p-4 ring-[3px] ring-[var(--color-nero)]"
            >
              <DettaglioPrezzo voci={prezzo.voci} />
              <button type="button" onClick={ricomincia} className="mt-2 min-h-12 font-semibold underline decoration-2 underline-offset-4">
                Ricomincia da zero
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-3 px-3 py-3 text-[var(--color-crema)]">
          <button
            type="button"
            onClick={() => setDettaglioAperto((v) => !v)}
            aria-expanded={dettaglioAperto}
            aria-controls="dettaglio-prezzo"
            className="flex min-h-12 flex-col items-start rounded-2xl px-2 text-left"
          >
            <Prezzo valore={prezzo.totale} className="titolo text-[1.35rem] leading-none" />
            <span className="mt-1 text-[0.8rem] underline underline-offset-2">{dettaglioAperto ? "Chiudi dettaglio" : "Vedi dettaglio"}</span>
          </button>
          <button type="button" onClick={aggiungi} className="btn ml-auto flex-1 bg-[var(--color-pomodoro)] text-[1.17rem] font-extrabold text-[var(--color-crema)]">
            {testoBottone}
          </button>
        </div>
      </div>
    </div>
  );
}

function DettaglioPrezzo({ voci }: { voci: { etichetta: string; importo: number; tipo: string }[] }) {
  return (
    <div>
      <p className="occhiello mb-2">Il conto, voce per voce</p>
      <ul className="space-y-1 text-[0.95rem]">
        {voci.map((v, i) => (
          <li key={`${v.etichetta}-${i}`} className={`flex justify-between gap-3 ${v.tipo === "tolto" ? "text-[var(--color-nero-2)]" : ""}`}>
            <span>{v.etichetta}</span>
            <span className="whitespace-nowrap">{v.tipo === "tolto" ? "—" : v.importo === 0 ? "incluso" : v.tipo === "base" ? euro(v.importo) : `+${euro(v.importo)}`}</span>
          </li>
        ))}
      </ul>
      {voci.some((v) => v.tipo === "tolto") && <p className="mt-2 text-[0.82rem] text-[var(--color-nero-2)]">Togliere un ingrediente non fa scendere il prezzo della pizza.</p>}
    </div>
  );
}

function Scelta(props: {
  nome: string;
  attiva: boolean;
  disabilitata?: boolean;
  onScegli: () => void;
  titolo: string;
  nota: string;
  prezzo: string;
  colore: string;
  etichetta?: string;
}) {
  return (
    <label
      className={`relative flex min-h-[88px] cursor-pointer gap-3 rounded-[20px] p-3.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-oltremare)] ${props.attiva ? "bg-[var(--color-pesca)] ring-[3px] ring-[var(--color-nero)]" : "bg-white ring-2 ring-black/10 hover:ring-[var(--color-nero)]"} ${props.disabilitata ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <input type="radio" name={props.nome} className="sr-only" checked={props.attiva} disabled={props.disabilitata} onChange={props.onScegli} />
      <span className="mt-0.5 h-10 w-10 flex-none rounded-full ring-2 ring-[var(--color-nero)]" style={{ background: props.colore }} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">{props.titolo}</span>
          <span className="text-[0.9rem] font-semibold whitespace-nowrap">{props.prezzo}</span>
        </span>
        <span className="mt-0.5 block text-[0.86rem] leading-snug text-[var(--color-nero-2)]">{props.nota}</span>
        {props.etichetta && <span className="chip-tag mt-1.5 bg-[var(--color-pistacchio)]">{props.etichetta}</span>}
      </span>
    </label>
  );
}
