"use client";
// Checkout in una pagina, come ospite: contatto, indirizzo, data per ogni spedizione (già preselezionata),
// regalo con destinatario e biglietto, metodo di pagamento. Obiettivo: meno di 60 secondi.
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { carrello, useCarrello } from "@/lib/cart/store";
import { dateConsegna, dividiSpedizioni, ETICHETTA_CONSERVAZIONE, subtotale } from "@/lib/spedizione";
import type { Conservazione } from "@/lib/catalog/types";
import { dataBreve, euro } from "@/lib/format";
import { articoloDa, traccia } from "@/lib/track";
import { ProductRender } from "../product/ProductRender";
import { FreeShippingBar } from "../cart/FreeShippingBar";
import { Link } from "../motion/TransitionLink";
import { IconaConservazione, IconaLucchetto, IconaRegalo } from "../ui/Icone";

const PAGAMENTI = [
  { id: "apple-pay", nome: "Apple Pay" },
  { id: "google-pay", nome: "Google Pay" },
  { id: "carta", nome: "Carta" },
  { id: "paypal", nome: "PayPal" },
] as const;

export function Checkout() {
  const router = useRouter();
  const { righe } = useCarrello();
  const [montato, setMontato] = useState(false);
  const spedizioni = useMemo(() => dividiSpedizioni(righe), [righe]);
  const tot = subtotale(righe);
  const costo = spedizioni.reduce((s, x) => s + x.costo, 0);
  const [date, setDate] = useState<Partial<Record<Conservazione, string>>>({});
  const [opzioniDate, setOpzioniDate] = useState<Partial<Record<Conservazione, string[]>>>({});
  const [regalo, setRegalo] = useState(false);
  const [pagamento, setPagamento] = useState<string>("carta");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState("");
  const tracciato = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- il carrello vive in localStorage: si legge solo nel browser
    setMontato(true);
    // Apple Pay solo dove esiste davvero
    const ap = (window as unknown as { ApplePaySession?: { canMakePayments(): boolean } }).ApplePaySession;
    if (ap?.canMakePayments()) setPagamento("apple-pay");
  }, []);

  // date possibili calcolate ora, nel fuso di Roma; la prima è già scelta
  useEffect(() => {
    const opz: Partial<Record<Conservazione, string[]>> = {};
    for (const s of spedizioni) opz[s.conservazione] = dateConsegna(s.conservazione, { preavvisoGiorni: s.preavvisoGiorni, quante: 8 });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dipende dalla data di oggi (browser)
    setOpzioniDate(opz);
    setDate((d) => {
      const n: Partial<Record<Conservazione, string>> = {};
      for (const s of spedizioni) n[s.conservazione] = d[s.conservazione] && opz[s.conservazione]!.includes(d[s.conservazione]!) ? d[s.conservazione] : opz[s.conservazione]![0];
      return n;
    });
  }, [spedizioni]);

  useEffect(() => {
    if (!montato || tracciato.current || !righe.length) return;
    tracciato.current = true;
    traccia("begin_checkout", { articoli: righe.map((r) => articoloDa(r)) });
  }, [montato, righe]);

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore("");
    const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    setInvio(true);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          righe: righe.map((x) => ({ slug: x.slug, varianteId: x.varianteId, qta: x.qta })),
          email: f.email,
          telefono: f.telefono,
          indirizzo: { nome: f.nome, via: f.via, cap: f.cap, citta: f.citta, provincia: f.provincia },
          date,
          regalo: regalo ? { nome: f.regaloNome, indirizzo: `${f.regaloVia}, ${f.regaloCap} ${f.regaloCitta}`, biglietto: f.biglietto } : null,
          pagamento,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.errore || "Ordine non riuscito");
      if (d.url) {
        location.href = d.url; // checkout Shopify: Apple Pay, Google Pay, carta, PayPal
        return;
      }
      sessionStorage.setItem(
        "an-ordine",
        JSON.stringify({
          ordine: d.ordine,
          totale: d.totale,
          spedizione: d.spedizione,
          email: f.email,
          righe: righe.map((x) => ({ slug: x.slug, nome: x.nome, variante: x.variante, prezzo: x.prezzo, qta: x.qta, categoria: x.categoria })),
          date: spedizioni.map((s) => ({ conservazione: s.conservazione, data: date[s.conservazione] })),
          regalo,
        }),
      );
      carrello.svuota();
      router.push("/checkout/grazie");
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Ordine non riuscito");
      setInvio(false);
    }
  }

  if (!montato) return <div className="min-h-[60vh]" />;

  if (!righe.length) {
    return (
      <div className="py-24 text-center">
        <p className="titolo text-4xl">Il carrello è vuoto.</p>
        <Link href="/boutique" className="cta cta-oro mt-8">
          Torna alla boutique
        </Link>
      </div>
    );
  }

  const riepilogo = (
    <div className="rounded-2xl border border-filetto bg-velluto p-6">
      <FreeShippingBar totale={tot} />
      <ul className="mt-6 space-y-4">
        {righe.map((r) => (
          <li key={r.key} className="flex items-center gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-noir">
              <ProductRender visual={r.visual} className="h-full w-full" sizes="56px" />
              <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-aurum px-1 text-[10px] font-semibold text-noir">{r.qta}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg leading-tight">{r.nome}</p>
              <p className="text-[12px] text-fumo">{r.variante}</p>
            </div>
            <p className="text-sm tabular-nums">{euro(r.prezzo * r.qta)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-6 space-y-2 border-t border-filetto pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-fumo">Subtotale</dt>
          <dd className="tabular-nums">{euro(tot)}</dd>
        </div>
        {spedizioni.map((s) => (
          <div key={s.conservazione} className="flex justify-between">
            <dt className="text-fumo">Spedizione {ETICHETTA_CONSERVAZIONE[s.conservazione].nome.toLowerCase()}</dt>
            <dd className="tabular-nums">{s.costo ? euro(s.costo) : "Gratuita"}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-filetto pt-3 text-base">
          <dt>Totale</dt>
          <dd className="font-semibold tabular-nums">{euro(tot + costo)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[12px] text-fumo">IVA inclusa. Prodotti deperibili esclusi dal recesso (art. 59 Codice del Consumo): sostituzione o rimborso se arrivano danneggiati.</p>
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <details className="rounded-2xl border border-filetto lg:hidden">
        <summary className="flex min-h-14 items-center justify-between px-5 text-[14px]">
          <span>Riepilogo ordine ({righe.reduce((s, r) => s + r.qta, 0)})</span>
          <span className="font-semibold tabular-nums">{euro(tot + costo)}</span>
        </summary>
        <div className="p-2">{riepilogo}</div>
      </details>

      <form onSubmit={invia} className="space-y-10 lg:col-span-7">
        <fieldset>
          <legend className="titolo mb-5 text-3xl">
            <span className="mr-3 font-sans text-sm text-aurum">1</span>Contatto
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="etichetta-campo" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className="campo" />
            </div>
            <div>
              <label className="etichetta-campo" htmlFor="telefono">Telefono per il corriere</label>
              <input id="telefono" name="telefono" type="tel" required autoComplete="tel" inputMode="tel" className="campo" />
            </div>
          </div>
          <p className="mt-2 text-[13px] text-fumo">Acquisto come ospite: nessun account da creare.</p>
        </fieldset>

        <fieldset>
          <legend className="titolo mb-5 text-3xl">
            <span className="mr-3 font-sans text-sm text-aurum">2</span>Consegna
          </legend>
          <div className="grid gap-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <label className="etichetta-campo" htmlFor="nome">Nome e cognome</label>
              <input id="nome" name="nome" required autoComplete="name" className="campo" />
            </div>
            <div className="sm:col-span-6">
              <label className="etichetta-campo" htmlFor="via">Indirizzo</label>
              <input id="via" name="via" required autoComplete="street-address" className="campo" />
            </div>
            <div className="sm:col-span-2">
              <label className="etichetta-campo" htmlFor="cap">CAP</label>
              <input id="cap" name="cap" required autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" className="campo" />
            </div>
            <div className="sm:col-span-3">
              <label className="etichetta-campo" htmlFor="citta">Città</label>
              <input id="citta" name="citta" required autoComplete="address-level2" className="campo" />
            </div>
            <div className="sm:col-span-1">
              <label className="etichetta-campo" htmlFor="provincia">Prov.</label>
              <input id="provincia" name="provincia" required autoComplete="address-level1" maxLength={2} className="campo uppercase" />
            </div>
          </div>

          <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-avorio/15 p-4 hover:border-avorio/30">
            <input type="checkbox" checked={regalo} onChange={(e) => setRegalo(e.target.checked)} className="h-5 w-5 accent-[#c9a24b]" />
            <IconaRegalo className="h-5 w-5 text-aurum" />
            <span className="text-[15px]">È un regalo: spedisci a un altro indirizzo, con un biglietto</span>
          </label>
          {regalo ? (
            <div className="mt-4 grid gap-4 rounded-xl border border-filetto bg-velluto/60 p-4 sm:grid-cols-6">
              <div className="sm:col-span-6">
                <label className="etichetta-campo" htmlFor="regaloNome">Nome del destinatario</label>
                <input id="regaloNome" name="regaloNome" required className="campo" />
              </div>
              <div className="sm:col-span-6">
                <label className="etichetta-campo" htmlFor="regaloVia">Indirizzo del destinatario</label>
                <input id="regaloVia" name="regaloVia" required className="campo" />
              </div>
              <div className="sm:col-span-2">
                <label className="etichetta-campo" htmlFor="regaloCap">CAP</label>
                <input id="regaloCap" name="regaloCap" required inputMode="numeric" pattern="[0-9]{5}" className="campo" />
              </div>
              <div className="sm:col-span-4">
                <label className="etichetta-campo" htmlFor="regaloCitta">Città</label>
                <input id="regaloCitta" name="regaloCitta" required className="campo" />
              </div>
              <div className="sm:col-span-6">
                <label className="etichetta-campo" htmlFor="biglietto">Biglietto scritto a mano (max 300 caratteri)</label>
                <textarea id="biglietto" name="biglietto" rows={3} maxLength={300} className="campo resize-none" placeholder="Il tuo messaggio. Il prezzo non compare mai nel pacco." />
              </div>
            </div>
          ) : null}
        </fieldset>

        <fieldset>
          <legend className="titolo mb-2 text-3xl">
            <span className="mr-3 font-sans text-sm text-aurum">3</span>Data di consegna
          </legend>
          <p className="mb-5 text-[14px] text-fumo">
            {spedizioni.length > 1
              ? `Il tuo ordine parte in ${spedizioni.length} spedizioni separate, ognuna alla sua temperatura.`
              : "Ti mostriamo solo le date possibili: il fresco non viaggia nel weekend."}
          </p>
          <div className="space-y-6">
            {spedizioni.map((s) => (
              <div key={s.conservazione}>
                <p className="mb-3 flex items-center gap-2 text-[14px]">
                  <IconaConservazione tipo={s.conservazione} className="h-4 w-4 text-aurum" />
                  Spedizione {ETICHETTA_CONSERVAZIONE[s.conservazione].nome.toLowerCase()} · {ETICHETTA_CONSERVAZIONE[s.conservazione].temperatura}
                  <span className="text-fumo">· {s.costo ? euro(s.costo) : "gratuita"}</span>
                </p>
                <div role="radiogroup" aria-label={`Data per la spedizione ${ETICHETTA_CONSERVAZIONE[s.conservazione].nome}`} className="flex gap-2 overflow-x-auto pb-1">
                  {(opzioniDate[s.conservazione] ?? []).map((d) => {
                    const b = dataBreve(d);
                    const sel = date[s.conservazione] === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        onClick={() => setDate((x) => ({ ...x, [s.conservazione]: d }))}
                        className={`flex min-h-[76px] w-[68px] shrink-0 flex-col items-center justify-center rounded-xl border transition-colors ${sel ? "border-aurum bg-aurum/15" : "border-avorio/15 hover:border-avorio/40"}`}
                      >
                        <span className="text-[11px] tracking-[0.12em] text-fumo uppercase">{b.giorno}</span>
                        <span className="font-display text-2xl leading-none">{b.numero}</span>
                        <span className="text-[11px] text-fumo">{b.mese}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="titolo mb-5 text-3xl">
            <span className="mr-3 font-sans text-sm text-aurum">4</span>Pagamento
          </legend>
          <div role="radiogroup" aria-label="Metodo di pagamento" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PAGAMENTI.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={pagamento === m.id}
                onClick={() => setPagamento(m.id)}
                className={`min-h-14 rounded-xl border text-[14px] font-medium transition-colors ${pagamento === m.id ? "border-aurum bg-aurum/15 text-perla" : "border-avorio/15 hover:border-avorio/40"}`}
              >
                {m.nome}
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-fumo">
            <IconaLucchetto className="h-4 w-4 text-aurum" /> Pagamento protetto sul checkout sicuro di Shopify (3-D Secure). Non salviamo i dati della carta.
          </p>
        </fieldset>

        <div className="sticky bottom-0 z-10 -mx-5 border-t border-filetto bg-noir/95 px-5 pt-4 backdrop-blur-md pb-sicuro lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          {errore ? (
            <p role="alert" className="mb-3 rounded-lg border border-[#f2a38f]/40 bg-[#f2a38f]/10 px-4 py-3 text-[14px] text-[#f6c3b6]">
              {errore}
            </p>
          ) : null}
          <button type="submit" disabled={invio} className="cta cta-oro cta-piena" data-magnetico="0.08">
            {invio ? "Un istante…" : `Paga ${euro(tot + costo)}`}
          </button>
          <p className="mt-3 text-center text-[12px] text-fumo">
            Confermando accetti i{" "}
            <Link href="/legale/termini" className="underline underline-offset-2">
              Termini di vendita
            </Link>
            . Catena del freddo 0–4 °C garantita.
          </p>
        </div>
      </form>

      <aside className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-[calc(var(--header-h)+56px)]">{riepilogo}</div>
      </aside>
    </div>
  );
}
