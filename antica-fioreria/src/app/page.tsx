import type { CSSProperties } from "react";
import Link from "next/link";
import { BOTTEGA, whatsapp } from "@/lib/bottega";
import { NEGOZIO, PRODOTTI, prodottoDaId } from "@/lib/catalogo";
import { DETTAGLIO, DOMANDE, bisogni, scaffale } from "@/lib/home";
import { stagioneAttiva } from "@/lib/stagioni";
import { euro } from "@/lib/testo";
import { Figura } from "@/componenti/Figura";
import { SuMisura } from "@/componenti/SuMisura";
import { Vetrina } from "@/componenti/Vetrina";

export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const stagione = stagioneAttiva();
  const natale = stagione.categoria === "natale";
  const pezzi = scaffale(stagione);
  const dettaglio = prodottoDaId(DETTAGLIO)!;

  const datiBottega = {
    "@context": "https://schema.org", "@type": "Florist", "@id": `${BOTTEGA.dominio}/#bottega`,
    name: BOTTEGA.nome, url: BOTTEGA.dominio, telephone: BOTTEGA.telefonoLink, email: BOTTEGA.email, vatID: BOTTEGA.partitaIva,
    image: `${BOTTEGA.dominio}${prodottoDaId(stagione.vetrina.prodotto)!.copertina}`,
    address: { "@type": "PostalAddress", streetAddress: BOTTEGA.via, addressLocality: BOTTEGA.citta, addressRegion: "AL", addressCountry: "IT" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "08:30", closes: "19:30" }],
    areaServed: "IT", priceRange: `${euro(Math.min(...PRODOTTI.map((p) => p.prezzoDa)))} – ${euro(159)}`,
  };
  const datiDomande = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: DOMANDE.map((d) => ({ "@type": "Question", name: d.domanda, acceptedAnswer: { "@type": "Answer", text: d.risposta } })),
  };

  return (
    <>
      <Vetrina stagione={stagione} />

      {/* 4. Cosa ti serve */}
      <section className="blocco contenitore bisogni" aria-labelledby="bisogni-titolo">
        <h2 className="titolo-2" id="bisogni-titolo">Cosa ti serve</h2>
        <ul className="bisogni__righe">
          {bisogni(stagione).map((b) => (
            <li key={b.href}>
              <Link href={b.href}>
                <span className="bisogni__frase">{b.frase}</span>
                <span className="dato">{b.quante}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Lo scaffale: i ritagli poggiano tutti sulla stessa linea */}
      <section className="blocco contenitore" aria-labelledby="scaffale-titolo">
        <div className="blocco__testa">
          <h2 className="titolo-2" id="scaffale-titolo">{natale ? "In vetrina a Natale" : "In vetrina adesso"}</h2>
          <Link className="collegamento" href={natale ? "/collezioni/natale" : "/composizioni"}>
            {natale ? "Vedi tutte le composizioni di Natale" : `Vedi tutte le ${PRODOTTI.length} composizioni`}
          </Link>
        </div>
        <ul className="mensola">
          {pezzi.map((p) => (
            <li className="mensola__pezzo" key={p.id}>
              <Link className="mensola__figura" href={`/composizioni/${p.slug}`} tabIndex={-1} aria-hidden="true">
                <Figura
                  img={p.immagine} alt="" sizes="(min-width: 64rem) 22vw, 60vw"
                  stile={{ "--rapporto": (p.immagine.l / p.immagine.a).toFixed(3) } as CSSProperties}
                />
              </Link>
              <div className="mensola__testi">
                <h3 className="nome"><Link href={`/composizioni/${p.slug}`}>{p.nome}</Link></h3>
                <p className="prezzo">{p.taglie.length > 1 ? "da " : ""}{euro(p.prezzoDa)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Sembrano veri? */}
      <section className="veri" aria-labelledby="veri-titolo">
        <div className="contenitore veri__griglia">
          <div className="veri__testi">
            <h2 className="titolo-2" id="veri-titolo">Sembrano veri?</h2>
            <p className="testo">Guardali da vicino. I petali sono di seta e di materiali che al tatto ricordano il fiore fresco. Li componiamo a mano in bottega, uno stelo alla volta, come si fa con i fiori recisi.</p>
            <dl className="fatti">
              <div><dt className="dato">Materiali</dt><dd>Seta e real touch</dd></div>
              <div><dt className="dato">Lavorazione</dt><dd>A mano, una composizione alla volta</dd></div>
              <div><dt className="dato">Cura</dt><dd>Una spolverata ogni tanto. Niente acqua, niente luce</dd></div>
            </dl>
            <Link className="pulsante pulsante--linea" href={`/composizioni/${dettaglio.slug}`}>Guarda {dettaglio.nome} da vicino</Link>
          </div>
          <div className="veri__pezzo" aria-hidden="true">
            <Figura img={dettaglio.immagine} alt="" sizes="(min-width: 64rem) 55vw, 120vw" misura="grande" />
          </div>
        </div>
      </section>

      {/* 7. Regalo */}
      <section className="blocco contenitore regalo" aria-labelledby="regalo-titolo">
        <div className="regalo__testi">
          <h2 className="titolo-2" id="regalo-titolo">Se è un regalo, ci pensiamo noi</h2>
          <p className="testo">Confezione regalo e biglietto scritto a mano sono in omaggio. Il biglietto lo detti tu nel carrello, fino a 200 caratteri: lo ricopiamo a penna e lo mettiamo nella scatola. Possiamo spedire direttamente a chi lo riceve.</p>
          <Link className="pulsante pulsante--linea" href="/collezioni/fino-a-50">Vedi i pensieri fino a 50&nbsp;€</Link>
        </div>
        <div className="regalo__lato">
          <div className="bigliettino">
            <p className="bigliettino__testo">Le tue parole, scritte a penna da noi.</p>
            <p className="dato">In omaggio con ogni ordine</p>
          </div>
          <div className="aggiunte">
            <h3 className="dato">Da aggiungere nel carrello</h3>
            <ul>
              {NEGOZIO.extra.map((e) => (
                <li key={e.id}><span>{e.nome}</span><span className="prezzo">{euro(e.prezzo)}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Su misura */}
      <section className="misura su-notte" id="su-misura" aria-labelledby="misura-titolo">
        <div className="contenitore misura__griglia">
          <div className="misura__testi">
            <h2 className="titolo-2" id="misura-titolo">La vuoi diversa? La facciamo su misura</h2>
            <p className="testo">Dicci per chi è, dove andrà e che colori ti piacciono. Ti mandiamo una proposta con il prezzo prima di iniziare, senza impegno.</p>
          </div>
          <SuMisura />
        </div>
      </section>

      {/* 9. La bottega */}
      <section className="blocco contenitore bottega" id="bottega" aria-labelledby="bottega-titolo">
        <h2 className="titolo-2" id="bottega-titolo">La bottega è in centro ad Alessandria</h2>
        <div className="bottega__griglia">
          <p className="testo">Ogni composizione che vedi qui nasce sul nostro banco. Se sei in città passa a vederle dal vero: puoi anche ordinare online e ritirare in bottega, senza spese di spedizione.</p>
          <dl className="fatti fatti--larghi">
            <div><dt className="dato">Indirizzo</dt><dd>{BOTTEGA.via}<br />{BOTTEGA.citta}</dd></div>
            <div><dt className="dato">Orari</dt><dd>{BOTTEGA.orari}<br />{BOTTEGA.chiusura}</dd></div>
            <div><dt className="dato">Telefono e WhatsApp</dt><dd><a href={`tel:${BOTTEGA.telefonoLink}`}>{BOTTEGA.telefono}</a></dd></div>
          </dl>
          <div className="bottega__azioni">
            <a className="pulsante pulsante--linea" href={BOTTEGA.mappa} rel="noopener">Apri la mappa</a>
            <a className="collegamento" href={whatsapp("Buongiorno, vorrei un’informazione.")} rel="noopener">Scrivici su WhatsApp</a>
          </div>
        </div>
      </section>

      {/* 10. Domande */}
      <section className="blocco contenitore domande" aria-labelledby="domande-titolo">
        <h2 className="titolo-2" id="domande-titolo">Prima di ordinare</h2>
        <div className="domande__elenco">
          {DOMANDE.map((d) => (
            <details key={d.domanda}>
              <summary>{d.domanda}</summary>
              <p>{d.risposta}</p>
            </details>
          ))}
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiBottega) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiDomande) }} />
    </>
  );
}
