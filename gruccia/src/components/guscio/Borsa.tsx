"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useNegozio, negozio } from "@/lib/borsa";
import { trovaCapo, euro } from "@data/collezione";
import { fotoCapo } from "@/lib/foto";
import { MAISON } from "@data/maison";
import { Freccia } from "@/components/Freccia";
import { Biglietto } from "@/components/Biglietto";

/** La borsa scorre da destra come un velo. */
export function Borsa() {
  const { borsa, aperta, regalo, biglietto } = useNegozio();
  const velo = useRef<HTMLDivElement>(null);
  const fondo = useRef<HTMLDivElement>(null);
  const righe = borsa.map((r) => ({ r, c: trovaCapo(r.slug) })).filter((x) => x.c);
  const totale = righe.reduce((s, x) => s + (x.c?.prezzo ?? 0), 0);

  useEffect(() => {
    const el = velo.current;
    const f = fondo.current;
    if (!el || !f) return;
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.killTweensOf([el, f]);
    if (aperta) {
      gsap.set([el, f], { visibility: "visible" });
      gsap.to(f, { opacity: 1, duration: ridotto ? 0 : 0.9, ease: "power2.out" });
      gsap.fromTo(el, { "--velo": "102%" }, { "--velo": "0%", duration: ridotto ? 0 : 1.15, ease: "expo.inOut" });
      const esc = (e: KeyboardEvent) => e.key === "Escape" && negozio.apri(false);
      window.addEventListener("keydown", esc);
      (el.querySelector("button") as HTMLElement | null)?.focus({ preventScroll: true });
      return () => window.removeEventListener("keydown", esc);
    }
    gsap.to(f, { opacity: 0, duration: ridotto ? 0 : 0.7 });
    gsap.to(el, { "--velo": "102%", duration: ridotto ? 0 : 0.9, ease: "expo.inOut", onComplete: () => gsap.set([el, f], { visibility: "hidden" }) });
  }, [aperta]);

  return (
    <>
      <div ref={fondo} className="borsa-fondo" onClick={() => negozio.apri(false)} aria-hidden="true" />
      <aside id="borsa" ref={velo} className="borsa" aria-label="La borsa" aria-hidden={!aperta} inert={!aperta}>
        <div className="borsa-testa">
          <p className="etichetta">La borsa · {borsa.length} {borsa.length === 1 ? "capo" : "capi"}</p>
          <button type="button" className="azione" onClick={() => negozio.apri(false)}>
            Chiudi
          </button>
        </div>

        {righe.length === 0 ? (
          <div className="borsa-vuota">
            <p className="t-m">La borsa è vuota.</p>
            <p className="corpo secondario">Scegliete un capo dalla collezione, oppure riservatene fino a quattro da provare in boutique.</p>
            <Link href="/#collezione" className="azione sottolineata" onClick={() => negozio.apri(false)}>
              Torna alla collezione <Freccia />
            </Link>
          </div>
        ) : (
          <>
            <ul className="borsa-righe">
              {righe.map(({ r, c }) => {
                const f = fotoCapo(c!.slug, "fronte");
                return (
                  <li key={r.id} className="borsa-riga">
                    <Link href={`/capi/${c!.slug}`} className="borsa-img" onClick={() => negozio.apri(false)}>
                      <Image src={f.src} width={f.width} height={f.height} alt={c!.nome} sizes="96px" quality={60} />
                    </Link>
                    <div>
                      <p className="t-s">{c!.nome}</p>
                      <p className="piccolo secondario">
                        {c!.colore} · Taglia {r.taglia}
                      </p>
                      <button type="button" className="azione" onClick={() => negozio.togli(r.id)}>
                        Togli
                      </button>
                    </div>
                    <p className="piccolo borsa-prezzo">{euro(c!.prezzo)}</p>
                  </li>
                );
              })}
            </ul>

            <div className="borsa-regalo">
              <label className="scelta">
                <input type="checkbox" checked={regalo} onChange={(e) => negozio.regalo(e.target.checked)} />
                <span>
                  <span className="etichetta">Confezione regalo</span>
                  <span className="piccolo secondario"> · scatola, carta velina e un biglietto scritto a mano, senza costi</span>
                </span>
              </label>
              {regalo && (
                <div className="borsa-biglietto">
                  <label className="campo">
                    <span>Il testo del biglietto</span>
                    <textarea value={biglietto} maxLength={180} rows={3} placeholder="Per i tuoi inverni, da qui in avanti." onChange={(e) => negozio.regalo(true, e.target.value)} />
                  </label>
                  <p className="piccolo secondario">{180 - biglietto.length} caratteri. Lo scrive a mano Lucia, con la stilografica: qui sotto l&apos;impaginazione.</p>
                  <Biglietto testo={biglietto || "Per i tuoi inverni, da qui in avanti."} />
                </div>
              )}
            </div>

            <div className="borsa-piede">
              <div className="borsa-totale">
                <span className="etichetta">Totale</span>
                <span className="t-s">{euro(totale)}</span>
              </div>
              <p className="piccolo secondario">Spedizione assicurata gratuita in 2–3 giorni · Resi entro 30 giorni</p>
              <Link href="/cassa" className="fascia" onClick={() => negozio.apri(false)}>
                <span>Vai alla cassa</span>
                <Freccia />
              </Link>
              <p className="piccolo secondario">{MAISON.notaDemo}</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
