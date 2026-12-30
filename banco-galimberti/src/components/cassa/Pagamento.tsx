"use client";

// Incasso: contanti (resto con i tagli suggeriti), carta (POS simulato), misto, buono pasto.

import { ArrowLeft, Bank, CreditCard, Money, Ticket, WifiHigh, CheckCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Bottone } from "@/components/ui/Bottone";
import { Tastierino, digitaEuro } from "./Tastierino";
import { calcolaResto, tagliSuggeriti } from "@/lib/fiscal/calcoli";
import { cifre, euro, leggiEuro } from "@/lib/fiscal/importi";
import type { Pagamento as Pag } from "@/lib/tipi";

export type Metodo = "contanti" | "carta" | "misto" | "buono";
export type EsitoIncasso = { pagamenti: Pag[]; contantiRicevuti?: number; resto: number };

const METODI: { id: Metodo; nome: string; tasto?: string; Icona: typeof Money }[] = [
  { id: "contanti", nome: "Contanti", tasto: "F1", Icona: Money },
  { id: "carta", nome: "Carta", tasto: "F2", Icona: CreditCard },
  { id: "misto", nome: "Misto", Icona: Bank },
  { id: "buono", nome: "Buono pasto", Icona: Ticket },
];

export function PannelloPagamento({ totale, metodoIniziale, annulla, conferma }: { totale: number; metodoIniziale: Metodo; annulla: () => void; conferma: (e: EsitoIncasso) => void }) {
  const [metodo, setMetodo] = useState<Metodo>(metodoIniziale);
  const [ricevuti, setRicevuti] = useState("");
  const [carta, setCarta] = useState("");
  const [buoni, setBuoni] = useState(1);
  const [valoreBuono, setValoreBuono] = useState(800);
  const [restoCon, setRestoCon] = useState<"contanti" | "carta">("contanti");
  const [campo, setCampo] = useState<"ricevuti" | "carta">("ricevuti");
  const [pos, setPos] = useState<"fermo" | "attesa" | "ok">("fermo");
  const riduci = useReducedMotion();

  useEffect(() => setMetodo(metodoIniziale), [metodoIniziale]);
  useEffect(() => {
    setRicevuti("");
    setCarta("");
    setPos("fermo");
    setCampo(metodo === "misto" ? "carta" : "ricevuti");
  }, [metodo]);

  const importoBuono = metodo === "buono" ? Math.min(buoni * valoreBuono, totale) : 0;
  const cartaCent = metodo === "carta" ? totale : metodo === "misto" ? leggiEuro(carta) ?? 0 : metodo === "buono" && restoCon === "carta" ? totale - importoBuono : 0;
  const dovutoContanti = Math.max(0, totale - cartaCent - importoBuono);
  const ricevutiCent = metodo === "carta" ? 0 : leggiEuro(ricevuti) ?? (dovutoContanti === 0 ? 0 : -1);
  const esito = useMemo(() => {
    if (metodo === "buono" && buoni * valoreBuono > totale) return { ok: false as const, errore: "I buoni superano il totale: sul buono pasto non si dà resto. Togline uno." };
    return calcolaResto(totale, cartaCent, importoBuono, Math.max(ricevutiCent, 0));
  }, [metodo, buoni, valoreBuono, totale, cartaCent, importoBuono, ricevutiCent]);
  const manca = !esito.ok && "manca" in esito ? esito.manca : undefined;
  const pronto = esito.ok && (dovutoContanti === 0 || ricevutiCent >= 0);
  const serveCarta = cartaCent > 0;

  const chiudi = () => {
    if (!esito.ok) return;
    const pagamenti: Pag[] = [];
    if (importoBuono) pagamenti.push({ metodo: "buono", importo: importoBuono });
    if (cartaCent) pagamenti.push({ metodo: "carta", importo: cartaCent });
    if (dovutoContanti) pagamenti.push({ metodo: "contanti", importo: dovutoContanti });
    conferma({ pagamenti, contantiRicevuti: dovutoContanti ? Math.max(ricevutiCent, dovutoContanti) : undefined, resto: esito.resto });
  };
  const avviaPos = () => {
    setPos("attesa");
    window.setTimeout(() => setPos("ok"), riduci ? 300 : 1700);
  };
  useEffect(() => {
    if (pos !== "ok") return;
    const t = window.setTimeout(chiudi, riduci ? 200 : 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);

  const premi = (t: string) => (campo === "carta" ? setCarta((v) => digitaEuro(v, t)) : setRicevuti((v) => digitaEuro(v, t)));

  // Invio = conferma, come sul tastierino del banco.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Enter" && pronto && pos === "fermo" && (e.target as HTMLElement).tagName !== "BUTTON") {
        e.preventDefault();
        if (serveCarta) avviaPos();
        else chiudi();
      }
      if (/^[0-9,]$/.test(e.key) && (e.target as HTMLElement).tagName !== "INPUT") {
        premi(e.key);
      }
      if (e.key === "Backspace" && (e.target as HTMLElement).tagName !== "INPUT") premi("⌫");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const tagli = tagliSuggeriti(dovutoContanti);
  const usaContanti = metodo !== "carta" && dovutoContanti > 0;

  return (
    <section aria-label="Incasso" className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-riga px-5 py-3">
        <Bottone variante="quieto" taglia="m" icona={<ArrowLeft size={20} />} onClick={annulla} aria-label="Torna agli articoli">
          Articoli
        </Bottone>
        <h2 className="ml-auto text-[16px] text-grafite">
          Da incassare <span className="num ml-2 text-[26px] font-semibold text-inchiostro">{euro(totale)}</span>
        </h2>
      </div>

      <div role="tablist" aria-label="Metodo di pagamento" className="grid grid-cols-4 gap-2 px-5 pt-4">
        {METODI.map(({ id, nome, tasto, Icona }) => (
          <button
            key={id}
            role="tab"
            aria-selected={metodo === id}
            onClick={() => setMetodo(id)}
            className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-l text-[15px] font-medium transition-colors ${
              metodo === id ? "bg-inchiostro text-bianco" : "bg-bianco text-nero ring-1 ring-inset ring-riga-forte hover:ring-inchiostro"
            }`}
          >
            <Icona size={22} weight={metodo === id ? "fill" : "regular"} />
            <span className="leading-tight">{nome}{tasto && <span className={`num ml-1.5 text-[12px] max-md:hidden ${metodo === id ? "text-bianco/75" : "text-grafite"}`}>{tasto}</span>}</span>
          </button>
        ))}
      </div>

      <div className="scrollbar-sottile grid flex-1 content-start gap-4 overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(210px,0.85fr)] px-5 py-4">
        <div className="flex flex-col gap-4">
          {metodo === "buono" && (
            <div className="rounded-l bg-bianco p-4 ring-1 ring-riga">
              <p className="text-[15px] font-medium">Buoni pasto</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-m ring-1 ring-riga-forte">
                  <button className="h-14 w-14 text-[24px]" onClick={() => setBuoni((b) => Math.max(1, b - 1))} aria-label="Un buono in meno">−</button>
                  <span className="num w-10 text-center text-[22px]" aria-live="polite">{buoni}</span>
                  <button className="h-14 w-14 text-[24px]" onClick={() => setBuoni((b) => b + 1)} aria-label="Un buono in più">+</button>
                </div>
                <span className="text-grafite">da</span>
                {[529, 700, 800].map((v) => (
                  <button key={v} onClick={() => setValoreBuono(v)} aria-pressed={valoreBuono === v} className={`num h-14 rounded-m px-4 text-[16px] ${valoreBuono === v ? "bg-inchiostro text-bianco" : "bg-carta-3"}`}>
                    {cifre(v)} €
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[15px]">Coperto dai buoni: <span className="num font-semibold">{euro(importoBuono)}</span> · il resto si paga con</p>
              <div className="mt-2 flex gap-2">
                {(["contanti", "carta"] as const).map((m) => (
                  <button key={m} onClick={() => setRestoCon(m)} aria-pressed={restoCon === m} className={`h-12 rounded-m px-4 text-[15.5px] font-medium capitalize ${restoCon === m ? "bg-inchiostro text-bianco" : "bg-carta-3"}`}>{m}</button>
                ))}
              </div>
            </div>
          )}

          {metodo === "misto" && (
            <button onClick={() => setCampo("carta")} className={`rounded-l bg-bianco p-4 text-left ring-inset ${campo === "carta" ? "ring-2 ring-inchiostro" : "ring-1 ring-riga"}`}>
              <span className="text-[14px] text-grafite">Sulla carta</span>
              <span className="num block text-[34px] font-medium">{carta || "0"} €</span>
              <span className="text-[14px] text-grafite">Il resto in contanti: <span className="num">{euro(Math.max(0, totale - (leggiEuro(carta) ?? 0)))}</span></span>
            </button>
          )}

          {usaContanti && (
            <button onClick={() => setCampo("ricevuti")} className={`rounded-l bg-bianco p-4 text-left ring-inset ${campo === "ricevuti" ? "ring-2 ring-inchiostro" : "ring-1 ring-riga"}`}>
              <span className="text-[14px] text-grafite">Contanti ricevuti · dovuti <span className="num">{euro(dovutoContanti)}</span></span>
              <span className="num block text-[34px] font-medium leading-tight">{ricevuti || "0"} €</span>
            </button>
          )}

          {usaContanti && (
            <div className="flex flex-wrap gap-2 max-md:grid max-md:grid-cols-4 max-md:[&>button]:min-w-0 max-md:[&>button]:px-1" aria-label="Importi rapidi">
              <button onClick={() => { setCampo("ricevuti"); setRicevuti(cifre(dovutoContanti).replace(/\./g, "")); }} className="num h-14 rounded-m bg-carta-3 px-4 text-[16px] font-medium hover:bg-riga">
                <span className="font-sans">Esatto</span>
              </button>
              {tagli.map((t) => (
                <button key={t} onClick={() => { setCampo("ricevuti"); setRicevuti(String(t / 100)); }} className="num h-14 min-w-20 rounded-m bg-bianco px-4 text-[17px] font-medium ring-1 ring-inset ring-riga-forte hover:ring-inchiostro">
                  {t / 100} €
                </button>
              ))}
            </div>
          )}

          {metodo === "carta" && (
            <div className="grid flex-1 place-items-center rounded-l bg-bianco p-6 ring-1 ring-riga">
              <Pos stato={pos} importo={totale} />
            </div>
          )}

          {/* Esito: resto o quanto manca */}
          <div aria-live="polite" className="md:min-h-[76px]">
            {usaContanti && esito.ok && ricevutiCent >= 0 && (
              <p className="rounded-l bg-verde-velo px-4 py-3 text-verde">
                <span className="block text-[16px] font-medium">Resto da dare</span>
                <span className="num block whitespace-nowrap text-[36px] font-semibold leading-tight"><span className="evidenzia">{euro(esito.resto)}</span></span>
              </p>
            )}
            {manca !== undefined && ricevutiCent >= 0 && <p className="rounded-l bg-rosso-velo px-4 py-3 text-[16px] font-medium text-rosso-testo">Mancano <span className="num">{euro(manca)}</span>: chiedi il resto dei contanti o passa a Misto.</p>}
            {!esito.ok && manca === undefined && <p className="rounded-l bg-rosso-velo px-4 py-3 text-[16px] text-rosso-testo">{esito.errore}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {metodo !== "carta" && (usaContanti || metodo === "misto") && <Tastierino premi={premi} />}
          <div className="max-md:sticky max-md:-bottom-4 max-md:bg-carta max-md:pb-4 max-md:pt-2">
            {serveCarta && pos === "fermo" ? (
              <Bottone variante="primario" taglia="cassa" className="w-full" disabled={!pronto} onClick={avviaPos} icona={<CreditCard size={24} />}>
                Invia <span className="num">{euro(cartaCent)}</span> al POS
              </Bottone>
            ) : (
              <Bottone variante="primario" taglia="cassa" className="w-full" disabled={!pronto || pos === "attesa"} onClick={chiudi}>
                Chiudi scontrino
              </Bottone>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Pos({ stato, importo }: { stato: "fermo" | "attesa" | "ok"; importo: number }) {
  const riduci = useReducedMotion();
  return (
    <div className="flex flex-col items-center text-center" aria-live="polite">
      <div className="relative grid h-40 w-28 place-items-start justify-center rounded-[18px] bg-nero pt-4 shadow-[var(--ombra-foglio)]">
        <div className="grid h-14 w-20 place-items-center rounded-m bg-[#2a3350] text-bianco">
          <span className="num text-[14px]">{cifre(importo)}</span>
        </div>
        <AnimatePresence>
          {stato === "attesa" && !riduci && (
            <motion.span className="absolute -right-10 top-10 text-inchiostro" initial={{ opacity: 0 }} animate={{ opacity: [0.2, 1, 0.2] }} exit={{ opacity: 0 }} transition={{ repeat: Infinity, duration: 1 }}>
              <WifiHigh size={30} className="rotate-90" />
            </motion.span>
          )}
        </AnimatePresence>
        <div className="absolute bottom-4 grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => <span key={i} className="h-2 w-4 rounded-sm bg-[#3b4256]" />)}
        </div>
      </div>
      <p className="mt-5 text-[17px] font-medium">
        {stato === "fermo" && "Premi «Invia al POS» e fai avvicinare la carta."}
        {stato === "attesa" && "In attesa della carta…"}
        {stato === "ok" && (
          <span className="inline-flex items-center gap-2 text-verde"><CheckCircle size={24} weight="fill" /> Pagamento approvato</span>
        )}
      </p>
      <p className="mt-1 text-[14px] text-grafite">POS simulato: nessun addebito reale.</p>
    </div>
  );
}
