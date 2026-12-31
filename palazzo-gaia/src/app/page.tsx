/* eslint-disable @next/next/no-img-element -- ritagli WebP già alla misura giusta */
import Link from "next/link";
import { cameraDelPiano, type Camera } from "@data/camere";
import { HOME, PALAZZO } from "@data/palazzo";
import { Chiave } from "@/components/Chiave";
import { Congedo } from "@/components/Congedo";
import { Foto } from "@/components/Foto";
import { Piani } from "@/components/Piani";
import { Testata } from "@/components/Testata";
import { euro, prezzoDa } from "@/lib/prezzi";

const minuscola = (s: string) => s[0].toLowerCase() + s.slice(1);
const minimo = (cc: Camera[]) => euro(Math.min(...cc.map(prezzoDa)));
const SUITE = cameraDelPiano("3");
const AFFRESCATE = cameraDelPiano("2");
const CLASSICHE = cameraDelPiano("1");
const DA = minimo(CLASSICHE);

// Le cinque file di finestre della facciata, in percentuale dell'altezza del ritaglio.
const FILE = [
  { id: "M", href: "#piano-M", nome: "Biblioteca", dove: "aperta a tutti", su: 3, alta: 12 },
  { id: "3", href: "#piano-3", nome: "Tre suite", dove: `da ${minimo(SUITE)}`, su: 15, alta: 13 },
  { id: "2", href: "#piano-2", nome: "Quattro affrescate", dove: `da ${minimo(AFFRESCATE)}`, su: 31, alta: 18 },
  { id: "1", href: "#piano-1", nome: "Cinque classiche", dove: `da ${DA}`, su: 52, alta: 21 },
  { id: "T", href: "#piano-T", nome: "Cortile e colazione", dove: "7:30 – 10:30", su: 76, alta: 21 },
];

const Prezzo = ({ c }: { c: Camera }) => (
  <p className="prezzo">
    da <strong>{euro(prezzoDa(c))}</strong> a notte per due
  </p>
);
const Prenota = ({ c, pieno }: { c: Camera; pieno?: boolean }) => (
  <Link href={`/prenota?camera=${c.id}`} className={`tasto ${pieno ? "" : "tasto--chiaro"}`} aria-label={`Prenota questa camera: ${c.nome}, ${c.id}`}>
    Prenota questa camera
  </Link>
);
const Nome = ({ c }: { c: Camera }) => (
  <h3 className="camera-nome">
    <Link href={`/camere/${c.slug}`}>{c.nome}</Link>
  </h3>
);
const Dati = ({ c }: { c: Camera }) => (
  <p className="camera-dati">
    {c.mq} m² · {minuscola(c.letto.split(",")[0])} · {minuscola(c.vista)}
  </p>
);

export default function Home() {
  const [prima, ...altre] = [SUITE[1], SUITE[0], SUITE[2]];
  return (
    <>
      <Testata home />
      <main>
        <section className="facciata">
          <div className="facciata-testo">
            <h1>{HOME.titolo}</h1>
            <p>{HOME.testo}</p>
            <div className="facciata-azione">
              <Link href="/prenota" className="tasto tasto--giallo">
                Scegli le date
              </Link>
              <p>
                da <strong>{DA}</strong> a notte per due,
                <br /> colazione inclusa
              </p>
            </div>
          </div>
          <div className="palazzo">
            <img src="/img/ritagli/facciata.webp" srcSet="/img/ritagli/facciata-m.webp 720w, /img/ritagli/facciata.webp 1393w" sizes="(max-width: 899px) 120vw, 760px" width={1393} height={1500} alt="La facciata di Palazzo Gaia: intonaco giallo, persiane verdi, cinque file di finestre" fetchPriority="high" />
            <ul aria-label="Scegli un piano">
              {FILE.map((f) => (
                <li key={f.id} data-piano={f.id} style={{ top: `${f.su}%`, height: `${f.alta}%` }}>
                  <a href={f.href}>
                    <b>{f.id}</b>
                    <span>
                      {f.nome}
                      <i>{f.dove}</i>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="dentro">
          <div id="camere" />
          <section id="piano-3" className="piano piano--suite" aria-labelledby="t3">
            <h2 id="t3">{HOME.suite.titolo}</h2>
            <p className="piano-testo">{HOME.suite.testo}</p>
            <article className="suite suite--prima">
              <Link href={`/camere/${prima.slug}`} className="suite-foto" tabIndex={-1} aria-hidden>
                <Foto nome={prima.inquadrature[0].foto} alt="" sizes="(max-width: 899px) 100vw, 66vw" />
              </Link>
              <img className="limone" src="/img/ritagli/limone.webp" width={808} height={922} alt="" loading="lazy" />
              <Chiave numero={prima.id} />
              <div className="suite-testo">
                <Nome c={prima} />
                <p>{prima.segno}</p>
                <Dati c={prima} />
                <Prezzo c={prima} />
                <Prenota c={prima} pieno />
              </div>
            </article>
            <div className="suite-coppia">
              {altre.map((c) => (
                <article key={c.id} className="suite">
                  <Link href={`/camere/${c.slug}`} className="suite-foto" tabIndex={-1} aria-hidden>
                    <Foto nome={c.inquadrature[0].foto} alt="" sizes="(max-width: 899px) 100vw, 55vw" />
                  </Link>
                  <Chiave numero={c.id} />
                  <div className="suite-testo">
                    <Nome c={c} />
                    <p>{c.segno}</p>
                    <Dati c={c} />
                    <Prezzo c={c} />
                    <Prenota c={c} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="piano-2" className="piano piano--affrescate" aria-labelledby="t2">
            <h2 id="t2">{HOME.affrescate.titolo}</h2>
            <p className="piano-testo">{HOME.affrescate.testo}</p>
            <ul className="soffitti" tabIndex={0} aria-label="Le quattro camere affrescate">
              {AFFRESCATE.map((c) => (
                <li key={c.id}>
                  <Link href={`/camere/${c.slug}`} className="soffitto-foto" tabIndex={-1} aria-hidden>
                    <Foto nome={c.inquadrature[c.id === "204" ? 0 : 1].foto} alt="" sizes="(max-width: 899px) 78vw, 30vw" />
                  </Link>
                  <Chiave numero={c.id} />
                  <Nome c={c} />
                  <p>{c.segno}</p>
                  <Prezzo c={c} />
                  <Prenota c={c} />
                </li>
              ))}
            </ul>
          </section>

          <section id="piano-1" className="piano piano--classiche" aria-labelledby="t1">
            <h2 id="t1">{HOME.classiche.titolo}</h2>
            <p className="piano-testo">{HOME.classiche.testo}</p>
            <ul className="righe">
              {CLASSICHE.map((c) => (
                <li key={c.id}>
                  <Link href={`/camere/${c.slug}`} className="riga-foto" tabIndex={-1} aria-hidden>
                    <Foto nome={c.inquadrature[0].foto} alt="" sizes="(max-width: 899px) 100vw, 26vw" />
                  </Link>
                  <span className="riga-numero">{c.id}</span>
                  <div>
                    <Nome c={c} />
                    <p>{c.segno}</p>
                    <Dati c={c} />
                  </div>
                  <div className="riga-azione">
                    <Prezzo c={c} />
                    <Prenota c={c} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

        <section id="piano-T" className="piano piano--terra" aria-labelledby="tT">
          <Foto nome="cortile" alt="Il cortile interno con i tavolini di marmo e il fico" className="cortile" sizes="100vw" />
          <img className="vassoio" src="/img/ritagli/vassoio.webp" width={1180} height={888} alt="" loading="lazy" />
          <div className="terra-testo">
            <h2 id="tT">{HOME.colazione.titolo}</h2>
            <p>{HOME.colazione.testo}</p>
          </div>
        </section>

        <section id="piano-M" className="piano piano--mansarda" aria-labelledby="tM">
          <div>
            <h2 id="tM">{HOME.biblioteca.titolo}</h2>
            <p>{HOME.biblioteca.testo}</p>
          </div>
          <Foto nome="biblioteca" alt="La biblioteca in mansarda, sotto le travi" className="biblioteca" sizes="(max-width: 899px) 100vw, 50vw" />
          <img className="poltrona" src="/img/ritagli/poltrona.webp" width={875} height={1050} alt="" loading="lazy" />
        </section>

        <section id="dove" className="piano piano--dove" aria-labelledby="tD">
          <img className="valigia" src="/img/ritagli/valigia.webp" width={1180} height={1033} alt="" loading="lazy" />
          <div>
            <h2 id="tD">
              <span>{PALAZZO.indirizzo},</span> {PALAZZO.citta}
            </h2>
            <dl>
              <div><dt>Arrivo</dt><dd>{PALAZZO.checkIn}</dd></div>
              <div><dt>Partenza</dt><dd>{PALAZZO.checkOut}</dd></div>
              <div><dt>Ricevimento</dt><dd>{PALAZZO.ricevimento}</dd></div>
              <div><dt>In treno</dt><dd>{PALAZZO.stazione}</dd></div>
              <div><dt>Telefono</dt><dd><a href={PALAZZO.telefonoLink}>{PALAZZO.telefono}</a></dd></div>
            </dl>
            <div className="facciata-azione">
              <Link href="/prenota" className="tasto tasto--giallo">
                Scegli le date
              </Link>
              <p>{HOME.cancellazione}</p>
            </div>
          </div>
        </section>
          <Link href="/prenota" className="barra-prenota">
            Scegli le date <span>da {DA} a notte</span>
          </Link>
        </div>
      </main>
      <Congedo />
      <Piani />
    </>
  );
}
