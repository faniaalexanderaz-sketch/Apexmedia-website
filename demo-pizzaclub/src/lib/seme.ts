/* Dati inventati della demo. Sempre uguali nello stesso giorno, ricalcolati quando cambia il giorno. */
import { APERTI, IN_APERTURA, apertoIl, giornoSettimana, orariPrenotabili } from "@/data/locali";
import { istante, piuGiorni } from "./tempo";

export const N_CLIENTI = 1800;
export const N_ATTESA = 120;
export const GIORNI_STORIA = 120;

export type Provenienza = "tavolo" | "cassa" | "asporto" | "prenotazione" | "instagram" | "attesa";
export type StatoPrenotazione = "da_confermare" | "confermata" | "arrivati" | "non_venuti" | "annullata";
export type RigaCliente = {
  id: string; nome: string; cognome: string; telefono: string; nato_giorno: number | null; nato_mese: number | null;
  locale_id: string; provenienza: Provenienza; consenso: boolean; consenso_il: string | null; nota: string; premi: number; creato_il: string;
};
export type RigaVisita = { id: string; cliente_id: string; locale_id: string; giorno: string; quando: string; origine: string; prenotazione_id: string | null };
export type RigaPrenotazione = {
  id: string; cliente_id: string; locale_id: string; giorno: string; ora: string; persone: number; bambini: number;
  nome: string; telefono: string; occasione: string; stato: StatoPrenotazione; creato_il: string;
};
export type RigaIncasso = { locale_id: string; giorno: string; sala: number; asporto: number; consegne: number };

const NOMI = "Alessandro,Andrea,Antonio,Carlo,Claudio,Cristian,Daniele,Dario,Davide,Diego,Edoardo,Elia,Emanuele,Enrico,Fabio,Federico,Filippo,Francesco,Gabriele,Giacomo,Gianluca,Giorgio,Giovanni,Giulio,Giuseppe,Ivan,Jacopo,Leonardo,Lorenzo,Luca,Luigi,Manuel,Marco,Mario,Massimo,Matteo,Mattia,Maurizio,Michele,Mirko,Nicola,Paolo,Pietro,Riccardo,Roberto,Samuele,Sergio,Simone,Stefano,Tommaso,Umberto,Valerio,Walter,Alessia,Alice,Anna,Arianna,Asia,Aurora,Barbara,Beatrice,Camilla,Carla,Caterina,Chiara,Claudia,Cristina,Daniela,Debora,Elena,Eleonora,Elisa,Emma,Erica,Federica,Francesca,Gaia,Giada,Ginevra,Giorgia,Giulia,Greta,Ilaria,Irene,Jessica,Laura,Lucia,Marta,Martina,Michela,Monica,Nadia,Noemi,Paola,Patrizia,Rebecca,Roberta,Sara,Serena,Silvia,Simona,Sofia,Stefania,Tiziana,Valentina,Valeria,Vanessa,Veronica,Viola,Vittoria".split(",");
const COGNOMI = "Airoldi,Amato,Barbieri,Basilico,Bassi,Bellini,Belotti,Beretta,Bernasconi,Bianchi,Bonetti,Bonfanti,Borghi,Bosio,Brambilla,Bruno,Caccia,Cairoli,Calabrese,Caputo,Carminati,Caruso,Castelli,Cattaneo,Cerutti,Colombo,Colnaghi,Conte,Conti,Corbetta,Costa,Crespi,Crippa,Croci,D'Angelo,De Luca,De Rosa,Esposito,Fabbri,Farina,Ferrari,Ferrario,Ferri,Fontana,Fumagalli,Galbiati,Galli,Gallo,Garavaglia,Gatti,Gentile,Ghezzi,Giordano,Giudici,Grassi,Greco,Guerra,Landoni,Leone,Locatelli,Lombardi,Longo,Macchi,Magni,Maggi,Mancini,Mantegazza,Marchetti,Mariani,Marino,Martinelli,Mauri,Mazza,Meroni,Milani,Molteni,Montanari,Monti,Morandi,Moretti,Moroni,Motta,Negri,Oldani,Orlando,Pagani,Parisi,Pellegrini,Perego,Pessina,Piazza,Pirola,Porta,Pozzi,Radaelli,Riboldi,Ricci,Rinaldi,Riva,Rizzi,Rizzo,Romano,Rossetti,Rossi,Rota,Russo,Sala,Santoro,Scotti,Sironi,Spinelli,Tagliabue,Testa,Tosi,Trezzi,Valsecchi,Vailati,Villa,Viganò,Vitale,Zanetti,Zappa".split(",");
const NOTE = ["Chiede spesso il tavolo vicino alla vetrina", "Viene con i colleghi del venerdì", "Di solito serve un seggiolone", "Gruppo del calcetto, arriva dopo le 21", "Preferisce la sala interna", "Ha chiesto della pizza dolce per i compleanni"];

function caso(seme: number) {
  let a = seme >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
function pesato<T>(r: R, voci: [T, number][]): T {
  let tot = 0;
  for (const v of voci) tot += v[1];
  let x = r() * tot;
  for (const v of voci) if ((x -= v[1]) < 0) return v[0];
  return voci[voci.length - 1][0];
}
const tra = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const due = (n: number) => String(n).padStart(2, "0");

/* domenica ... sabato */
const TAVOLI = [5, 2.4, 2.3, 2.7, 4.4, 5.6, 6.6];
const INCASSO = [1.2, 0.64, 0.66, 0.74, 0.86, 1.24, 1.52];

export function genera(oggi: string) {
  const r = caso(20270107);
  const identita = caso(1962);
  const giorni = Array.from({ length: GIORNI_STORIA }, (_, i) => piuGiorni(oggi, i - GIORNI_STORIA)); // -120 ... -1
  const crescita = (i: number) => 0.3 + 0.7 * (i / (GIORNI_STORIA - 1));

  /* I locali hanno dimensioni simili: nomi veri e numeri inventati, nessuno deve sembrare il peggiore. */
  const pesi = APERTI.map(() => 0.92 + r() * 0.18);
  const somma = pesi.reduce((a, b) => a + b, 0);
  const quanti = pesi.map((p) => Math.floor((p / somma) * N_CLIENTI));
  for (let i = 0; quanti.reduce((a, b) => a + b, 0) < N_CLIENTI; i++) quanti[i % quanti.length]++;

  const clienti: RigaCliente[] = [];
  const visite: RigaVisita[] = [];
  const prenotazioni: RigaPrenotazione[] = [];
  const incassi: RigaIncasso[] = [];

  type Vivo = { c: RigaCliente; casa: string; tipo: number; ultima: number; dal: number; visite: number };
  const vivi: Vivo[] = [];
  const iscrittiIl = new Map<string, Vivo[]>();

  function persona(i: number) {
    const r = identita;
    return {
      id: "c" + String(i + 1).padStart(4, "0"),
      nome: NOMI[Math.floor(r() * NOMI.length)],
      cognome: COGNOMI[Math.floor(r() * COGNOMI.length)],
      telefono: "000000" + String(i + 1).padStart(4, "0"),
      compleanno: r() < 0.72 ? { g: tra(r, 1, 28), m: tra(r, 1, 12) } : null,
      nota: r() < 0.05 ? NOTE[Math.floor(r() * NOTE.length)] : "",
    };
  }

  let n = 0;
  APERTI.forEach((l, li) => {
    const adatti = giorni.map((g, i) => [i, apertoIl(l.id, g) ? TAVOLI[giornoSettimana(g)] * (0.75 + 0.25 * (i / GIORNI_STORIA)) : 0] as [number, number]);
    for (let k = 0; k < quanti[li]; k++) {
      const p = persona(n++);
      const diOggi = k < 1; // un iscritto di oggi per locale, tra la notte e la prima mattina
      const i = diOggi ? GIORNI_STORIA : pesato(r, adatti);
      const g = diOggi ? oggi : giorni[i];
      const prov: Provenienza = diOggi
        ? pesato(r, [["instagram", 2], ["prenotazione", 3]])
        : pesato(r, [["tavolo", 46], ["cassa", 17], ["asporto", 9], ["prenotazione", 20], ["instagram", 8]]);
      const inSala = prov === "tavolo" || prov === "cassa" || prov === "asporto";
      const ora = diOggi ? `${due(tra(r, 0, 8))}:${due(tra(r, 5, 59))}` : inSala ? `${due(tra(r, 19, 22))}:${due(tra(r, 0, 59))}` : `${due(tra(r, 9, 18))}:${due(tra(r, 0, 59))}`;
      const creato = istante(g, ora);
      const consenso = r() < (prov === "instagram" ? 0.95 : prov === "prenotazione" ? 0.7 : 0.74);
      const c: RigaCliente = {
        id: p.id, nome: p.nome, cognome: p.cognome, telefono: p.telefono,
        nato_giorno: p.compleanno?.g ?? null, nato_mese: p.compleanno?.m ?? null,
        locale_id: l.id, provenienza: prov, consenso, consenso_il: consenso ? creato : null, nota: p.nota, premi: 0, creato_il: creato,
      };
      clienti.push(c);
      const v: Vivo = { c, casa: l.id, tipo: pesato(r, [[0, 31], [1, 29], [2, 27], [3, 13]]), ultima: -999, dal: i, visite: 0 };
      vivi.push(v);
      const chiave = l.id + g;
      iscrittiIl.set(chiave, [...(iscrittiIl.get(chiave) ?? []), v]);
    }
  });

  const perCasa = new Map(APERTI.map((l) => [l.id, vivi.filter((v) => v.casa === l.id)]));
  const PAUSA = [999, 27, 14, 7];
  const VOGLIA = [0, 1, 3, 8];
  let nv = 0, np = 0;

  function visita(v: Vivo, loc: string, i: number, g: string, ora: string, origine: string, pren: string | null) {
    visite.push({ id: "v" + ++nv, cliente_id: v.c.id, locale_id: loc, giorno: g, quando: istante(g, ora), origine, prenotazione_id: pren });
    v.ultima = i;
    v.visite++;
  }
  function prenota(v: Vivo, loc: string, i: number, g: string, creato: string) {
    const persone = pesato(r, [[2, 30], [3, 14], [4, 24], [5, 9], [6, 9], [7, 3], [8, 4], [10, 3], [12, 2], [14, 1]]);
    const orari = orariPrenotabili(loc, g);
    const ora = pesato(r, orari.map((o) => [o, o < "15:00" ? 0.7 : ({ "19:00": 2, "19:30": 4, "20:00": 6, "20:30": 5, "21:00": 3, "21:30": 1.5 } as Record<string, number>)[o] ?? 0.4]));
    const passato = i < GIORNI_STORIA;
    const stato: StatoPrenotazione = passato
      ? pesato(r, [["arrivati", 88], ["non_venuti", 6], ["annullata", 6]])
      : pesato(r, [["da_confermare", i === GIORNI_STORIA ? 28 : 45], ["confermata", 66], ["annullata", 4]]);
    const id = "p" + ++np;
    prenotazioni.push({
      id, cliente_id: v.c.id, locale_id: loc, giorno: g, ora, persone, bambini: persone >= 3 && r() < 0.3 ? tra(r, 1, Math.min(3, persone - 1)) : 0,
      nome: `${v.c.nome} ${v.c.cognome}`, telefono: v.c.telefono,
      occasione: persone >= 8 ? pesato(r, [["gruppo", 5], ["compleanno", 4], ["", 1]]) : r() < 0.09 ? "compleanno" : "",
      stato, creato_il: creato,
    });
    if (stato === "arrivati") visita(v, loc, i, g, ora, "prenotazione", id);
    else v.ultima = Math.max(v.ultima, i - 10); // non riprenota subito
  }
  const quandoPrenotato = (i: number) => {
    const prima = Math.min(tra(r, 0, 5), i);
    if (i - prima >= GIORNI_STORIA) return istante(oggi, `${due(tra(r, 0, 8))}:${due(tra(r, 5, 59))}`);
    return istante(giorni[i - prima], prima === 0 ? `${due(tra(r, 9, 17))}:${due(tra(r, 0, 59))}` : `${due(tra(r, 9, 22))}:${due(tra(r, 0, 59))}`);
  };

  for (let i = 0; i <= GIORNI_STORIA + 13; i++) {
    const g = piuGiorni(oggi, i - GIORNI_STORIA);
    const anticipo = i - GIORNI_STORIA; // giorni nel futuro
    APERTI.forEach((l, li) => {
      if (!apertoIl(l.id, g)) return;
      const d = giornoSettimana(g);
      /* Iscritti di quel giorno: chi inquadra il QR è già nel locale. */
      if (i < GIORNI_STORIA)
        for (const v of iscrittiIl.get(l.id + g) ?? []) {
          const p = v.c.provenienza;
          if (p === "tavolo" || p === "cassa" || p === "asporto") {
            visite.push({ id: "v" + ++nv, cliente_id: v.c.id, locale_id: l.id, giorno: g, quando: v.c.creato_il, origine: "iscrizione", prenotazione_id: null });
            v.ultima = i;
            v.visite++;
          } else if (p === "prenotazione") prenota(v, l.id, i, g, v.c.creato_il);
        }
      const attesi = TAVOLI[d] * pesi[li] * (anticipo < 0 ? crescita(i) * 0.95 : anticipo === 0 ? 1.35 : Math.max(0.12, 1.05 - anticipo * 0.1)) * (0.85 + r() * 0.3);
      const giri = (peso: number) => Math.floor(peso) + (r() < peso % 1 ? 1 : 0);
      const scegli = () => {
        const casa = r() < 0.09 ? APERTI[(li + tra(r, 1, APERTI.length - 1)) % APERTI.length].id : l.id;
        const pool = perCasa.get(casa)!.filter((v) => VOGLIA[v.tipo] && v.dal < Math.min(i, GIORNI_STORIA) && i - v.ultima >= PAUSA[v.tipo] && v.c.provenienza !== "attesa");
        return pool.length ? pesato(r, pool.map((v) => [v, VOGLIA[v.tipo]])) : null;
      };
      for (let k = giri(attesi); k > 0; k--) {
        const v = scegli();
        if (v) prenota(v, l.id, i, g, quandoPrenotato(i));
      }
      if (i < GIORNI_STORIA) {
        for (let k = giri(attesi * 0.3); k > 0; k--) {
          const v = scegli();
          if (v) visita(v, l.id, i, g, `${due(tra(r, 19, 21))}:${due(tra(r, 0, 59))}`, "cassa", null);
        }
        const festa = g.endsWith("-12-31") ? 1.45 : g.endsWith("-12-26") || g.endsWith("-12-08") || g.endsWith("-01-06") ? 1.25 : 1;
        /* Ogni locale ha un suo giorno un po' più tranquillo tra i feriali in cui apre. */
        const quieto = [2, 3, 2, 1, 3, 2, 2, 3, 1, 1, 2, 3, 2, 2, 3][li % 15];
        const f = pesi[li] * INCASSO[d] * festa * (d === quieto ? 0.86 : 1);
        const tondo = (x: number) => Math.round((x * (0.92 + r() * 0.16)) / 50) * 50;
        incassi.push({ locale_id: l.id, giorno: g, sala: tondo(265000 * f * (l.pranzo ? 1.12 : 1)), asporto: tondo(39000 * f), consegne: tondo(28000 * f) });
      }
    });
  }

  /* Premi già consegnati: chi arriva all'ottavo petalo di solito lo ritira la volta dopo. */
  for (const v of vivi) v.c.premi = Math.floor(Math.max(0, v.visite - 1) / 8);

  for (let k = 0; k < N_ATTESA; k++) {
    const p = persona(n++);
    const g = giorni[GIORNI_STORIA - 1 - Math.floor(r() * r() * 40)];
    const creato = istante(g, `${due(tra(r, 9, 21))}:${due(tra(r, 0, 59))}`);
    const consenso = r() < 0.85;
    clienti.push({
      id: p.id, nome: p.nome, cognome: p.cognome, telefono: p.telefono, nato_giorno: p.compleanno?.g ?? null, nato_mese: p.compleanno?.m ?? null,
      locale_id: IN_APERTURA[0]?.id ?? APERTI[0].id, provenienza: "attesa", consenso, consenso_il: consenso ? creato : null, nota: "", premi: 0, creato_il: creato,
    });
  }
  return { clienti, visite, prenotazioni, incassi };
}
